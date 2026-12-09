CREATE TABLE "ApplicationReviewEmail" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "lastError" TEXT,
    "providerId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" TIMESTAMP(3),
    "deliveryStatus" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "deliveryUpdatedAt" TIMESTAMP(3),
    CONSTRAINT "ApplicationReviewEmail_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ApplicationReviewEmail_applicationId_key" ON "ApplicationReviewEmail"("applicationId");
CREATE INDEX "ApplicationReviewEmail_providerId_idx" ON "ApplicationReviewEmail"("providerId");
ALTER TABLE "ApplicationReviewEmail" ADD CONSTRAINT "ApplicationReviewEmail_applicationId_fkey"
    FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE CASCADE ON UPDATE CASCADE;
