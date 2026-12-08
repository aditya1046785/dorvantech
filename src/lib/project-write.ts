import "server-only";
import { randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import { db } from "./db";
import type { ProjectContent } from "./project-schema";

// Save the snapshot and its audit entry as one atomic PostgreSQL statement.
// This avoids a network round trip for each step of an interactive transaction.
export async function writeProject(input: {
  id: string;
  version: number;
  slug: string;
  content: ProjectContent;
  homepage: boolean;
  publish: boolean;
}) {
  const { id, version, slug, content, homepage, publish } = input;
  const json = JSON.stringify(content);
  const saved = id
    ? Prisma.sql`
        UPDATE "Project"
        SET "slug" = ${slug}, "draft" = ${json}::jsonb,
            "homepage" = ${homepage}, "version" = "version" + 1,
            "updatedAt" = CURRENT_TIMESTAMP,
            "published" = CASE WHEN ${publish} THEN ${json}::jsonb ELSE "published" END,
            "status" = CASE WHEN ${publish} THEN 'PUBLISHED' ELSE "status" END
        WHERE "id" = ${id} AND "version" = ${version}
          AND ("published" IS NULL OR "slug" = ${slug})
        RETURNING "id", "version"
      `
    : Prisma.sql`
        INSERT INTO "Project" ("id", "slug", "draft", "homepage", "position",
          "published", "status", "version", "updatedAt", "createdAt")
        VALUES (${randomBytes(16).toString("hex")}, ${slug}, ${json}::jsonb,
          ${homepage}, (SELECT COALESCE(MAX("position"), -1) + 1 FROM "Project"),
          ${publish ? json : null}::jsonb, ${publish ? "PUBLISHED" : "DRAFT"},
          1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        RETURNING "id", "version"
      `;
  const rows = await db.$queryRaw<{ id: string; version: number }[]>(Prisma.sql`
    WITH saved AS (${saved}), logged AS (
      INSERT INTO "AuditLog" ("id", "action", "projectId", "createdAt")
      SELECT ${randomBytes(16).toString("hex")}, ${publish ? "publish" : "save"},
        "id", CURRENT_TIMESTAMP FROM saved
    ) SELECT "id", "version" FROM saved
  `);
  if (!rows[0])
    throw Error(
      "This project changed in another tab or its published URL was edited. Reload before saving.",
    );
  return rows[0];
}
