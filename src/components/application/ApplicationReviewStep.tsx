import Link from "@/components/NavigationLink";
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
    <>
      <p className="application-help">Review each answer. You can edit anything before submitting.</p>
      <dl className="application-review">
        {questions.map((q) => (
          <div key={q.key}>
            <dt>{q.label}</dt>
            <dd>
              {answers[q.key]
                ? q.key === "educationStatus"
                  ? (EDUCATION_LABELS[answers[q.key]] ?? answers[q.key])
                  : answers[q.key]
                : "Not provided"}
            </dd>
            <button type="button" onClick={() => onEdit(q.key)} aria-label={`Edit ${q.label}`}>Edit</button>
          </div>
        ))}
        <div>
          <dt>Résumé</dt>
          <dd>{resume?.name ?? "Please select your résumé again"}</dd>
          <button type="button" onClick={() => onEdit("resume")}>Choose résumé</button>
        </div>
      </dl>
      {issues.length > 0 && (
        <p role="alert">
          Some answers need attention.{" "}
          <button type="button" onClick={() => onEdit(issues[0].key)}>Review the first missing or invalid answer</button>
        </p>
      )}
      <label className="application-consent">
        <input type="checkbox" checked={consent} onChange={(e) => onToggleConsent(e.target.checked)} />
        <span>
          I confirm that these details are accurate. I understand that my application information will be used for recruitment.{" "}
          <Link href="/privacy-policy" target="_blank" rel="noreferrer">Read the privacy policy</Link>.
        </span>
      </label>
      {preview && (
        <p className="application-preview-notice">
          Preview complete. Submission will be available after private résumé storage and application saving are connected. No registration number has been issued.
        </p>
      )}
      <button className="action action-primary" type="submit" disabled={preview || submitting || !consent || !resume || issues.length > 0}>
        {submitting ? "Submitting application…" : "Submit application"}
      </button>
    </>
  );
}
