import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import { PrismaClient, Prisma } from "@prisma/client";
import { emptyContent } from "../src/lib/project-schema";

test(
  "atomic project saves preserve published snapshots, audit entries, and version guards",
  {
    skip: !process.env.TEST_DATABASE_URL,
  },
  async () => {
    const db = new PrismaClient({
      datasourceUrl: process.env.TEST_DATABASE_URL,
    });
    const requireProject = createRequire(`${process.cwd()}/package.json`);
    const dbPath = requireProject.resolve("./src/lib/db.ts");
    const writePath = requireProject.resolve("./src/lib/project-write.ts");
    const previousDb = requireProject.cache[dbPath];
    const previousWrite = requireProject.cache[writePath];
    const rollback = Error("Intentional test rollback");
    try {
      await assert.rejects(
        db.$transaction(
          async (tx) => {
            requireProject.cache[dbPath] = {
              id: dbPath,
              filename: dbPath,
              loaded: true,
              exports: { db: { $queryRaw: tx.$queryRaw.bind(tx) } },
            } as NodeJS.Module;
            delete requireProject.cache[writePath];
            const { writeProject } = requireProject(
              writePath,
            ) as typeof import("../src/lib/project-write");
            const content = {
              ...emptyContent,
              title: "Atomic write test",
              category: "Test",
              summary: "Test",
              overview: "Test",
            };
            const input = {
              id: "",
              version: 0,
              slug: `atomic-${randomUUID()}`,
              content,
              homepage: false,
              publish: false,
            };
            const created = await writeProject(input);
            assert.equal(created.version, 1);
            assert.equal(
              (
                await tx.project.findUniqueOrThrow({
                  where: { id: created.id },
                })
              ).published,
              null,
            );
            const live = await writeProject({
              ...input,
              id: created.id,
              version: 1,
              publish: true,
            });
            assert.equal(live.version, 2);
            const draft = await writeProject({
              ...input,
              id: created.id,
              version: 2,
              content: { ...content, title: "Unpublished revision" },
            });
            assert.equal(draft.version, 3);
            const row = await tx.project.findUniqueOrThrow({
              where: { id: created.id },
            });
            assert.equal(
              (row.published as { title: string }).title,
              content.title,
            );
            assert.equal(
              (row.draft as { title: string }).title,
              "Unpublished revision",
            );
            assert.equal(row.status, "PUBLISHED");
            await assert.rejects(
              writeProject({ ...input, id: created.id, version: 2 }),
              /changed in another tab/,
            );
            await assert.rejects(
              writeProject({
                ...input,
                id: created.id,
                version: 3,
                slug: `${input.slug}-changed`,
              }),
              /published URL/,
            );
            assert.equal(
              await tx.auditLog.count({ where: { projectId: created.id } }),
              3,
            );
            await assert.rejects(
              writeProject(input),
              (error) =>
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === "P2010" &&
                error.meta?.code === "23505",
            );
            throw rollback;
          },
          { timeout: 30000 },
        ),
        (error) => error === rollback,
      );
    } finally {
      if (previousDb) requireProject.cache[dbPath] = previousDb;
      else delete requireProject.cache[dbPath];
      if (previousWrite) requireProject.cache[writePath] = previousWrite;
      else delete requireProject.cache[writePath];
      await db.$disconnect();
    }
  },
);
