import "server-only";
import { createHash } from "node:crypto";
import {
  Prisma,
  type Application,
  type ApplicationReviewEmail,
} from "@prisma/client";
import { z } from "zod";
import { db } from "./db";
import { ReviewConflict } from "./applicant-review";
import { reconcileDelivery } from "./recruitment-webhooks";
import { recipientIsSuppressed } from "./recruitment-suppression";
import {
  REVIEW_SEND_LEASE_MS,
  retryDelay,
  retryableEmailResponse,
} from "./email-send-policy";
import {
  buildReviewEmail,
  reviewEmailBlockReason,
  reviewEmailPayloadSchema,
  reviewEmailRetryAllowed,
  reviewEmailSettings,
  type ReviewEmailPayload,
} from "./review-email-template";

type EmailApplication = Pick<
  Application,
  "name" | "email" | "registration" | "status"
> & {
  revision: { content: Prisma.JsonValue };
  confirmation: { deliveryStatus: string } | null;
  reviewEmail: ApplicationReviewEmail | null;
};
const fingerprint = (payload: ReviewEmailPayload) =>
  createHash("sha256").update(JSON.stringify(payload)).digest("hex");

async function checkRecipientDelivery(
  tx: Prisma.TransactionClient,
  email: string,
) {
  const blocked = await recipientIsSuppressed(tx, email);
  if (blocked)
    throw new ReviewConflict(
      "A previous message to this applicant bounced, was suppressed or received a spam complaint. Check delivery in Resend before contacting them again.",
    );
}

export function applicantReviewEmailPreview(application: EmailApplication): {
  payload?: ReviewEmailPayload;
  token?: string;
  error?: string;
} {
  const settings = reviewEmailSettings(process.env);
  const blocked = reviewEmailBlockReason(
    application.status,
    application.confirmation?.deliveryStatus,
  );
  try {
    // Retries must use exactly the original bytes and recipient, even after config/template edits.
    let payload: ReviewEmailPayload;
    if (application.reviewEmail)
      payload = reviewEmailPayloadSchema.parse(application.reviewEmail.payload);
    else {
      if (settings.error) return { error: settings.error };
      const title = z
        .object({ title: z.string().min(1).max(200) })
        .parse(application.revision.content).title;
      payload = buildReviewEmail(
        application,
        title,
        settings as { from: string; replyTo: string },
      );
    }
    return {
      payload,
      token: fingerprint(payload),
      error: blocked ?? settings.error,
    };
  } catch {
    return {
      error:
        "A valid applicant email address, application number and original role title are required. Check this application before sending.",
    };
  }
}

