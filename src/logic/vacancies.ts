import "server-only";
import type { Vacancy, VacancyStatus } from "@prisma/client";
import { db } from "@/lib/db";
import type { VacancyContent } from "@/lib/vacancy-schema";

export type VacancyIntent = "save" | "publish" | "close" | "archive" | "restore";

export type SaveVacancyInput = {
  id: string;
  slug: string;
  version: number;
  intent: VacancyIntent;
  content: VacancyContent;
};

export async function getVacancyById(id: string) {
  return db.vacancy.findUnique({ where: { id } });
}

export async function getVacancyBySlug(slug: string) {
  return db.vacancy.findUnique({ where: { slug } });
}

function resolveNextStatus(
  intent: VacancyIntent,
  currentStatus?: VacancyStatus,
): VacancyStatus {
  if (intent === "publish") return "PUBLISHED";
  if (intent === "close") return "CLOSED";
  if (intent === "archive") return "ARCHIVED";
  if (intent === "restore") return "DRAFT";
  return currentStatus ?? "DRAFT";
}

function validateVacancyTransition(
  input: SaveVacancyInput,
  current: Vacancy | null,
): void {
  if (input.id && !current) throw new Error("Vacancy not found.");
  if (current && current.version !== input.version) {
    throw new Error("This vacancy changed in another tab. Reload before saving.");
  }
  if (current?.published && current.slug !== input.slug) {
    throw new Error("The URL cannot change after publication.");
  }
  if (!current && input.intent !== "save" && input.intent !== "publish") {
    throw new Error("Save the vacancy first.");
  }
  if (current?.status === "ARCHIVED" && input.intent !== "restore") {
    throw new Error("Restore this vacancy before editing.");
  }
  if (input.intent === "restore" && current?.status !== "ARCHIVED") {
    throw new Error("Only archived vacancies can be restored.");
  }
  if (input.intent === "close" && current?.status !== "PUBLISHED") {
    throw new Error("Only published vacancies can be closed.");
  }
}

export async function saveVacancyRecord(
  input: SaveVacancyInput,
): Promise<{ id: string; version: number }> {
  const current = input.id ? await getVacancyById(input.id) : null;
  validateVacancyTransition(input, current);

  const status = resolveNextStatus(input.intent, current?.status);
  const revision =
    (current?.publishedRevision ?? 0) + (input.intent === "publish" ? 1 : 0);
  const isPublish = input.intent === "publish";
  const data = {
    slug: input.slug,
    draft: input.content,
    status,
    ...(isPublish
      ? { published: input.content, publishedRevision: revision }
      : {}),
  };
  const revisionWrite = isPublish
    ? { revisions: { create: { revision, content: input.content } } }
    : {};

  if (current) {
    return db.vacancy.update({
      where: { id: input.id, version: current.version },
      data: { ...data, version: { increment: 1 }, ...revisionWrite },
      select: { id: true, version: true },
    });
  }
  return db.vacancy.create({
    data: { ...data, ...revisionWrite },
    select: { id: true, version: true },
  });
}
