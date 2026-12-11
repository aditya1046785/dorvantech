import "server-only";
import { db } from "@/lib/db";
import { ReviewConflict } from "@/lib/applicant-review";

export async function getRecruitmentPolicy() {
  return db.recruitmentSettings.findUnique({
    where: { id: "recruitment" },
  });
}

export async function saveRetentionPolicy(
  version: number,
  retentionDays: number,
  autoDelete: boolean,
): Promise<number> {
  await db.$transaction(async (tx) => {
    if (version === 0) {
      await tx.recruitmentSettings.create({
        data: { retentionDays, autoDelete },
      });
    } else {
      const changed = await tx.recruitmentSettings.updateMany({
        where: { id: "recruitment", version },
        data: { retentionDays, autoDelete, version: { increment: 1 } },
      });
      if (!changed.count) {
        throw new ReviewConflict(
          "These settings changed in another tab. Reload before saving.",
        );
      }
    }
    await tx.auditLog.create({
      data: { action: "RECRUITMENT_RETENTION_UPDATED" },
    });
  });
  return version + 1;
}
