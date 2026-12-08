import "server-only";
import { unstable_cache } from "next/cache";
import type { Prisma } from "@prisma/client";
import { requireOwner } from "./auth";
import { db } from "./db";

// Server-side display snapshots only. Authorization always happens outside the
// shared cache. Editors, applicant records and writes continue to read live data.
const options = { revalidate: 30, tags: ["admin-recruitment"] };
const emailProblemWhere = {
  OR: [
    { status: "NEEDS_REVIEW" },
    {
      deliveryStatus: { in: ["FAILED", "BOUNCED", "SUPPRESSED", "COMPLAINED"] },
    },
  ],
};
const readVacancyDashboard = unstable_cache(
  async () => {
    const [vacancies, groups, emailProblems] = await Promise.all([
      db.vacancy.findMany({
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          slug: true,
          status: true,
          draft: true,
          published: true,
          _count: { select: { applications: true } },
        },
      }),
      db.application.groupBy({ by: ["status"], _count: { _all: true } }),
      db.confirmationEmail.count({ where: emailProblemWhere }),
    ]);
    return { vacancies, groups, emailProblems };
  },
  ["admin-vacancy-dashboard-v1"],
  options,
);

export async function adminVacancyDashboard() {
  await requireOwner();
  return readVacancyDashboard();
}

const readVacancyOptions = unstable_cache(
  () =>
    db.vacancy.findMany({
      select: { id: true, slug: true, draft: true },
      orderBy: { createdAt: "desc" },
    }),
  ["admin-vacancy-options-v1"],
  options,
);
export async function adminVacancyOptions() {
  await requireOwner();
  return readVacancyOptions();
}

const readApplicantSummary = unstable_cache(
  async (where: Prisma.ApplicationWhereInput) => {
    const [groups, emailProblems] = await Promise.all([
      db.application.groupBy({ by: ["status"], where, _count: { _all: true } }),
      db.application.count({
        where: { AND: [where, { confirmation: { is: emailProblemWhere } }] },
      }),
    ]);
    return [
      groups.reduce((sum, group) => sum + group._count._all, 0),
      groups.find((group) => group.status === "NEW")?._count._all ?? 0,
      groups.find((group) => group.status === "SHORTLISTED")?._count._all ?? 0,
      emailProblems,
    ];
  },
  ["admin-applicant-summary-v1"],
  options,
);
export async function adminApplicantSummary(
  where: Prisma.ApplicationWhereInput,
) {
  await requireOwner();
  return readApplicantSummary(where);
}

const readRecruitmentHealth = unstable_cache(
  async (days: number) => {
    const cutoff = new Date(Date.now() - days * 86400000);
    const [due, emailProblems, queuedDeletions, lastJob] = await Promise.all([
      db.application.count({
        where: {
          status: { in: ["SELECTED", "REJECTED", "WITHDRAWN"] },
          finalizedAt: { lte: cutoff },
        },
      }),
      db.confirmationEmail.count({ where: emailProblemWhere }),
      db.resumeObject.count({ where: { deleteAfter: { not: null } } }),
      db.auditLog.findFirst({
        where: { action: "RECRUITMENT_JOB_COMPLETED" },
        orderBy: { createdAt: "desc" },
        select: { createdAt: true },
      }),
    ]);
    return { due, emailProblems, queuedDeletions, lastJob };
  },
  ["admin-recruitment-health-v1"],
  options,
);
export async function adminRecruitmentHealth(days: number) {
  await requireOwner();
  const result = await readRecruitmentHealth(days);
  return {
    ...result,
    lastJob: result.lastJob
      ? { createdAt: new Date(result.lastJob.createdAt) }
      : null,
  };
}
