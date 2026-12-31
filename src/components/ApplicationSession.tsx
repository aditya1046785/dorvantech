"use client";

import { useSyncExternalStore } from "react";
import { useApplicationSession } from "@/hooks/useApplicationSession";
import {
  ApplicationQuestionStep,
  ApplicationReceipt,
  ApplicationResumeStep,
} from "./application/ApplicationSteps";
import { ApplicationReviewStep } from "./application/ApplicationReviewStep";
import { ApplicationProgressHeader } from "./application/ApplicationProgressHeader";

const subscribe = () => () => {};

export function ApplicationSession({
  slug,
  title,
  preview = true,
  revision = 0,
}: {
  slug: string;
  title: string;
  preview?: boolean;
  revision?: number;
}) {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  if (!hydrated) {
    return (
      <div className="rounded-[28px] border border-slate-900/8 bg-[#F8F9FB] p-8 sm:p-11">
        <p role="status" className="text-[14px] text-[#475569]">Preparing your application…</p>
      </div>
    );
  }
  return <Session slug={slug} title={title} preview={preview} revision={revision} />;
}

function Session({
  slug,
  title,
  preview,
  revision,
}: {
  slug: string;
  title: string;
  preview: boolean;
  revision: number;
}) {
  const {
    answers, setAnswers, step, submitting, registration, error, setError,
    resume, checking, editing, setEditing, consent, setConsent,
    storageFailed, restored, heading, fileInput, questions, steps, index,
    question, go, edit, continueQuestion, skip, chooseResume, clearDraft, issues,
  } = useApplicationSession({ slug, preview, revision });

  if (registration) {
    return (
      <ApplicationReceipt
        name={answers.name}
        email={answers.email}
        title={title}
        registration={registration}
      />
    );
  }

  const totalSteps = Math.max(steps.length - 1, 1);
  const headingText = step === "resume"
    ? "One last thing. Your résumé."
    : step === "review"
      ? "Everything look right?"
      : question?.title;

  return (
    <div className="space-y-6">
      <ApplicationProgressHeader
        slug={slug}
        title={title}
        preview={preview}
        isReview={step === "review"}
        index={index}
        totalSteps={totalSteps}
        restored={restored}
      />

      <form
        onSubmit={continueQuestion}
        noValidate
        className="rounded-[28px] border border-slate-900/9 bg-[#F8F9FB] p-6 sm:p-10 shadow-[0_24px_56px_-34px_rgba(15,23,42,0.16)]"
      >
        <fieldset disabled={submitting} className="border-0 p-0 m-0 min-w-0">
          <div key={step} className="space-y-5 animate-panel-enter">
            <h1
              ref={heading}
              tabIndex={-1}
              className="font-display text-[clamp(1.65rem,3.2vw,2.3rem)] font-bold tracking-[-0.028em] text-[#0B101A] leading-[1.14] outline-none"
            >
              {headingText}
            </h1>

            {question && (
              <ApplicationQuestionStep
                question={question}
                answers={answers}
                error={error}
                onChangeAnswers={setAnswers}
                onClearError={() => setError("")}
              />
            )}
            {step === "resume" && (
              <ApplicationResumeStep
                preview={preview}
                fileInput={fileInput}
                checking={checking}
                resume={resume}
                error={error}
                onChoose={(file) => void chooseResume(file)}
              />
            )}
            {step === "review" && (
              <ApplicationReviewStep
                questions={questions}
                answers={answers}
                resume={resume}
                issues={issues}
                consent={consent}
                preview={preview}
                submitting={submitting}
                onEdit={edit}
                onToggleConsent={setConsent}
              />
            )}
          </div>

          {error && (
            <p id="answer-error" className="mt-4 text-[13px] font-medium text-red-600" role="alert">
              {error}
            </p>
          )}

          {step !== "review" && (
            <div className="mt-8 pt-6 border-t border-slate-900/8 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={checking}
                className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#0B101A] text-white text-[14px] font-medium hover:bg-[#1E293B] transition-colors cursor-pointer disabled:opacity-50"
              >
                Continue
              </button>
              {question?.optional && (
                <button
                  type="button"
                  onClick={skip}
                  className="px-4 py-2.5 rounded-full border border-slate-900/12 bg-white text-[#334155] text-[13px] font-medium hover:border-slate-900/24 transition-colors cursor-pointer"
                >
                  {["github", "linkedin", "portfolio"].includes(question.key) ? "I don’t have one" : "Skip for now"}
                </button>
              )}
              {(index > 0 || editing) && (
                <button
                  type="button"
                  disabled={checking}
                  onClick={() => { go(editing ? "review" : steps[index - 1]); setEditing(false); }}
                  className="px-4 py-2.5 text-[13px] font-medium text-[#475569] hover:text-[#0B101A] transition-colors cursor-pointer"
                >
                  Back
                </button>
              )}
            </div>
          )}
        </fieldset>
      </form>

      <footer className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-[12px] text-[#64748B]">
        <p>
          {storageFailed
            ? "Browser storage is unavailable. Answers will be lost on refresh."
            : "Draft answers stay in this tab for up to 24 hours."}{" "}
          Résumés are never stored in the browser draft.
        </p>
        <button
          type="button"
          onClick={clearDraft}
          disabled={submitting}
          className="text-left sm:text-right font-medium text-[#475569] underline underline-offset-4 hover:text-[#0B101A] transition-colors shrink-0 cursor-pointer"
        >
          Clear answers
        </button>
      </footer>
    </div>
  );
}
