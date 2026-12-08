import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

test("published caches reuse queries, expire deadlines, invalidate edits, and keep application reads live", () => {
  const result = spawnSync(
    process.execPath,
    [
      "--conditions=react-server",
      "--import",
      "tsx",
      "--eval",
      `
    globalThis.AsyncLocalStorage = require('node:async_hooks').AsyncLocalStorage;
    const assert = require('node:assert/strict');
    const { Prisma } = require('@prisma/client');
    const { emptyVacancy } = require('./src/lib/vacancy-schema.ts');
    const { emptyContent } = require('./src/lib/project-schema.ts');
    process.env.DATABASE_URL_POOLED = 'postgresql://unused:unused@localhost/test';
    // Exercise Next's real unstable_cache with an isolated incremental storage backend.
    const entries = new Map();
    globalThis.__incrementalCache = {
      generateSimpleCacheKey: async key => key,
      get: async key => entries.get(key),
      set: async (key, value, options) => entries.set(key, { value, tags: options.tags }),
    };
    const invalidate = tag => {
      for (const [key, entry] of entries) if (entry.tags.includes(tag)) entries.delete(key);
    };
    const RealDate = Date;
    let now = '2026-12-01T18:29:59Z';
    globalThis.Date = class extends RealDate {
      constructor(...args) { super(...(args.length ? args : [now])); }
    };
    let calls = 0, failure;
    let rows = [{ slug: 'intern', status: 'PUBLISHED', publishedRevision: 1,
      published: { ...emptyVacancy, title: 'Intern', deadline: '2026-12-01' } }];
    let projectCalls = 0;
    const project = { id: 'one', slug: 'one', homepage: true, position: 0,
      updatedAt: new RealDate(), published: { ...emptyContent, title: 'One', category: 'Software', summary: 'A project', overview: 'The story' } };
    const readProject = async args => {
      projectCalls++;
      assert.equal(args.select.draft, undefined);
      assert.equal(args.select.published, true);
      return project;
    };
    const dbPath = require.resolve('./src/lib/db.ts');
    require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: { db: {
      vacancy: { findMany: async () => { calls++; if (failure) throw failure; return rows; } },
      project: { findMany: async args => [await readProject(args)], findUnique: readProject },
    } } };
    const { browseVacancies, publicVacancies } = require('./src/lib/vacancies.ts');
    const { publicProjects, publicProject } = require('./src/lib/projects.ts');
    (async () => {
      assert.equal((await browseVacancies())[0].open, true);
      now = '2026-12-01T18:30:00Z';
      assert.equal((await browseVacancies())[0].open, false);
      assert.equal(calls, 1, 'deadline must expire without a database query');
      rows = [{ ...rows[0], status: 'CLOSED' }];
      assert.equal((await publicVacancies())[0].open, false);
      assert.equal(calls, 2, 'application reads must bypass the listing cache');
      invalidate('public-vacancies');
      assert.equal((await browseVacancies())[0].open, false);
      assert.equal(calls, 3);
      invalidate('public-vacancies');
      failure = new Prisma.PrismaClientKnownRequestError('offline', { code:'P1001', clientVersion:'6' });
      await assert.rejects(browseVacancies(true), error => error === failure, 'ISR must preserve its previous snapshot on failure');
      assert.equal(await browseVacancies(), null);
      failure = undefined;
      assert.equal((await browseVacancies()).length, 1, 'outage must not be cached');
      assert.equal(calls, 6);
      assert.ok((await publicProjects())[0].updatedAt instanceof Date);
      await publicProjects();
      assert.equal(projectCalls, 1);
      await publicProject('one');
      await publicProject('one');
      assert.equal(projectCalls, 2, 'detail lookup must reuse its own cache');
      invalidate('public-projects');
      await publicProjects();
      await publicProject('one');
      assert.equal(projectCalls, 4, 'publishing invalidates list and detail together');
    })().catch(error => { process.stderr.write(String(error.stack)); process.exitCode = 1; });
  `,
    ],
    { encoding: "utf8", env: { ...process.env, NODE_TEST_CONTEXT: "" } },
  );
  assert.equal(result.status, 0, result.stderr || result.stdout);
});
