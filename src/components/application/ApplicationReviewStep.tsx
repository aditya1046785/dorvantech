import Link from "@/components/NavigationLink";
import { ArrowUpRight } from "lucide-react";
import type { ApplicationAnswers, Question } from "@/lib/application-schema";

const EDUCATION_LABELS: Record<string, string> = {
  student: "Currently studying",
  graduate: "Graduated",
  other: "Other / self-taught / working",
};

export function ApplicationReviewStep({
  questions,
  answers,
  resume,
  issues,
  consent,
  preview,
  submitting,
  onEdit,
  onToggleConsent,
}: {
  questions: Question[];
  answers: ApplicationAnswers;
  resume: File | null;
  issues: { key: string; error: string }[];
  consent: boolean;
  preview: boolean;
  submitting: boolean;
  onEdit: (key: string) => void;
  onToggleConsent: (checked: boolean) => void;
}) {
  return (
    <div className="space-y-6">
      <p className="text-[14px] leading-[1.6] text-[#475569]">
        Review each answer. You can edit anything before submitting.
      </p>

      <dl className="divide-y divide-slate-900/8 border-y border-slate-900/8">
        {questions.map((q) => (
          <div key={q.key} className="py-4 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <dt className="font-mono text-[11px] uppercase tracking-[0.04em] text-[#64748B]">
                {q.label}
              </dt>
              <dd className="mt-1 text-[14px] text-[#0B101A] break-words whitespace-pre-line">
                {answers[q.key]
                  ? q.key === "educationStatus"
                    ? (EDUCATION_LABELS[answers[q.key]] ?? answers[q.key])
                    : answers[q.key]
                  : "Not provided"}
              </dd>
            </div>
            <button
              type="button"
              onClick={() => onEdit(q.key)}
              aria-label={`Edit ${q.label}`}
              className="px-3 py-1 rounded-full border border-slate-900/12 bg-white text-[12px] font-medium text-[#334155] hover:border-slate-900/24 hover:text-[#0B101A] transition-colors shrink-0 cursor-pointer"
            >
              Edit
            </button>
          </div>
        ))}
        <div className="py-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <dt className="font-mono text-[11px] uppercase tracking-[0.04em] text-[#64748B]">
              Résumé
            </dt>
            <dd className="mt-1 text-[14px] text-[#0B101A] break-words">
              {resume?.name ?? "Please select your résumé again"}
            </dd>
          </div>
          <button
            type="button"
            onClick={() => onEdit("resume")}
            className="px-3 py-1 rounded-full border border-slate-900/12 bg-white text-[12px] font-medium text-[#334155] hover:border-slate-900/24 hover:text-[#0B101A] transition-colors shrink-0 cursor-pointer"
          >
            Choose résumé
          </button>
        </div>
      </dl>

      {issues.length > 0 && (
        <p role="alert" className="rounded-[14px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          Some answers need attention.{" "}
          <button
            type="button"
            onClick={() => onEdit(issues[0].key)}
            className="font-semibold underline underline-offset-2 cursor-pointer"
          >
            Review the first missing or invalid answer
          </button>
        </p>
      )}

      <label className="flex items-start gap-3 text-[13px] leading-[1.58] text-[#334155] cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => onToggleConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#2563EB] accent-[#2563EB]"
        />
        <span>
          I confirm that these details are accurate. I understand that my application information will be used for recruitment.{" "}
          <Link
            href="/privacy-policy"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-[#2563EB] underline underline-offset-2"
          >
            Read the privacy policy
          </Link>
          .
        </span>
      </label>

      {preview && (
        <p className="rounded-[14px] bg-[#070A11] text-blue-100 px-4 py-3 text-[13px] leading-[1.55]">
          Preview complete. Submission will be available after private résumé storage and application saving are connected. No registration number has been issued.
        </p>
      )}

      <button
        type="submit"
        disabled={preview || submitting || !consent || !resume || issues.length > 0}
        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#2563EB] text-white text-[14px] font-semibold hover:bg-[#1D4ED8] transition-colors shadow-[0_12px_28px_-10px_rgba(37,99,235,0.6)] cursor-pointer disabled:opacity-50"
      >
        <span>{submitting ? "Submitting application…" : "Submit application"}</span>
        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
