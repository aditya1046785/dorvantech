import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export { SubmissionError, submitApplication } from "./application-submit";

export async function listAdminApplications(
  where: Prisma.ApplicationWhereInput,
  page: number,
  pageSize = 25,
) {
  return db.application.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: pageSize,
    skip: (page - 1) * pageSize,
    select: {
      id: true,
      name: true,
      email: true,
      registration: true,
      status: true,
      createdAt: true,
      revision: { select: { content: true } },
      confirmation: { select: { status: true, deliveryStatus: true } },
      reviewEmail: {
        select: {
          status: true,
          deliveryStatus: true,
          attempts: true,
          createdAt: true,
          lockedUntil: true,
          nextAttempt: true,
        },
      },
    },
  });
}

export async function getApplicantDetail(
  id: string,
  requestedHistoryPage: number,
) {
  const [application, activityCount] = await Promise.all([
    db.application.findUnique({
      where: { id },
      include: {
        resume: true,
        revision: true,
        confirmation: true,
        reviewEmail: true,
      },
    }),
    db.applicationActivity.count({ where: { applicationId: id } }),
  ]);
  if (!application) return null;

  const maxPage = Math.max(1, Math.ceil(activityCount / 20));
  const validRequest =
    Number.isSafeInteger(requestedHistoryPage) && requestedHistoryPage > 0;
  const historyPage = validRequest ? Math.min(requestedHistoryPage, maxPage) : 1;

  const activity = await db.applicationActivity.findMany({
    where: { applicationId: id },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 20,
    skip: (historyPage - 1) * 20,
  });
  return { application, activityCount, historyPage, activity };
}

export async function getApplicantResumeRecord(id: string) {
  return db.application.findUnique({
    where: { id },
    select: { resume: true, registration: true },
  });
}
