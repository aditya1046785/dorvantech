import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

test("cached homepage rejects database failures; dynamic careers keep their fallback", () => {
  // Load server-only modules in a server environment with an isolated fake DB.
  const result = spawnSync(process.execPath, ["--conditions=react-server", "--import", "tsx", "--eval", `
    const assert = require('node:assert/strict');
    const { Prisma } = require('@prisma/client');
    const dbPath = require.resolve('./src/lib/db.ts');
    let failure;
    require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: {
      db: { vacancy: { findMany: async () => { if (failure) throw failure; return []; } } }
    } };
    const { publicVacancies } = require('./src/lib/vacancies.ts');
    (async () => {
      process.env.DATABASE_URL_POOLED = 'postgresql://unused:unused@localhost/test';
      assert.deepEqual(await publicVacancies(true), []);
      for (const code of ['P1001', 'P2024', 'P2021']) {
        failure = new Prisma.PrismaClientKnownRequestError('Simulated failure', {
          code, clientVersion: '6.19.3'
        });
        await assert.rejects(publicVacancies(true), error => error === failure);
        assert.equal(await publicVacancies(), null);
      }
      failure = new Error('Unexpected error');
      await assert.rejects(publicVacancies(), error => error === failure);
      delete process.env.DATABASE_URL_POOLED;
      assert.equal(await publicVacancies(true), null);
    })().catch(error => { console.error(error); process.exitCode = 1; });
  `], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});
