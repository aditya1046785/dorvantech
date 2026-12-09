import type { Prisma } from "@prisma/client";

export function applicantEmailProblemWhere(
  now = new Date(),
): Prisma.ApplicationWhereInput {
  const deliveryProblem = {
    deliveryStatus: { in: ["FAILED", "BOUNCED", "SUPPRESSED", "COMPLAINED"] },
  };
  return {
    OR: [
      {
        confirmation: {
          is: { OR: [{ status: "NEEDS_REVIEW" }, deliveryProblem] },
        },
      },
      {
        reviewEmail: {
          is: {
            OR: [
              { status: "NEEDS_REVIEW" },
              deliveryProblem,
              {
                status: "PENDING",
                OR: [{ lockedUntil: null }, { lockedUntil: { lte: now } }],
              },
            ],
          },
        },
      },
    ],
  };
}

type ReviewEmailState = {
  status: string;
  attempts: number;
  createdAt: Date;
  lockedUntil: Date | null;
  nextAttempt: Date;
};
export function reviewEmailStateLabel(
  email?: ReviewEmailState | null,
  now = Date.now(),
) {
  if (!email) return "Not sent";
  if (email.status === "SENT") return "Accepted by email provider";
  if (email.lockedUntil && email.lockedUntil.getTime() > now) return "Sending";
  if (
    email.status !== "PENDING" ||
    email.attempts >= 6 ||
    now - email.createdAt.getTime() >= 20 * 3600000
  )
    return "Needs provider review";
  if (email.nextAttempt.getTime() > now) return "Waiting for manual retry";
  return "Acceptance not confirmed";
}
