import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { emptyVacancy } from "../src/lib/vacancy-schema";
import { applicantEmailProblemWhere } from "../src/lib/recruitment-email-health";

test(
  "email hardening releases the pool, persists attempts, enforces cooldowns and preserves suppression",
  { skip: !process.env.TEST_DATABASE_URL },
  async () => {
    assert.equal(
      process.env.DATABASE_URL_POOLED,
      process.env.TEST_DATABASE_URL,
    );
    const { db } = await import("../src/lib/db");
    const { sendApplicantReviewEmail, applicantReviewEmailPreview } =
      await import("../src/lib/applicant-review-email");
    const { updateApplicantStatus, queueConfirmationRetry } =
      await import("../src/lib/applicant-review");
    const { eraseApplicant } = await import("../src/lib/applicant-retention");
    const { reconcileDelivery } =
      await import("../src/lib/recruitment-webhooks");
    const { recipientHash, recipientIsSuppressed } =
      await import("../src/lib/recruitment-suppression");
    const { processConfirmation } = await import("../src/lib/recruitment-jobs");
    const previousFetch = globalThis.fetch;
    const previousTransaction = db.$transaction;
    const envKeys = [
      "RESEND_API_KEY",
      "APPLICATION_FROM_EMAIL",
      "APPLICATION_REPLY_TO",
      "AUTH_ENCRYPTION_KEY",
      "RECRUITMENT_SUPPRESSION_KEY",
    ] as const;
    const previousEnvironment = Object.fromEntries(
      envKeys.map((key) => [key, process.env[key]]),
    );
    Object.assign(process.env, {
      RESEND_API_KEY: "mock-only",
      APPLICATION_FROM_EMAIL: "careers@company.example",
      APPLICATION_REPLY_TO: "careers@company.example",
      AUTH_ENCRYPTION_KEY: "34".repeat(32),
      RECRUITMENT_SUPPRESSION_KEY: "",
    });
    const nonce = randomUUID();
    const vacancy = await db.vacancy.create({
      data: { slug: `hardening-${nonce}`, draft: emptyVacancy },
    });
    const revision = await db.vacancyRevision.create({
      data: {
        vacancyId: vacancy.id,
        revision: 1,
        content: { ...emptyVacancy, title: "Test Internship" },
      },
    });
    const ids: string[] = [],
      resumes: string[] = [],
      recipients: string[] = [],
      providerIds: string[] = [];
    async function makeApplication() {
      const key = randomUUID();
      const email = `${key}@example.com`;
      recipients.push(email);
      const resume = await db.resumeObject.create({
        data: {
          objectKey: `applications/${key}.pdf`,
          filename: "test.pdf",
          size: 30,
          scannedAt: new Date(),
        },
      });
      resumes.push(resume.id);
      const app = await db.application.create({
        data: {
          name: "Test Applicant",
          email,
          registration: `TEST-${key}`,
          requestKey: key,
          status: "REVIEWING",
          vacancyId: vacancy.id,
          revisionId: revision.id,
          resumeId: resume.id,
          answers: {},
          consentVersion: "test",
          confirmation: {
            create: {
              status: "SENT",
              payload: {
                from: "careers@company.example",
                to: email,
                reply_to: "careers@company.example",
                subject: "Receipt",
                text: "Received",
              },
            },
          },
        },
      });
      ids.push(app.id);
      return app;
    }
    async function send(app: { id: string }) {
      const current = await db.application.findUniqueOrThrow({
        where: { id: app.id },
        include: { revision: true, confirmation: true, reviewEmail: true },
      });
      const preview = applicantReviewEmailPreview(current);
      assert.ok(preview.token, preview.error);
      return sendApplicantReviewEmail(
        current.id,
        current.version,
        preview.token,
      );
    }
    const accepted = new Map<string, string>();
    let calls = 0;
    let responseStatus = 200;
    let release: (() => void) | undefined;
    let entered: (() => void) | undefined;
    let gate: Promise<void> | undefined;
    let enteredCount = 0;
    globalThis.fetch = async (_url, init) => {
      calls++;
      const key = new Headers(init?.headers).get("Idempotency-Key")!;
      if (++enteredCount === 3) entered?.();
      if (gate) await gate;
      if (responseStatus !== 200)
        return Response.json(
          { name: "test_error" },
          { status: responseStatus, headers: { "retry-after": "180" } },
        );
      if (!accepted.has(key)) {
        const providerId = `hardening-provider-${randomUUID()}`;
        accepted.set(key, providerId);
        providerIds.push(providerId);
      }
      return Response.json({ id: accepted.get(key) });
    };
    try {
      const apps = await Promise.all([
        makeApplication(),
        makeApplication(),
        makeApplication(),
      ]);
      gate = new Promise<void>((resolve) => {
        release = resolve;
      });
      const allEntered = new Promise<void>((resolve) => {
        entered = resolve;
      });
      const sends = apps.map(send);
      await allEntered;
      try {
        let timeout: ReturnType<typeof setTimeout> | undefined;
        try {
          await Promise.race([
            db.$queryRaw`SELECT 1`,
            new Promise((_, reject) => {
              timeout = setTimeout(
                () =>
                  reject(
                    new Error("Email sends exhausted the connection pool"),
                  ),
                1500,
              );
            }),
          ]);
        } finally {
          clearTimeout(timeout);
        }
        const inFlight = await db.applicationReviewEmail.findMany({
          where: { applicationId: { in: apps.map((app) => app.id) } },
        });
        assert.equal(inFlight.length, 3);
        assert.ok(
          inFlight.every((email) => email.attempts === 1 && email.lockedUntil),
          "Attempts are committed while provider requests are still pending",
        );
        await assert.rejects(
          updateApplicantStatus(apps[0].id, 1, "REJECTED"),
          /currently being sent/,
        );
        await assert.rejects(
          eraseApplicant(apps[0].id, {
            version: 1,
            registration: apps[0].registration,
          }),
          /currently being sent/,
        );
        await assert.rejects(send(apps[0]), /currently being sent/);
        assert.equal(
          await db.application.count({
            where: {
              AND: [
                { id: { in: apps.map((app) => app.id) } },
                applicantEmailProblemWhere(),
              ],
            },
          }),
          0,
          "Active sends are not reported as failures",
        );
      } finally {
        release!();
        gate = undefined;
      }
      await Promise.all(sends);

      const limited = await makeApplication();
      responseStatus = 429;
      assert.ok((await send(limited)).error);
      const limitedRecord = await db.applicationReviewEmail.findUniqueOrThrow({
        where: { applicationId: limited.id },
      });
      assert.equal(limitedRecord.status, "PENDING");
      assert.ok(limitedRecord.nextAttempt.getTime() - Date.now() > 170000);
      const beforeRetry = calls;
      await assert.rejects(send(limited), /retry time/);
      assert.equal(calls, beforeRetry);
      assert.equal(
        await db.application.count({
          where: { AND: [{ id: limited.id }, applicantEmailProblemWhere()] },
        }),
        1,
        "Review failures are visible in the dashboard filter",
      );
      const invalid = await makeApplication();
      responseStatus = 422;
      assert.ok((await send(invalid)).error);
      assert.equal(
        (
          await db.applicationReviewEmail.findUniqueOrThrow({
            where: { applicationId: invalid.id },
          })
        ).status,
        "NEEDS_REVIEW",
      );
      await assert.rejects(send(invalid), /provider requires review/);

      const ambiguous = await makeApplication();
      responseStatus = 200;
      let transactions = 0;
      db.$transaction = new Proxy(previousTransaction, {
        apply(target, thisArg, args) {
          if (++transactions === 2)
            throw new Error(
              "Simulated database failure after provider acceptance",
            );
          return Reflect.apply(target, thisArg, args);
        },
      });
      try {
        await assert.rejects(send(ambiguous), /Simulated database failure/);
      } finally {
        db.$transaction = previousTransaction;
      }
      const ambiguousRecord = await db.applicationReviewEmail.findUniqueOrThrow(
        { where: { applicationId: ambiguous.id } },
      );
      assert.equal(ambiguousRecord.attempts, 1);
      assert.ok(ambiguousRecord.lockedUntil);
      const distinctMessages = accepted.size;
      await assert.rejects(send(ambiguous), /currently being sent/);
      await db.applicationReviewEmail.update({
        where: { id: ambiguousRecord.id },
        data: { lockedUntil: new Date(0), nextAttempt: new Date(0) },
      });
      await send(ambiguous);
      assert.equal(
        accepted.size,
        distinctMessages,
        "Recovery reuses the original provider idempotency key",
      );
      assert.equal(
        (
          await db.applicationReviewEmail.findUniqueOrThrow({
            where: { id: ambiguousRecord.id },
          })
        ).attempts,
        2,
      );

      // A bounce predating >100 weaker events must still win when first linked.
      const delivered = await db.applicationReviewEmail.findUniqueOrThrow({
        where: { applicationId: apps[0].id },
      });
      const occurred = Date.now();
      await db.recruitmentWebhookEvent.createMany({
        data: [
          {
            id: `old-bounce-${nonce}`,
            providerId: delivered.providerId!,
            type: "email.bounced",
            occurredAt: new Date(occurred - 10000),
          },
          ...Array.from({ length: 105 }, (_, i) => ({
            id: `new-sent-${nonce}-${i}`,
            providerId: delivered.providerId!,
            type: "email.sent",
            occurredAt: new Date(occurred + i),
          })),
        ],
      });
      await db.$transaction((tx) =>
        reconcileDelivery(tx, delivered.providerId!),
      );
      assert.equal(
        (
          await db.applicationReviewEmail.findUniqueOrThrow({
            where: { id: delivered.id },
          })
        ).deliveryStatus,
        "BOUNCED",
      );
      const hash = recipientHash(apps[0].email);
      const suppression = await db.recruitmentSuppression.findUniqueOrThrow({
        where: { recipientHash: hash },
      });
      assert.equal(JSON.stringify(suppression).includes(apps[0].email), false);
      await eraseApplicant(apps[0].id, {
        version: 1,
        registration: apps[0].registration,
      });
      assert.equal(
        await db.$transaction((tx) => recipientIsSuppressed(tx, apps[0].email)),
        true,
        "Suppression survives applicant deletion",
      );
      process.env.RECRUITMENT_SUPPRESSION_KEY = "34".repeat(32);
      process.env.AUTH_ENCRYPTION_KEY = "56".repeat(32);
      assert.equal(
        await db.$transaction((tx) => recipientIsSuppressed(tx, apps[0].email)),
        true,
        "Pinning the old suppression key preserves blocks during owner key rotation",
      );
      process.env.AUTH_ENCRYPTION_KEY = "34".repeat(32);
      process.env.RECRUITMENT_SUPPRESSION_KEY = "";
      await db.confirmationEmail.update({
        where: { applicationId: apps[1].id },
        data: {
          status: "PENDING",
          payload: {
            from: "careers@company.example",
            to: apps[0].email,
            reply_to: "careers@company.example",
            subject: "Receipt",
            text: "Received",
          },
        },
      });
      const confirmation = await db.confirmationEmail.findUniqueOrThrow({
        where: { applicationId: apps[1].id },
      });
      const callsBeforeSuppression = calls;
      await assert.rejects(
        queueConfirmationRetry(apps[1].id),
        /Further email is blocked/,
      );
      await processConfirmation(confirmation.id);
      assert.equal(
        calls,
        callsBeforeSuppression,
        "Confirmation workers also enforce suppression",
      );
      assert.equal(
        (
          await db.confirmationEmail.findUniqueOrThrow({
            where: { id: confirmation.id },
          })
        ).status,
        "NEEDS_REVIEW",
      );
    } finally {
      release?.();
      globalThis.fetch = previousFetch;
      db.$transaction = previousTransaction;
      await db.application.deleteMany({ where: { id: { in: ids } } });
      await db.resumeObject.deleteMany({ where: { id: { in: resumes } } });
      await db.recruitmentWebhookEvent.deleteMany({
        where: { providerId: { in: providerIds } },
      });
      await db.recruitmentSuppression.deleteMany({
        where: { recipientHash: { in: recipients.map(recipientHash) } },
      });
      await db.vacancyRevision.delete({ where: { id: revision.id } });
      await db.vacancy.delete({ where: { id: vacancy.id } });
      for (const [key, value] of Object.entries(previousEnvironment)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
      await db.$disconnect();
    }
  },
);
