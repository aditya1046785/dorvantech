import Link from "@/components/NavigationLink";
import type { RefObject } from "react";
import { CheckCircle2, Copy, FileText } from "lucide-react";
import type { ApplicationAnswers, Question } from "@/lib/application-schema";

const INPUT_BASE =
  "w-full rounded-[12px] bg-white px-4 py-3 text-[14px] text-[#0B101A] placeholder:text-slate-400 border transition-colors";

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
    <section
      role="status"
      className="rounded-[28px] border border-slate-900/9 bg-[#F8F9FB] p-8 sm:p-11 shadow-[0_24px_56px_-34px_rgba(15,23,42,0.16)] animate-panel-enter"
    >
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mb-5">
        <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
      </div>
      <p className="text-[13px] font-medium text-emerald-700 mb-2">Application received</p>
      <h1 className="font-display text-[clamp(1.9rem,3.4vw,2.6rem)] font-bold tracking-[-0.028em] text-[#0B101A]">
        Thank you, {name}.
      </h1>
      <p className="mt-3 text-[15px] leading-[1.64] text-[#475569]">
        Your application for <strong className="font-medium text-[#0B101A]">{title}</strong> has been received.
      </p>

      <div className="mt-6 rounded-[18px] bg-white border border-slate-900/10 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-[#64748B]">
            Registration number
          </p>
          <p className="mt-1 font-mono text-[18px] font-medium text-[#0B101A] tabular-nums">
            {registration}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void navigator.clipboard?.writeText(registration).catch(() => {})}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-900/12 bg-white text-[#0B101A] text-[13px] font-medium hover:border-slate-900/24 transition-colors cursor-pointer"
        >
          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Copy</span>
        </button>
      </div>

      <p className="mt-6 text-[14px] leading-[1.62] text-[#475569]">
        Your confirmation email is queued for <strong className="font-medium text-[#0B101A]">{email}</strong>. If you are selected for the next round, we will contact you using the details you provided.
      </p>

      <Link
        href="/careers"
        className="mt-7 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B101A] text-white text-[13px] font-medium hover:bg-[#1E293B] transition-colors no-underline"
      >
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
  const borderClass = error
    ? "border-red-500 focus:border-red-600"
    : "border-slate-900/12 focus:border-[#2563EB]";

  return (
    <div className="space-y-4">
      {question.help && (
        <p id="question-help" className="text-[14px] leading-[1.6] text-[#475569]">
          {question.help}
        </p>
      )}
      <div>
        <label htmlFor="application-answer" className="block text-[13px] font-medium text-[#0B101A] mb-1.5">
          {question.label}
          {question.optional && <span className="text-[#64748B] font-normal"> (optional)</span>}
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
            className={`${INPUT_BASE} ${borderClass} cursor-pointer`}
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
            className={`${INPUT_BASE} ${borderClass} resize-y`}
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
            className={`${INPUT_BASE} ${borderClass}`}
          />
        )}
      </div>
    </div>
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
    <div className="space-y-4">
      <p id="resume-help" className="text-[14px] leading-[1.6] text-[#475569]">
        Choose a PDF, up to 5 MB.{" "}
        {preview
          ? "In this preview the file stays on your device."
          : "Your résumé will be scanned and stored privately when you submit."}{" "}
        After a refresh you&rsquo;ll need to select it again.
      </p>
      <div className="rounded-[18px] border border-dashed border-slate-900/20 bg-white p-6 space-y-3">
        <div className="flex items-center gap-2.5 text-[13px] font-medium text-[#0B101A]">
          <FileText className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
          <label htmlFor="application-resume">Your résumé (PDF)</label>
        </div>
        <input
          ref={fileInput}
          id="application-resume"
          required
          type="file"
          accept=".pdf,application/pdf"
          onChange={(e) => onChoose(e.target.files?.[0])}
          aria-describedby={`resume-help${error ? " answer-error" : ""}`}
          aria-invalid={Boolean(error)}
          className="block w-full text-[13px] text-[#334155] file:mr-4 file:rounded-full file:border-0 file:bg-[#0B101A] file:px-4 file:py-2 file:text-[12px] file:font-medium file:text-white hover:file:bg-[#1E293B] cursor-pointer"
        />
        {checking && <p role="status" className="text-[13px] text-[#475569]">Checking your file…</p>}
        {resume && (
          <p role="status" className="text-[13px] font-medium text-emerald-700">
            Selected: {resume.name} · {(resume.size / 1024).toFixed(0)} KB
          </p>
        )}
      </div>
    </div>
  );
}
