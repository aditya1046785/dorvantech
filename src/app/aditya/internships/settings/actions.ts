"use server";
import { requireOwner } from "@/lib/auth";
import { retentionSchema } from "@/lib/recruitment-lifecycle-schema";
import { assertResumeStorage } from "@/lib/resume-storage";
import { ReviewConflict } from "@/lib/applicant-review";
import { revalidateRecruitmentAdmin } from "@/logic/cache";
import { saveRetentionPolicy } from "@/logic/recruitment-settings";
import type { ReviewResult } from "../applications/actions";

export async function saveRetention(
  _: ReviewResult,
  form: FormData,
): Promise<ReviewResult> {
  await requireOwner();
  const parsed = retentionSchema.safeParse({
    version: form.get("version"),
    retentionDays: form.get("retentionDays"),
    autoDelete: form.get("autoDelete") === "on",
    acknowledged: form.get("acknowledged") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { version, retentionDays, autoDelete } = parsed.data;
  try {
    const nextVersion = await saveRetentionPolicy(
      version,
      retentionDays,
      autoDelete,
    );
    revalidateRecruitmentAdmin(["/aditya/internships/settings"]);
    return { success: "Retention settings saved.", version: nextVersion };
  } catch (error) {
    return {
      error:
        error instanceof ReviewConflict
          ? error.message
          : "Unable to save settings. Reload and try again.",
    };
  }
}

export async function checkPrivateStorage(): Promise<ReviewResult> {
  await requireOwner();
  try {
    await assertResumeStorage();
    return {
      success:
        "Vercel Blob connection verified. Uploads enforce private access. No file was uploaded.",
    };
  } catch {
    return {
      error:
        "Could not verify the private Vercel Blob store. Check its configuration and credentials.",
    };
  }
}
