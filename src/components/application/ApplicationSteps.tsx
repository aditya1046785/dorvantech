import Link from "@/components/NavigationLink";
import type { RefObject } from "react";
import type { ApplicationAnswers, Question } from "@/lib/application-schema";

export function ApplicationReceipt({
  name,
  email,
  title,
  registration,
}: {
  name: string;
  email: string;
  title: string;
  registration: string;
}) {
  return (
    <section className="application-question" role="status">
      <p className="eyebrow">APPLICATION RECEIVED</p>
      <h1>Thank you, {name}.</h1>
      <p>Your application for {title} has been received.</p>
      <p className="application-receipt">
        Registration number: <strong>{registration}</strong>
      </p>
      <button
        type="button"
        className="action action-secondary"
        onClick={() => {
          void navigator.clipboard?.writeText(registration).catch(() => {});
        }}
      >
        Copy registration number
      </button>
      <p className="application-help">
        Your confirmation email is queued for {email}. If you are selected for
        the next round, we will contact you using the details you provided.
      </p>
      <Link className="text-link" href="/careers">
        View other vacancies
      </Link>
    </section>
  );
}

export function ApplicationQuestionStep({
  question,
  answers,
  error,
  onChangeAnswers,
  onClearError,
}: {
  question: Question;
  answers: ApplicationAnswers;
  error: string;
  onChangeAnswers: (next: ApplicationAnswers) => void;
  onClearError: () => void;
}) {
  const describedBy =
    `${question.help ? "question-help " : ""}${error ? "answer-error" : ""}`.trim() || undefined;
  return (
    <>
      {question.help && <p id="question-help" className="application-help">{question.help}</p>}
      <label htmlFor="application-answer">
        {question.label}{question.optional ? " (optional)" : ""}
      </label>
      {question.type === "select" ? (
        <select
          id="application-answer"
          value={answers[question.key]}
          onChange={(e) => {
            onChangeAnswers({ ...answers, educationStatus: e.target.value, institution: "", graduationYear: "" });
            onClearError();
          }}
          aria-invalid={Boolean(error)}
          required={!question.optional}
          aria-describedby={error ? "answer-error" : undefined}
        >
          <option value="">Choose your current status</option>
          <option value="student">Currently studying</option>
          <option value="graduate">Graduated</option>
          <option value="other">Other / self-taught / working</option>
        </select>
      ) : question.multiline ? (
        <textarea
          id="application-answer"
          value={answers[question.key]}
          onChange={(e) => { onChangeAnswers({ ...answers, [question.key]: e.target.value }); onClearError(); }}
          rows={5}
          maxLength={question.maxLength}
          aria-invalid={Boolean(error)}
          required={!question.optional}
          aria-describedby={describedBy}
        />
      ) : (
        <input
          id="application-answer"
          value={answers[question.key]}
          onChange={(e) => { onChangeAnswers({ ...answers, [question.key]: e.target.value }); onClearError(); }}
          type={["year", "hours"].includes(question.type ?? "") ? "text" : (question.type ?? "text")}
          inputMode={["year", "hours"].includes(question.type ?? "") ? "numeric" : undefined}
          autoComplete={question.autocomplete ?? "off"}
          maxLength={question.maxLength}
          aria-invalid={Boolean(error)}
          required={!question.optional}
          aria-describedby={describedBy}
        />
      )}
    </>
  );
}

export function ApplicationResumeStep({
  preview,
  fileInput,
  checking,
  resume,
  error,
  onChoose,
}: {
  preview: boolean;
  fileInput: RefObject<HTMLInputElement | null>;
  checking: boolean;
  resume: File | null;
  error: string;
  onChoose: (file?: File) => void;
}) {
  return (
    <>
      <p id="resume-help" className="application-help">
        Choose a PDF, up to 5 MB.{" "}
        {preview ? "In this preview the file stays on your device." : "Your résumé will be scanned and stored privately when you submit."}{" "}
        After a refresh you’ll need to select it again.
      </p>
      <label htmlFor="application-resume">Your résumé (PDF)</label>
      <input
        ref={fileInput}
        id="application-resume"
        required
        type="file"
        accept=".pdf,application/pdf"
        onChange={(e) => onChoose(e.target.files?.[0])}
        aria-describedby={`resume-help${error ? " answer-error" : ""}`}
        aria-invalid={Boolean(error)}
      />
      {checking && <p role="status">Checking your file…</p>}
      {resume && <p role="status">Selected: {resume.name} · {(resume.size / 1024).toFixed(0)} KB</p>}
    </>
  );
}
