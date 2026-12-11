"use client";
import Link from "@/components/NavigationLink";
import { useSyncExternalStore } from "react";
import { useApplicationSession } from "@/hooks/useApplicationSession";
import {
  ApplicationQuestionStep,
  ApplicationReceipt,
  ApplicationResumeStep,
} from "./application/ApplicationSteps";
import { ApplicationReviewStep } from "./application/ApplicationReviewStep";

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
  return hydrated ? (
    <Session slug={slug} title={title} preview={preview} revision={revision} />
  ) : (
    <p role="status">Preparing your application…</p>
  );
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

  return (
    <div className="application-session">
      {preview && (
        <div className="application-preview-notice" role="note">
          <strong>Admin preview</strong> — answers stay in this browser tab. No application, résumé upload or email will be submitted.
        </div>
      )}
      <header className="application-top">
        <div>
          <p className="eyebrow">{preview ? "APPLICATION PREVIEW" : "YOUR APPLICATION"}</p>
          <p>{title}</p>
        </div>
        <Link href={`/careers/${slug}`}>Role details</Link>
      </header>
      <div className="application-progress">
        <span>
          {step === "review" ? "Review your answers" : `Question ${index + 1} of ${steps.length - 1}`}
        </span>
        <progress value={step === "review" ? steps.length - 1 : index} max={steps.length - 1} aria-label="Application progress" />
      </div>
      {restored && (
        <p className="application-help">
          Your draft was restored from this tab. Please reselect your résumé before completing the review.
        </p>
      )}
      <form onSubmit={continueQuestion} noValidate>
        <fieldset disabled={submitting} className="application-fieldset">
          <div className="application-question" key={step}>
            <h1 ref={heading} tabIndex={-1}>
              {step === "resume" ? "One last thing. Your résumé." : step === "review" ? "Everything look right?" : question?.title}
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
          {error && <p id="answer-error" className="application-error" role="alert">{error}</p>}
          {step !== "review" && (
            <div className="application-controls">
              <button className="action action-primary" type="submit" disabled={checking}>Continue</button>
              {question?.optional && (
                <button type="button" className="application-skip" onClick={skip}>
                  {["github", "linkedin", "portfolio"].includes(question.key) ? "I don’t have one" : "Skip for now"}
                </button>
              )}
              {(index > 0 || editing) && (
                <button
                  type="button"
                  className="application-back"
                  disabled={checking}
                  onClick={() => { go(editing ? "review" : steps[index - 1]); setEditing(false); }}
                >
                  Back
                </button>
              )}
            </div>
          )}
        </fieldset>
      </form>
      <footer className="application-footer">
        <p>
          {storageFailed ? "Browser storage is unavailable. Answers will be lost on refresh." : "Draft answers stay in this tab for up to 24 hours."}{" "}
          Résumés are never stored in the browser draft.
        </p>
        <button type="button" onClick={clearDraft} disabled={submitting}>Clear answers and start again</button>
        {storageFailed && <p role="status">Browser storage is unavailable. Close this tab to clear its session.</p>}
      </footer>
    </div>
  );
}
