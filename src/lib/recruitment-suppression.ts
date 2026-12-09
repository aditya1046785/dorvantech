import "server-only";
import { createHmac } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { z } from "zod";

const blockedStates = ["BOUNCED", "COMPLAINED", "SUPPRESSED"];
export function recipientHash(email: string) {
  const key =
    process.env.RECRUITMENT_SUPPRESSION_KEY?.trim() ||
    process.env.AUTH_ENCRYPTION_KEY;
  if (!key || !/^[a-f0-9]{64}$/i.test(key))
    throw new Error(
      "Configure a stable recruitment suppression key (RECRUITMENT_SUPPRESSION_KEY or AUTH_ENCRYPTION_KEY).",
    );
  const normalized = z.email().parse(email.trim().toLowerCase());
  return createHmac("sha256", Buffer.from(key, "hex"))
    .update("recruitment-suppression:v1\0")
    .update(normalized)
    .digest("hex");
}

export async function preserveSuppression(
  tx: Prisma.TransactionClient,
  email: string,
  status: string,
) {
  if (!blockedStates.includes(status)) return;
  const hash = recipientHash(email);
  await tx.recruitmentSuppression.upsert({
    where: { recipientHash: hash },
    create: { recipientHash: hash, reason: status },
    update: {},
  });
}

export async function recipientIsSuppressed(
  tx: Prisma.TransactionClient,
  email: string,
) {
  const stored = await tx.recruitmentSuppression.findUnique({
    where: { recipientHash: recipientHash(email) },
    select: { recipientHash: true },
  });
  if (stored) return true;
  // Also respect pre-migration delivery records until a webhook or deletion
  // persists them in the independent suppression ledger.
  const problem = { deliveryStatus: { in: blockedStates } };
  return !!(await tx.application.findFirst({
    where: {
      email: { equals: email.trim(), mode: "insensitive" },
      OR: [{ confirmation: { is: problem } }, { reviewEmail: { is: problem } }],
    },
    select: { id: true },
  }));
}

export function storedRecipient(payload: Prisma.JsonValue, fallback: string) {
  const parsed = z.object({ to: z.email() }).safeParse(payload);
  return parsed.success ? parsed.data.to : fallback;
}
