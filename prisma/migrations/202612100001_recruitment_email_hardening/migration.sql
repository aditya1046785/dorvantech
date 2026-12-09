ALTER TABLE "ApplicationReviewEmail" ADD COLUMN "lockedUntil" TIMESTAMP(3),
    ADD COLUMN "nextAttempt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
CREATE INDEX "ConfirmationEmail_providerId_idx" ON "ConfirmationEmail"("providerId");
CREATE INDEX "RecruitmentWebhookEvent_providerId_type_occurredAt_idx" ON "RecruitmentWebhookEvent"("providerId", "type", "occurredAt");
CREATE TABLE "RecruitmentSuppression" (
    "recipientHash" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RecruitmentSuppression_pkey" PRIMARY KEY ("recipientHash")
);
