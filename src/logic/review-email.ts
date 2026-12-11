import "server-only";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import { ReviewConflict } from "@/lib/applicant-review";
import { reconcileDelivery } from "@/lib/recruitment-webhooks";
import { recipientIsSuppressed } from "@/lib/recruitment-suppression";
import {
  buildReviewEmailPreview,
  type EmailApplication,
} from "@/lib/applicant-review-email";
import {
  REVIEW_SEND_LEASE_MS,
  retryDelay,
  retryableEmailResponse,
} from "@/lib/email-send-policy";
import {
  reviewEmailRetryAllowed,
  type ReviewEmailPayload,
} from "@/lib/review-email-template";

function validateReviewClaim(
  application: (EmailApplication & { version: number }) | null,
  version: number,
  previewToken: string,
  now: Date,
): ReviewEmailPayload {
  if (!application) throw new ReviewConflict("Applicant not found.");
  if (application.version !== version) {
    throw new ReviewConflict(
      "The application changed in another tab. Reload and review the email before sending.",
    );
  }
  const existing = application.reviewEmail;
  if (existing?.status === "SENT") {
    throw new ReviewConflict(
      "This review update was already accepted by the email provider. Check delivery below.",
    );
  }
  const preview = buildReviewEmailPreview(application);
  if (preview.error || !preview.payload) {
    throw new ReviewConflict(preview.error ?? "Email preview unavailable.");
  }
  if (preview.token !== previewToken) {
    throw new ReviewConflict(
      "The email details changed. Reload and review the updated preview before sending.",
    );
  }
  if (preview.payload.to.toLowerCase() !== application.email.trim().toLowerCase()) {
    throw new ReviewConflict(
      "The applicant email address changed. Check the original message in Resend before contacting them again.",
    );
  }
  if (existing?.lockedUntil && existing.lockedUntil > now) {
    throw new ReviewConflict(
      "This review email is currently being sent. Refresh in a moment.",
    );
  }
  if (
    existing &&
    !reviewEmailRetryAllowed(
      { ...existing, lockedUntil: null, nextAttempt: now },
      now.getTime(),
    )
  ) {
    throw new ReviewConflict(
      "The safe retry window or attempt limit has ended, or the provider requires review. Check the message in Resend before contacting the applicant.",
    );
  }
  if (existing?.nextAttempt && existing.nextAttempt > now) {
    throw new ReviewConflict(
      "Wait until the displayed retry time before retrying this email.",
    );
  }
  return preview.payload;
}

async function claimReviewSend(id: string, version: number, previewToken: string) {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw(Prisma.sql`SELECT "id" FROM "Application" WHERE "id"=${id} FOR UPDATE`);
    const application = await tx.application.findUnique({
      where: { id },
      include: { revision: true, confirmation: true, reviewEmail: true },
    });
    const now = new Date();
    const payload = validateReviewClaim(application, version, previewToken, now);
    if (await recipientIsSuppressed(tx, payload.to)) {
      throw new ReviewConflict(
        "A previous message to this applicant bounced, was suppressed or received a spam complaint. Check delivery in Resend before contacting them again.",
      );
    }
    const existing = application!.reviewEmail;
    const lease = new Date(now.getTime() + REVIEW_SEND_LEASE_MS);
    const email = existing
      ? await tx.applicationReviewEmail.update({
          where: { id: existing.id },
          data: { lockedUntil: lease, attempts: { increment: 1 } },
        })
      : await tx.applicationReviewEmail.create({
          data: { applicationId: id, payload, lockedUntil: lease, attempts: 1 },
        });
    if (!existing) {
      await tx.applicationActivity.create({
        data: {
          applicationId: id,
          kind: "REVIEW_EMAIL_REQUESTED",
          body: "Owner requested the application-under-review email.",
        },
      });
    }
    return { email, payload, lease };
  });
}

async function dispatchReviewEmail(emailId: string, payload: ReviewEmailPayload) {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `application-review/${emailId}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      const retryAfter = response.headers.get("retry-after");
      const error = await response.json().catch(() => null);
      const code = error && typeof error === "object" && "name" in error ? String(error.name) : undefined;
      const retryable = retryableEmailResponse(response.status, code);
      const failure = retryable
        ? "Email acceptance was not confirmed. Retry manually after the displayed retry time."
        : "The provider rejected this email. Check the message and sender configuration in Resend; further sends are blocked.";
      return { failure, retryable, retryAfter };
    }
    const providerId = z.object({ id: z.string().min(1).max(200) }).parse(await response.json()).id;
    return { providerId, retryable: true, retryAfter: null as string | null };
  } catch {
    return {
      failure: "Email acceptance could not be confirmed. Check Resend before retrying; the same message ID will be reused.",
      retryable: true,
      retryAfter: null as string | null,
    };
  }
}

export async function sendApplicantReviewEmail(id: string, version: number, previewToken: string) {
  const claim = await claimReviewSend(id, version, previewToken);
  const outcome = await dispatchReviewEmail(claim.email.id, claim.payload);

  await db.$transaction(async (tx) => {
    await tx.$queryRaw(Prisma.sql`SELECT "id" FROM "Application" WHERE "id"=${id} FOR UPDATE`);
    const data = outcome.providerId
      ? { status: "SENT" as const, providerId: outcome.providerId, sentAt: new Date(), lastError: null, lockedUntil: null }
      : {
          status: !outcome.retryable || claim.email.attempts >= 6 ? ("NEEDS_REVIEW" as const) : ("PENDING" as const),
          lastError: outcome.failure,
          lockedUntil: null,
          nextAttempt: new Date(Date.now() + retryDelay(claim.email.attempts, outcome.retryAfter)),
        };
    const updated = await tx.applicationReviewEmail.updateMany({
      where: { id: claim.email.id, lockedUntil: claim.lease, status: "PENDING" },
      data,
    });
    if (!updated.count) {
      throw new ReviewConflict("This send attempt is no longer current. Refresh and check delivery before retrying.");
    }
    await tx.applicationActivity.create({
      data: {
        applicationId: id,
        kind: outcome.providerId ? "REVIEW_EMAIL_ACCEPTED" : "REVIEW_EMAIL_FAILED",
        body: outcome.providerId
          ? "Application-under-review email accepted by the provider."
          : "Review email acceptance not confirmed. No automatic retry will be made.",
      },
    });
  });

  if (outcome.providerId) {
    try {
      await db.$transaction((tx) => reconcileDelivery(tx, outcome.providerId!));
    } catch { /* Signed webhooks / reconciliation jobs recover delivery state. */ }
  }
  return { providerId: outcome.providerId, error: outcome.failure };
}
