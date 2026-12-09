import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { emptyVacancy } from "../src/lib/vacancy-schema";

test(
  "manual review emails persist intent, deduplicate concurrent sends, retry safely and track delivery",
  { skip: !process.env.TEST_DATABASE_URL },
  async () => {
    assert.equal(
      process.env.DATABASE_URL_POOLED,
      process.env.TEST_DATABASE_URL,
      "Use a disposable test database",
    );
    const { db } = await import("../src/lib/db");
    const { updateApplicantStatus } =
      await import("../src/lib/applicant-review");
    const { applicantReviewEmailPreview, sendApplicantReviewEmail } =
      await import("../src/lib/applicant-review-email");
    const { recordDeliveryEvent } =
      await import("../src/lib/recruitment-webhooks");
    const { eraseApplicant } = await import("../src/lib/applicant-retention");
    const { runRecruitmentJobs } = await import("../src/lib/recruitment-jobs");
    const oldFetch = globalThis.fetch;
    const originalEnvironment = {
      RESEND_API_KEY: process.env.RESEND_API_KEY,
      APPLICATION_FROM_EMAIL: process.env.APPLICATION_FROM_EMAIL,
      APPLICATION_REPLY_TO: process.env.APPLICATION_REPLY_TO,
      AUTH_ENCRYPTION_KEY: process.env.AUTH_ENCRYPTION_KEY,
    };
    Object.assign(process.env, {
      RESEND_API_KEY: "mock-only",
      APPLICATION_FROM_EMAIL: "careers@company.example",
      APPLICATION_REPLY_TO: "careers@company.example",
      AUTH_ENCRYPTION_KEY: process.env.AUTH_ENCRYPTION_KEY ?? "12".repeat(32),
    });
    const nonce = randomUUID();
    const vacancy = await db.vacancy.create({
      data: { slug: `review-mail-${nonce}`, draft: emptyVacancy },
    });
    const revision = await db.vacancyRevision.create({
      data: {
        vacancyId: vacancy.id,
        revision: 1,
        content: { ...emptyVacancy, title: "Original Internship" },
      },
    });
    const appIds: string[] = [],
      resumeIds: string[] = [],
      providerIds: string[] = [];
    let otherVacancyId: string | undefined;
    async function makeApplication(
      targetVacancy = vacancy.id,
      targetRevision = revision.id,
      recipient?: string,
    ) {
      const key = randomUUID();
      const resume = await db.resumeObject.create({
        data: {
          objectKey: `applications/${key}.pdf`,
          filename: "test.pdf",
          size: 30,
          scannedAt: new Date(),
        },
      });
      resumeIds.push(resume.id);
      const app = await db.application.create({
        data: {
          vacancyId: targetVacancy,
          revisionId: targetRevision,
          requestKey: key,
          registration: `TEST-${key}`,
          name: "Ananya Rao",
          email: recipient ?? `${key}@example.com`,
          answers: {},
          consentVersion: "test",
          resumeId: resume.id,
          confirmation: {
            create: {
              payload: {},
              status: "SENT",
              deliveryStatus: "DELIVERED",
            },
          },
        },
      });
      appIds.push(app.id);
      return app;
    }
    async function preview(id: string) {
      const app = await db.application.findUniqueOrThrow({
        where: { id },
        include: { revision: true, confirmation: true, reviewEmail: true },
      });
      return { app, preview: applicantReviewEmailPreview(app) };
    }
    const requests: { key: string; body: Record<string, string> }[] = [];
    let fail = false;
    globalThis.fetch = async (input, init) => {
      assert.equal(input, "https://api.resend.com/emails");
      const key = new Headers(init?.headers).get("Idempotency-Key")!;
      requests.push({ key, body: JSON.parse(String(init?.body)) });
      if (fail) throw new Error("simulated lost response");
      const providerId = `provider-${key.split("/")[1]}`;
      providerIds.push(providerId);
      return Response.json({ id: providerId });
    };
    try {
      const first = await makeApplication();
      assert.ok((await preview(first.id)).preview.error);
      await updateApplicantStatus(first.id, 1, "REVIEWING");
      assert.equal(
        await db.applicationReviewEmail.count({
          where: { applicationId: first.id },
        }),
        0,
        "Status changes must not queue/send review emails",
      );
      assert.equal(requests.length, 0);
      const firstPreview = (await preview(first.id)).preview;
      assert.ok(firstPreview.token);
      await assert.rejects(
        sendApplicantReviewEmail(first.id, 1, firstPreview.token),
        /changed/,
      );
      await assert.rejects(
        sendApplicantReviewEmail(first.id, 2, "0".repeat(64)),
        /details changed/,
      );
      assert.equal(requests.length, 0);
      const outcomes = await Promise.allSettled([
        sendApplicantReviewEmail(first.id, 2, firstPreview.token),
        sendApplicantReviewEmail(first.id, 2, firstPreview.token),
      ]);
      assert.ok(outcomes.some((r) => r.status === "fulfilled"));
      assert.equal(
        requests.length,
        1,
        "Double clicks cannot send two messages",
      );
      assert.equal(requests[0].body.to, first.email);
      assert.ok(requests[0].body.subject.includes(first.registration));
      assert.ok(requests[0].body.text.includes("Original Internship"));
      const sent = await db.applicationReviewEmail.findUniqueOrThrow({
        where: { applicationId: first.id },
      });
      assert.equal(sent.status, "SENT");
      await assert.rejects(
        sendApplicantReviewEmail(first.id, 2, firstPreview.token),
        /already accepted/,
      );
      for (const type of ["email.delivered", "email.bounced", "email.sent"])
        await recordDeliveryEvent(`${type}-${nonce}`, {
          type,
          created_at: new Date().toISOString(),
          data: { email_id: sent.providerId },
        });
      assert.equal(
        (
          await db.applicationReviewEmail.findUniqueOrThrow({
            where: { id: sent.id },
          })
        ).deliveryStatus,
        "BOUNCED",
      );

      const second = await makeApplication();
      await updateApplicantStatus(second.id, 1, "REVIEWING");
      let secondPreview = (await preview(second.id)).preview;
      fail = true;
      assert.ok(
        (await sendApplicantReviewEmail(second.id, 2, secondPreview.token!))
          .error,
      );
      const failedRequest = requests.at(-1)!;
      const beforeJob = requests.length;
      await runRecruitmentJobs();
      assert.equal(
        requests.length,
        beforeJob,
        "Scheduled jobs must never retry a review email",
      );
      assert.equal(
        (
          await db.applicationReviewEmail.findUniqueOrThrow({
            where: { applicationId: second.id },
          })
        ).attempts,
        1,
      );
      process.env.APPLICATION_FROM_EMAIL = "updated@company.example";
      secondPreview = (await preview(second.id)).preview;
      assert.equal(
        secondPreview.payload?.from,
        failedRequest.body.from,
        "Retries keep the original approved sender/body",
      );
      fail = false;
      await assert.rejects(
        sendApplicantReviewEmail(second.id, 2, secondPreview.token!),
        /retry time/,
      );
      await db.applicationReviewEmail.update({
        where: { applicationId: second.id },
        data: { nextAttempt: new Date(0) },
      });
      const retried = await sendApplicantReviewEmail(
        second.id,
        2,
        secondPreview.token!,
      );
      assert.ok(retried.providerId);
      assert.equal(requests.at(-1)!.key, failedRequest.key);
      assert.deepEqual(requests.at(-1)!.body, failedRequest.body);

      const third = await makeApplication();
      await updateApplicantStatus(third.id, 1, "REVIEWING");
      const thirdPreview = (await preview(third.id)).preview;
      fail = true;
      await sendApplicantReviewEmail(third.id, 2, thirdPreview.token!);
      await db.applicationReviewEmail.update({
        where: { applicationId: third.id },
        data: { createdAt: new Date(Date.now() - 21 * 3600000) },
      });
      const count = requests.length;
      await assert.rejects(
        sendApplicantReviewEmail(third.id, 2, thirdPreview.token!),
        /retry window/,
      );
      assert.equal(requests.length, count);

      const fourth = await makeApplication();
      await updateApplicantStatus(fourth.id, 1, "REVIEWING");
      const fourthPreview = (await preview(fourth.id)).preview;
      await sendApplicantReviewEmail(fourth.id, 2, fourthPreview.token!);
      await updateApplicantStatus(fourth.id, 2, "REJECTED");
      const countAfterFailure = requests.length;
      await assert.rejects(
        sendApplicantReviewEmail(fourth.id, 3, fourthPreview.token!),
        /Reviewing/,
      );
      assert.equal(
        requests.length,
        countAfterFailure,
        "A retry cannot send a stale review update",
      );

      const fifth = await makeApplication();
      await updateApplicantStatus(fifth.id, 1, "REVIEWING");
      await db.confirmationEmail.update({
        where: { applicationId: fifth.id },
        data: { deliveryStatus: "COMPLAINED" },
      });
      await assert.rejects(
        sendApplicantReviewEmail(
          fifth.id,
          2,
          (await preview(fifth.id)).preview.token!,
        ),
        /delivery problem/,
      );
      assert.equal(
        await db.applicationReviewEmail.count({
          where: { applicationId: fifth.id },
        }),
        0,
      );

      const otherVacancy = await db.vacancy.create({
        data: { slug: `review-mail-other-${nonce}`, draft: emptyVacancy },
      });
      otherVacancyId = otherVacancy.id;
      const otherRevision = await db.vacancyRevision.create({
        data: {
          vacancyId: otherVacancy.id,
          revision: 1,
          content: { ...emptyVacancy, title: "Another Internship" },
        },
      });
      const blockedElsewhere = await makeApplication(
        otherVacancy.id,
        otherRevision.id,
        first.email,
      );
      await updateApplicantStatus(blockedElsewhere.id, 1, "REVIEWING");
      await assert.rejects(
        sendApplicantReviewEmail(
          blockedElsewhere.id,
          2,
          (await preview(blockedElsewhere.id)).preview.token!,
        ),
        /previous message/,
      );
      assert.equal(
        requests.length,
        countAfterFailure,
        "A bounce on another application blocks new contact to the same recipient",
      );

      await eraseApplicant(first.id, {
        version: 2,
        registration: first.registration,
      });
      assert.equal(
        await db.applicationReviewEmail.count({
          where: { applicationId: first.id },
        }),
        0,
      );
      assert.equal(
        await db.recruitmentWebhookEvent.count({
          where: { providerId: sent.providerId! },
        }),
        0,
      );
      await assert.rejects(
        sendApplicantReviewEmail(
          blockedElsewhere.id,
          2,
          (await preview(blockedElsewhere.id)).preview.token!,
        ),
        /previous message/,
      );
      assert.equal(
        requests.length,
        countAfterFailure,
        "Deletion must not send any messages",
      );
    } finally {
      globalThis.fetch = oldFetch;
      for (const [key, value] of Object.entries(originalEnvironment)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
      await db.application.deleteMany({ where: { id: { in: appIds } } });
      await db.resumeObject.deleteMany({ where: { id: { in: resumeIds } } });
      await db.vacancyRevision.delete({ where: { id: revision.id } });
      await db.vacancy.delete({ where: { id: vacancy.id } });
      if (otherVacancyId) {
        await db.vacancyRevision.deleteMany({
          where: { vacancyId: otherVacancyId },
        });
        await db.vacancy.delete({ where: { id: otherVacancyId } });
      }
      await db.recruitmentWebhookEvent.deleteMany({
        where: { providerId: { in: providerIds } },
      });
      await db.$disconnect();
    }
  },
);
