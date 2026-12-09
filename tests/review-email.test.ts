import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  buildReviewEmail,
  reviewEmailBlockReason,
  reviewEmailRetryAllowed,
  reviewEmailSettings,
  reviewEmailRequestSchema,
} from "../src/lib/review-email-template";

const settings = {
  from: "DORVANTECH Recruitment <careers@company.example>",
  replyTo: "careers@company.example",
};
test("review email includes the application number, original role, clear next steps and company signature", () => {
  const email = buildReviewEmail(
    {
      name: "Ananya Rao",
      email: "ananya@example.com",
      registration: "DOR-2026-0042",
    },
    "Software Engineering Intern",
    settings,
  );
  assert.equal(email.to, "ananya@example.com");
  assert.equal(email.reply_to, settings.replyTo);
  assert.match(
    email.subject,
    /Application under review.*DOR-2026-0042.*DORVANTECH/,
  );
  for (const fragment of [
    "Dear Ananya Rao,",
    "Application number: DOR-2026-0042",
    "Software Engineering Intern",
    "currently under review",
    "We will inform you by email",
    "No action is required",
    "Kind regards,",
    "Recruitment Team",
    settings.replyTo,
  ]) {
    assert.ok(email.text.includes(fragment), fragment);
    assert.ok(email.html.includes(fragment), fragment);
  }
  assert.doesNotMatch(email.html, /<img|<script|https?:\/\//i);
});
test("applicant and role content is escaped in HTML and cannot inject email headers", () => {
  const email = buildReviewEmail(
    {
      name: '<img src=x onerror="alert(1)">',
      email: "a@example.com",
      registration: "REF\r\nBcc: attacker@example.com",
    },
    "R&D <Intern>\nRole",
    settings,
  );
  assert.doesNotMatch(email.html, /<img/);
  assert.ok(email.html.includes("&lt;img"));
  assert.ok(email.html.includes("R&amp;D &lt;Intern&gt; Role"));
  assert.doesNotMatch(email.subject, /[\r\n]/);
  assert.throws(() =>
    buildReviewEmail(
      { name: "A", email: "bad-address", registration: "REF" },
      "Intern",
      settings,
    ),
  );
});
test("sender setup requires a single real mailbox and reply address", () => {
  const env = {
    AUTH_ENCRYPTION_KEY: "12".repeat(32),
    RESEND_API_KEY: "test-only",
    APPLICATION_FROM_EMAIL: "Old name <careers@company.example>",
    APPLICATION_REPLY_TO: "careers@company.example",
  };
  assert.deepEqual(reviewEmailSettings(env), {
    from: settings.from,
    replyTo: settings.replyTo,
  });
  for (const changes of [
    { RESEND_API_KEY: "" },
    { AUTH_ENCRYPTION_KEY: "" },
    { APPLICATION_FROM_EMAIL: "" },
    { APPLICATION_REPLY_TO: "bad" },
    { APPLICATION_FROM_EMAIL: "onboarding@resend.dev" },
    {
      APPLICATION_FROM_EMAIL:
        "A <careers@company.example>\r\nBcc: other@example.com",
    },
    { APPLICATION_FROM_EMAIL: "a@example.com,b@example.com" },
  ])
    assert.ok(reviewEmailSettings({ ...env, ...changes }).error);
});
test("only Reviewing applications are eligible and delivery failures block further contact", () => {
  assert.equal(reviewEmailBlockReason("REVIEWING", "DELIVERED"), null);
  for (const status of [
    "NEW",
    "SHORTLISTED",
    "INTERVIEW",
    "SELECTED",
    "REJECTED",
    "WITHDRAWN",
  ])
    assert.ok(reviewEmailBlockReason(status));
  for (const delivery of ["BOUNCED", "COMPLAINED", "SUPPRESSED", "FAILED"])
    assert.ok(reviewEmailBlockReason("REVIEWING", delivery));
});
test("manual retries stop before provider deduplication expires and bound attempts", () => {
  const now = Date.now();
  const email = { status: "PENDING", createdAt: new Date(now), attempts: 1 };
  assert.equal(reviewEmailRetryAllowed(email, now), true);
  assert.equal(
    reviewEmailRetryAllowed(
      { ...email, createdAt: new Date(now - 20 * 3600000) },
      now,
    ),
    false,
  );
  assert.equal(reviewEmailRetryAllowed({ ...email, attempts: 6 }, now), false);
  assert.equal(
    reviewEmailRetryAllowed(
      { ...email, lockedUntil: new Date(now + 60000) },
      now,
    ),
    false,
  );
  assert.equal(
    reviewEmailRetryAllowed(
      { ...email, nextAttempt: new Date(now + 60000) },
      now,
    ),
    false,
  );
  assert.equal(
    reviewEmailRetryAllowed({ ...email, status: "SENT" }, now),
    false,
  );
  assert.equal(
    reviewEmailRequestSchema.safeParse({ id: "a", version: 1 }).success,
    false,
  );
  assert.equal(
    reviewEmailRequestSchema.safeParse({
      id: "a",
      version: 0,
      previewToken: "a".repeat(64),
    }).success,
    false,
  );
});
test("review email action authorizes every request before validating or sending", () => {
  const result = spawnSync(
    process.execPath,
    [
      "--conditions=react-server",
      "--import",
      "tsx",
      "--eval",
      `
    const assert = require('node:assert/strict');
    const navigationPath = require.resolve('next/navigation');
    require.cache[navigationPath] = { id: navigationPath, filename: navigationPath, loaded: true, exports: { redirect: () => { throw Error('Unexpected redirect'); } } };
    const authPath = require.resolve('./src/lib/auth.ts');
    let authorizations = 0;
    require.cache[authPath] = { id: authPath, filename: authPath, loaded: true, exports: {
      requireOwner: async () => { authorizations++; throw Error('Unauthorized'); }
    }};
    globalThis.fetch = async () => { throw Error('Must not contact email provider'); };
    const { sendApplicantReviewUpdate } = require('./src/app/aditya/internships/applications/actions.ts');
    (async () => {
      await assert.rejects(sendApplicantReviewUpdate({}, new FormData()), /Unauthorized/);
      await assert.rejects(sendApplicantReviewUpdate({}, new FormData()), /Unauthorized/);
      assert.equal(authorizations, 2);
    })().catch(error => { process.stderr.write(String(error.stack)); process.exitCode = 1; });
  `,
    ],
    { encoding: "utf8", env: { ...process.env, NODE_TEST_CONTEXT: "" } },
  );
  assert.equal(result.status, 0, result.stderr || result.stdout);
});
