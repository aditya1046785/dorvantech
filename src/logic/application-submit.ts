import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import { Prisma, type Vacancy } from "@prisma/client";
import { db } from "@/lib/db";
import type { ApplicationAnswers } from "@/lib/application-schema";
import { resumeMetadataError } from "@/lib/application-schema";
import {
  confirmationText,
  pdfContentValid,
} from "@/lib/application-submission";
import {
  assertResumeStorage,
  scanResume,
  uploadResume,
} from "@/lib/resume-storage";
import { vacancyExpired, vacancySchema } from "@/lib/vacancy-schema";

export class SubmissionError extends Error {
  constructor(
    message: string,
    public readonly status = 400,
  ) {
    super(message);
  }
}

async function validateAndStoreResume(file: File) {
  const metadataError = resumeMetadataError(file);
  if (metadataError) throw new SubmissionError(metadataError);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!pdfContentValid(bytes)) {
    throw new SubmissionError("Please upload a valid PDF résumé.");
  }
  await assertResumeStorage();
  await scanResume(bytes);

  const objectKey = `applications/${randomUUID()}.pdf`;
  const resume = await db.resumeObject.create({
    data: {
      objectKey,
      filename: file.name.replace(/[\x00-\x1f\x7f/\\]/g, "_").slice(0, 200),
      size: bytes.length,
      scannedAt: new Date(),
    },
  });
  await uploadResume(objectKey, bytes);
  return resume;
}

function buildConfirmationPayload(
  answers: ApplicationAnswers,
  title: string,
  registration: string,
) {
  return {
    from: process.env.APPLICATION_FROM_EMAIL!,
    to: answers.email,
    reply_to: process.env.APPLICATION_REPLY_TO!,
    subject: `Application received · ${title}`,
    text: confirmationText(answers.name, title, registration, new Date()),
  };
}

async function createApplicationRecord(params: {
  vacancyId: string;
  revisionNumber: number;
  requestKey: string;
  registration: string;
  answers: ApplicationAnswers;
  resumeId: string;
}) {
  return db.$transaction(
    async (tx) => {
      await tx.$queryRaw(
        Prisma.sql`SELECT "id" FROM "Vacancy" WHERE "id" = ${params.vacancyId} FOR UPDATE`,
      );
      const latest = await tx.vacancy.findUniqueOrThrow({
        where: { id: params.vacancyId },
      });
      const content = latest.published ? vacancySchema.parse(latest.published) : null;
      if (latest.status !== "PUBLISHED" || !content || vacancyExpired(content)) {
        throw new SubmissionError("This vacancy closed while you were applying.", 409);
      }
      if (latest.publishedRevision !== params.revisionNumber) {
        throw new SubmissionError(
          "The role details changed while you were applying. Please review the role details and reopen the application.",
          409,
        );
      }
      const revision = await tx.vacancyRevision.findUnique({
        where: {
          vacancyId_revision: {
            vacancyId: params.vacancyId,
            revision: latest.publishedRevision,
          },
        },
      });
      if (!revision) {
        throw new SubmissionError("This vacancy is temporarily unavailable.", 503);
      }
      return tx.application.create({
        include: { confirmation: true },
        data: {
          registration: params.registration,
          requestKey: params.requestKey,
          vacancyId: params.vacancyId,
          revisionId: revision.id,
          email: params.answers.email,
          name: params.answers.name,
          answers: params.answers,
          consentVersion: "recruitment-2026-11-22",
          resumeId: params.resumeId,
          confirmation: {
            create: {
              payload: buildConfirmationPayload(
                params.answers,
                content.title,
                params.registration,
              ),
            },
          },
        },
      });
    },
    { maxWait: 10000, timeout: 20000 },
  );
}

async function checkReplayOrDuplicate(
  vacancy: Vacancy,
  requestKey: string,
  email: string,
): Promise<string | null> {
  const previous = await db.application.findUnique({ where: { requestKey } });
  if (previous) {
    if (previous.vacancyId !== vacancy.id || previous.email !== email) {
      throw new SubmissionError("Submission reference already used.", 409);
    }
    return previous.registration;
  }
  const existing = await db.application.findUnique({
    where: { vacancyId_email: { vacancyId: vacancy.id, email } },
  });
  if (existing) {
    throw new SubmissionError(
      "An application with this email has already been submitted for this vacancy. Check your confirmation email or contact us.",
      409,
    );
  }
  return null;
}

export async function submitApplication(input: {
  slug: string;
  requestKey: string;
  revision: number;
  answers: ApplicationAnswers;
  file: File;
}): Promise<{
  registration: string;
  confirmationId: string | null;
  isReplay: boolean;
}> {
  const vacancy = await db.vacancy.findUnique({ where: { slug: input.slug } });
  if (!vacancy) throw new SubmissionError("This vacancy is unavailable.", 404);

  const replayReg = await checkReplayOrDuplicate(
    vacancy,
    input.requestKey,
    input.answers.email,
  );
  if (replayReg) {
    return { registration: replayReg, confirmationId: null, isReplay: true };
  }

  const current = vacancy.published ? vacancySchema.safeParse(vacancy.published) : null;
  if (vacancy.status !== "PUBLISHED" || !current?.success || vacancyExpired(current.data)) {
    throw new SubmissionError("This vacancy is no longer accepting applications.", 409);
  }

  const resume = await validateAndStoreResume(input.file);
  const year = new Date().getUTCFullYear();
  const registration = `DVT-${year}-${randomBytes(8).toString("hex").toUpperCase()}`;
  const saved = await createApplicationRecord({
    vacancyId: vacancy.id,
    revisionNumber: input.revision,
    requestKey: input.requestKey,
    registration,
    answers: input.answers,
    resumeId: resume.id,
  });
  return { registration: saved.registration, confirmationId: saved.confirmation?.id ?? null, isReplay: false };
}
