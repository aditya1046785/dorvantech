"use server";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { requireOwner } from "@/lib/auth";
import { applicationsEnabled } from "@/lib/recruitment-config";
import {
  publicationErrors,
  vacancySchema,
  vacancySlugSchema,
} from "@/lib/vacancy-schema";
import { revalidateRecruitmentAdmin } from "@/logic/cache";
import { saveVacancyRecord, type VacancyIntent } from "@/logic/vacancies";

export type VacancyResult = {
  error?: string;
  success?: string;
  version?: number;
};

function mapVacancySaveError(error: unknown): VacancyResult {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return { error: "That URL is already in use. Choose another slug." };
    }
    if (error.code === "P2025") {
      return { error: "This vacancy changed in another tab. Reload before saving." };
    }
    return { error: "Unable to save. Your changes are still here. Please try again." };
  }
  return { error: error instanceof Error ? error.message : "Unable to save." };
}

function vacancySuccessMessage(intent: VacancyIntent): string {
  if (intent === "publish") {
    return applicationsEnabled()
      ? "Published. Students can now proceed to the application."
      : "Vacancy published. Live applications are off; preview the questionnaire or complete recruitment setup.";
  }
  if (intent === "save") return "Draft saved. Published content is unchanged.";
  if (intent === "close") return "Vacancy closed.";
  if (intent === "archive") return "Vacancy archived.";
  return "Vacancy restored as a draft.";
}

export async function saveVacancy(
  _: VacancyResult,
  form: FormData,
): Promise<VacancyResult> {
  await requireOwner();
  const parsed = vacancySchema.safeParse(Object.fromEntries(form));
  const slug = vacancySlugSchema.safeParse(form.get("slug"));
  if (!parsed.success) {
    return {
      error: parsed.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join(" "),
    };
  }
  if (!slug.success) return { error: slug.error.issues[0].message };

  const intent = String(form.get("intent") || "save") as VacancyIntent;
  if (!["save", "publish", "close", "archive", "restore"].includes(intent)) {
    return { error: "Unknown action." };
  }
  if (intent === "publish") {
    const errors = publicationErrors(parsed.data);
    if (errors.length) return { error: errors.join(" ") };
  }

  const id = String(form.get("id") || "");
  let saved: { id: string; version: number };
  try {
    saved = await saveVacancyRecord({
      id,
      slug: slug.data,
      version: Number(form.get("version")),
      intent,
      content: parsed.data,
    });
  } catch (error) {
    return mapVacancySaveError(error);
  }

  updateTag("public-vacancies");
  revalidateRecruitmentAdmin([
    "/aditya/internships",
    `/aditya/internships/${saved.id}`,
    `/aditya/internships/${saved.id}/preview`,
    "/",
    "/careers",
    "/sitemap.xml",
    `/careers/${slug.data}`,
  ]);
  if (!id) redirect(`/aditya/internships/${saved.id}`);
  return { success: vacancySuccessMessage(intent), version: saved.version };
}
