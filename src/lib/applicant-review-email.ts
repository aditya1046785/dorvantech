import "server-only";
import { createHash } from "node:crypto";
import type {
  Application,
  ApplicationReviewEmail,
  Prisma,
} from "@prisma/client";
import { z } from "zod";
import {
  buildReviewEmail,
  reviewEmailBlockReason,
  reviewEmailPayloadSchema,
  reviewEmailSettings,
  type ReviewEmailPayload,
} from "./review-email-template";
import { sendApplicantReviewEmail } from "@/logic/review-email";

export { sendApplicantReviewEmail };

export type EmailApplication = Pick<
  Application,
  "name" | "email" | "registration" | "status"
> & {
  revision: { content: Prisma.JsonValue };
  confirmation: { deliveryStatus: string } | null;
  reviewEmail: ApplicationReviewEmail | null;
};

const fingerprint = (payload: ReviewEmailPayload) =>
  createHash("sha256").update(JSON.stringify(payload)).digest("hex");

export function buildReviewEmailPreview(application: EmailApplication): {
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
    let payload: ReviewEmailPayload;
    if (application.reviewEmail) {
      payload = reviewEmailPayloadSchema.parse(application.reviewEmail.payload);
    } else {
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

export const applicantReviewEmailPreview = buildReviewEmailPreview;
