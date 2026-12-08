import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

test("admin summaries reuse queries, authorize cache hits, and invalidate together", () => {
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
    const entries = new Map();
    globalThis.__incrementalCache = {
      generateSimpleCacheKey: async key => key,
      get: async key => entries.get(key),
      set: async (key, value, options) => entries.set(key, { value, tags: options.tags }),
    };
    let authorizations = 0, allowed = true, queries = 0;
    const authPath = require.resolve('./src/lib/auth.ts');
    require.cache[authPath] = { id: authPath, filename: authPath, loaded: true, exports: {
      requireOwner: async () => { authorizations++; if (!allowed) throw Error('Unauthorized'); }
    } };
    const dbPath = require.resolve('./src/lib/db.ts');
    require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: { db: {
      vacancy: { findMany: async args => { queries++; assert.equal(args.select.publishedRevision, undefined); return []; } },
      application: {
        groupBy: async args => { queries++; return [{ status: 'NEW', _count: { _all: args.where?.vacancyId === 'other' ? 1 : 3 } }]; },
        count: async () => { queries++; return 2; },
      },
      confirmationEmail: { count: async () => { queries++; return 2; } },
      resumeObject: { count: async () => { queries++; return 0; } },
      auditLog: { findFirst: async () => { queries++; return { createdAt: new Date('2026-12-01T00:00:00Z') }; } },
    } } };
    const { adminVacancyDashboard, adminVacancyOptions, adminApplicantSummary, adminRecruitmentHealth } = require('./src/lib/admin-data.ts');
    (async () => {
      const dashboard = await adminVacancyDashboard();
      assert.equal(dashboard.emailProblems, 2);
      await adminVacancyDashboard();
      assert.equal(queries, 3);
      assert.equal(authorizations, 2, 'cache hits must still authorize');
      await adminVacancyOptions(); await adminVacancyOptions();
      assert.equal(queries, 4);
      assert.deepEqual(await adminApplicantSummary({}), [3, 3, 0, 2]);
      await adminApplicantSummary({}); assert.equal(queries, 6);
      assert.deepEqual(await adminApplicantSummary({ vacancyId: 'other' }), [1, 1, 0, 2]);
      assert.equal(queries, 8, 'different filters need separate summaries');
      allowed = false;
      await assert.rejects(adminVacancyDashboard(), /Unauthorized/);
      await assert.rejects(adminVacancyOptions(), /Unauthorized/);
      await assert.rejects(adminApplicantSummary({}), /Unauthorized/);
      assert.equal(queries, 8, 'unauthorized reads cannot reach a cached or live result');
      allowed = true;
      for (const [key, entry] of entries) if (entry.tags.includes('admin-recruitment')) entries.delete(key);
      await adminVacancyDashboard(); await adminVacancyOptions(); await adminApplicantSummary({});
      assert.equal(queries, 14, 'edits invalidate all three summary caches');
      const health = await adminRecruitmentHealth(180);
      assert.ok(health.lastJob.createdAt instanceof Date);
      await adminRecruitmentHealth(180);
      assert.equal(queries, 18);
      allowed = false;
      await assert.rejects(adminRecruitmentHealth(180), /Unauthorized/);
      assert.equal(queries, 18);
    })().catch(error => { process.stderr.write(String(error.stack)); process.exitCode = 1; });
  `,
    ],
    { encoding: "utf8", env: { ...process.env, NODE_TEST_CONTEXT: "" } },
  );
  assert.equal(result.status, 0, result.stderr || result.stdout);
});
