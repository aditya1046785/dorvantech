import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { db } from "./db";
import { contentSchema } from "./project-schema";

// Draft JSON is private and can be large; public pages only need these columns.
const publicSelect = {
  id: true,
  slug: true,
  homepage: true,
  position: true,
  updatedAt: true,
  published: true,
} as const;
const readProjects = unstable_cache(
  async () =>
    db.project.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ position: "asc" }, { id: "asc" }],
      select: publicSelect,
    }),
  ["public-projects-v1"],
  { revalidate: 300, tags: ["public-projects"] },
);

export const publicProjects = cache(async () => {
  if (!process.env.DATABASE_URL_POOLED) return null;
  const rows = await readProjects();
  return rows
    .filter((p) => p.published !== null)
    .map((p) => ({
      ...p,
      updatedAt: new Date(p.updatedAt),
      content: contentSchema.parse(p.published),
    }));
});
const readProject = unstable_cache(
  async (slug: string) =>
    db.project.findUnique({
      where: { slug, status: "PUBLISHED" },
      select: publicSelect,
    }),
  ["public-project-v1"],
  { revalidate: 300, tags: ["public-projects"] },
);

// React cache deduplicates the metadata and page reads within a request.
export const publicProject = cache(async (slug: string) => {
  if (!process.env.DATABASE_URL_POOLED) return null;
  const p = await readProject(slug);
  return p?.published
    ? { ...p, content: contentSchema.parse(p.published) }
    : null;
});
