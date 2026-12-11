import "server-only";
import { randomBytes } from "node:crypto";
import { Prisma, type Project } from "@prisma/client";
import { db } from "@/lib/db";
import { contentSchema, slugSchema } from "@/lib/project-schema";
import { writeProject } from "@/lib/project-write";

export async function getSiteFeaturedId(): Promise<string | null> {
  const settings = await db.siteSettings.findUnique({
    where: { id: "site" },
    select: { featuredId: true },
  });
  return settings?.featuredId ?? null;
}

export async function getAdminProjectById(id: string) {
  return db.project.findUnique({ where: { id } });
}

export async function getAdminProjectsDashboard() {
  const [projects, featuredId] = await Promise.all([
    db.project.findMany({
      orderBy: [{ position: "asc" }, { id: "asc" }],
      select: {
        id: true,
        slug: true,
        status: true,
        draft: true,
        updatedAt: true,
      },
    }),
    getSiteFeaturedId(),
  ]);
  return { projects, featuredId };
}

export async function saveProjectFromForm(form: FormData) {
  const id = String(form.get("id") || "");
  const mode = String(form.get("intent") || "save");
  if (!["save", "publish"].includes(mode)) {
    throw new Error("Unknown action.");
  }
  const raw: Record<string, unknown> = {};
  for (const key of Object.keys(contentSchema.shape)) {
    raw[key] = String(form.get(key) || "");
  }
  for (const key of ["tags", "features", "steps"]) {
    raw[key] = String(form.get(key) || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  raw.seed = Number(form.get("seed"));
  const content = contentSchema.parse(raw);
  const slug = slugSchema.parse(form.get("slug"));
  const saved = await writeProject({
    id,
    version: Number(form.get("version")),
    slug,
    content,
    homepage: form.get("homepage") === "on",
    publish: mode === "publish",
  });
  return { id, mode, slug, saved };
}

async function reorderProject(
  tx: Prisma.TransactionClient,
  id: string,
  direction: "up" | "down",
): Promise<void> {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(914220)`;
  const list = await tx.project.findMany({
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: { id: true },
  });
  const index = list.findIndex((r) => r.id === id);
  const target = index + (direction === "up" ? -1 : 1);
  if (target < 0 || target >= list.length) return;

  [list[index], list[target]] = [list[target], list[index]];
  const values = Prisma.join(
    list.map((item, idx) => Prisma.sql`(${item.id}, ${idx}::integer)`),
  );
  await tx.$executeRaw`
    UPDATE "Project" AS project
    SET "position" = ordering.position, "updatedAt" = CURRENT_TIMESTAMP
    FROM (VALUES ${values}) AS ordering(id, position)
    WHERE project.id = ordering.id
      AND project.position IS DISTINCT FROM ordering.position
  `;
}

async function applyProjectIntent(
  tx: Prisma.TransactionClient,
  project: Project,
  intent: string,
): Promise<void> {
  const { id } = project;
  if (intent === "feature") {
    if (project.status !== "PUBLISHED" || !project.homepage) {
      throw new Error("Publish and show this project on the homepage first.");
    }
    await tx.siteSettings.upsert({
      where: { id: "site" },
      create: { featuredId: id },
      update: { featuredId: id },
    });
    return;
  }
  if (intent === "archive" || intent === "unpublish") {
    await tx.project.update({
      where: { id },
      data: {
        status: intent === "archive" ? "ARCHIVED" : "DRAFT",
        version: { increment: 1 },
      },
    });
    await tx.siteSettings.updateMany({
      where: { featuredId: id },
      data: { featuredId: null },
    });
    return;
  }
  if (intent === "duplicate") {
    await tx.project.create({
      data: {
        slug: `${project.slug.slice(0, 75)}-${randomBytes(4).toString("hex")}`,
        draft: project.draft as Prisma.InputJsonValue,
        position: project.position + 1,
      },
    });
    return;
  }
  if (intent === "restore") {
    await tx.project.update({
      where: { id },
      data: { status: "DRAFT", version: { increment: 1 } },
    });
    return;
  }
  if (intent === "up" || intent === "down") {
    await reorderProject(tx, id, intent);
  }
}

export async function mutateProjectIntent(
  id: string,
  intent: string,
): Promise<string> {
  return db.$transaction(async (tx) => {
    const project = await tx.project.findUniqueOrThrow({ where: { id } });
    await applyProjectIntent(tx, project, intent);
    await tx.auditLog.create({ data: { action: intent, projectId: id } });
    return project.slug;
  });
}
