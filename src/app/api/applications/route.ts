import { after } from "next/server";
import { Prisma } from "@prisma/client";
import { isDatabaseUnavailable } from "@/lib/database-errors";
import { applicationsEnabled } from "@/lib/recruitment-config";
import { processConfirmation } from "@/lib/recruitment-jobs";
import { submissionSchema } from "@/lib/application-submission";
import { MAX_RESUME_BYTES } from "@/lib/application-schema";
import { SubmissionError, submitApplication } from "@/logic/applications";
import { revalidateRecruitmentAdmin } from "@/logic/cache";
import { isAllowedOrigin, PayloadError, readBoundedForm } from "@/logic/http";
import { consumeRateLimit } from "@/logic/throttle";

export const runtime = "nodejs";
export const maxDuration = 90;
const BODY_LIMIT = MAX_RESUME_BYTES + 128 * 1024;

function reply(body: object, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

function handleSubmissionError(
  error: unknown,
  stage: string,
  startedAt: number,
) {
  if (error instanceof SubmissionError) {
    return reply({ error: error.message }, error.status);
  }
  if (error instanceof PayloadError) {
    const msg =
      error.status === 413
        ? "The application upload is too large."
        : error.message === "Missing payload."
          ? "Missing application."
          : error.message;
    return reply({ error: msg }, error.status);
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    return reply(
      {
        error:
          "This application was already submitted. Retry once to recover your receipt, or check your confirmation email.",
      },
      409,
    );
  }
  console.error("Application submission failed", {
    stage,
    elapsedMs: Date.now() - startedAt,
    code:
      error instanceof Prisma.PrismaClientKnownRequestError
        ? error.code
        : undefined,
    type: error instanceof Error ? error.name : "UnknownError",
  });
  const msg = isDatabaseUnavailable(error)
    ? "The application database is temporarily busy. Your answers are still here. Please try again shortly."
    : "We couldn’t complete your application. Your answers are still here. Please try again.";
  return reply({ error: msg }, 503);
}

async function parseSubmissionForm(request: Request) {
  const form = await readBoundedForm(request, BODY_LIMIT);
  let raw: unknown;
  try {
    raw = JSON.parse(String(form.get("application")));
  } catch {
    throw new SubmissionError("Invalid application details.");
  }
  const parsed = submissionSchema.safeParse(raw);
  if (!parsed.success) {
    throw new SubmissionError(parsed.error.issues[0].message);
  }
  const file = form.get("resume");
  if (!(file instanceof File)) {
    throw new SubmissionError("Please upload your PDF résumé.");
  }
  return { ...parsed.data, file };
}

export async function POST(request: Request) {
  if (!applicationsEnabled()) {
    return reply({ error: "Applications are not open yet." }, 503);
  }
  if (!isAllowedOrigin(request.headers.get("origin"))) {
    return reply({ error: "Request origin is not allowed." }, 403);
  }
  let stage = "rate-limit";
  const startedAt = Date.now();
  try {
    if (!(await consumeRateLimit("application:global", 1000))) {
      throw new SubmissionError("Too many attempts. Please try again later.", 429);
    }
    const ip = (request.headers.get("x-forwarded-for") ?? "unknown")
      .split(",")[0]
      .trim();
    if (!(await consumeRateLimit(`application:ip:${ip}`, 15))) {
      throw new SubmissionError("Too many attempts. Please try again later.", 429);
    }

    const input = await parseSubmissionForm(request);
    stage = "application-save";
    const result = await submitApplication(input);
    if (result.isReplay) {
      return reply({ registration: result.registration });
    }

    stage = "confirmation-schedule";
    revalidateRecruitmentAdmin([], "route");
    if (result.confirmationId) {
      const confirmationId = result.confirmationId;
      after(async () => {
        await processConfirmation(confirmationId);
        revalidateRecruitmentAdmin([], "route");
      });
    }
    return reply({ registration: result.registration }, 201);
  } catch (error) {
    return handleSubmissionError(error, stage, startedAt);
  }
}