export async function sendApplicantReviewEmail(
  id: string,
  version: number,
  previewToken: string,
) {
  // Claim in a short transaction. No connection or row lock is held while
  // Resend responds. Attempts and the lease survive transport/process failures.
  const claim = await db.$transaction(async (tx) => {
    await tx.$queryRaw(
      Prisma.sql`SELECT "id" FROM "Application" WHERE "id"=${id} FOR UPDATE`,
    );
    const application = await tx.application.findUnique({
      where: { id },
      include: { revision: true, confirmation: true, reviewEmail: true },
    });
    if (!application) throw new ReviewConflict("Applicant not found.");
    if (application.version !== version)
      throw new ReviewConflict(
        "The application changed in another tab. Reload and review the email before sending.",
      );
    const existing = application.reviewEmail;
    if (existing?.status === "SENT")
      throw new ReviewConflict(
        "This review update was already accepted by the email provider. Check delivery below.",
      );
    const preview = applicantReviewEmailPreview(application);
    if (preview.error || !preview.payload)
      throw new ReviewConflict(preview.error ?? "Email preview unavailable.");
    if (preview.token !== previewToken)
      throw new ReviewConflict(
        "The email details changed. Reload and review the updated preview before sending.",
      );
    if (
      preview.payload.to.toLowerCase() !==
      application.email.trim().toLowerCase()
    )
      throw new ReviewConflict(
        "The applicant email address changed. Check the original message in Resend before contacting them again.",
      );
    const now = new Date();
    if (existing?.lockedUntil && existing.lockedUntil > now)
      throw new ReviewConflict(
        "This review email is currently being sent. Refresh in a moment.",
      );
    if (
      existing &&
      !reviewEmailRetryAllowed(
        { ...existing, lockedUntil: null, nextAttempt: now },
        now.getTime(),
      )
    )
      throw new ReviewConflict(
        "The safe retry window or attempt limit has ended, or the provider requires review. Check the message in Resend before contacting the applicant.",
      );
    if (existing?.nextAttempt && existing.nextAttempt > now)
      throw new ReviewConflict(
        "Wait until the displayed retry time before retrying this email.",
      );
    await checkRecipientDelivery(tx, preview.payload.to);
    const lease = new Date(now.getTime() + REVIEW_SEND_LEASE_MS);
    const email = existing
      ? await tx.applicationReviewEmail.update({
          where: { id: existing.id },
          data: { lockedUntil: lease, attempts: { increment: 1 } },
        })
      : await tx.applicationReviewEmail.create({
          data: {
            applicationId: id,
            payload: preview.payload,
            lockedUntil: lease,
            attempts: 1,
          },
        });
    if (!existing)
      await tx.applicationActivity.create({
        data: {
          applicationId: id,
          kind: "REVIEW_EMAIL_REQUESTED",
          body: "Owner requested the application-under-review email.",
        },
      });
    return { email, payload: preview.payload, lease };
  });

  let providerId: string | undefined;
  let failure: string | undefined;
  let retryable = true;
  let retryAfter: string | null = null;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `application-review/${claim.email.id}`,
      },
      body: JSON.stringify(claim.payload),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      retryAfter = response.headers.get("retry-after");
      const error = await response.json().catch(() => null);
      const code =
        error && typeof error === "object" && "name" in error
          ? String(error.name)
          : undefined;
      retryable = retryableEmailResponse(response.status, code);
      failure = retryable
        ? "Email acceptance was not confirmed. Retry manually after the displayed retry time."
        : "The provider rejected this email. Check the message and sender configuration in Resend; further sends are blocked.";
    } else
      providerId = z
        .object({ id: z.string().min(1).max(200) })
        .parse(await response.json()).id;
  } catch {
    failure =
      "Email acceptance could not be confirmed. Check Resend before retrying; the same message ID will be reused.";
  }
  await db.$transaction(async (tx) => {
    await tx.$queryRaw(
      Prisma.sql`SELECT "id" FROM "Application" WHERE "id"=${id} FOR UPDATE`,
    );
    const updated = await tx.applicationReviewEmail.updateMany({
      where: {
        id: claim.email.id,
        lockedUntil: claim.lease,
        status: "PENDING",
      },
      data: providerId
        ? {
            status: "SENT",
            providerId,
            sentAt: new Date(),
            lastError: null,
            lockedUntil: null,
          }
        : {
            status:
              !retryable || claim.email.attempts >= 6
                ? "NEEDS_REVIEW"
                : "PENDING",
            lastError: failure,
            lockedUntil: null,
            nextAttempt: new Date(
              Date.now() + retryDelay(claim.email.attempts, retryAfter),
            ),
          },
    });
    if (!updated.count)
      throw new ReviewConflict(
        "This send attempt is no longer current. Refresh and check delivery before retrying.",
      );
    await tx.applicationActivity.create({
      data: {
        applicationId: id,
        kind: providerId ? "REVIEW_EMAIL_ACCEPTED" : "REVIEW_EMAIL_FAILED",
        body: providerId
          ? "Application-under-review email accepted by the provider."
          : "Review email acceptance not confirmed. No automatic retry will be made.",
      },
    });
  });
  if (providerId) {
    try {
      await db.$transaction((tx) => reconcileDelivery(tx, providerId!));
    } catch {
      /* Signed webhooks / reconciliation jobs recover delivery state. */
    }
  }
  return { providerId, error: failure };
}
