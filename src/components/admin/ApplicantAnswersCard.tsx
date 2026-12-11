import { adminDate, profileLink } from "@/lib/applicant-schema";
import {
  applicationQuestions,
  type ApplicationAnswers,
} from "@/lib/application-schema";
import { deadlineLabel, workMode } from "@/lib/vacancy-public";
import type { VacancyContent } from "@/lib/vacancy-schema";

const EDUCATION_LABELS: Record<string, string> = {
  student: "Currently studying",
  graduate: "Graduated",
  other: "Other / self-taught / working",
};

const PROFILE_LABELS = {
  github: "GitHub",
  linkedin: "LinkedIn",
  portfolio: "Portfolio",
} as const;

export function ApplicantAnswersCard({
  id,
  name,
  email,
  answers,
  resume,
  revisionNumber,
  consentVersion,
  vacancy,
}: {
  id: string;
  name: string;
  email: string;
  answers: ApplicationAnswers;
  resume: { filename: string; size: number; scannedAt: Date };
  revisionNumber: number;
  consentVersion: string;
  vacancy: VacancyContent | null;
}) {
  return (
    <div>
      <section className="adm-glass">
        <h2>Application details</h2>
        <dl className="applicant-details">
          {applicationQuestions(answers)
            .filter((q) => !["github", "linkedin", "portfolio"].includes(q.key))
            .map((q) => {
              const value =
                q.key === "email"
                  ? email
                  : q.key === "name"
                    ? name
                    : q.key === "educationStatus"
                      ? (EDUCATION_LABELS[answers[q.key]] ??
                        (answers[q.key] || "Not provided"))
                      : answers[q.key] || "Not provided";
              return (
                <div key={q.key}>
                  <dt>{q.label}</dt>
                  <dd>{value}</dd>
                </div>
              );
            })}
          {(["github", "linkedin", "portfolio"] as const).map((key) => {
            const link = profileLink(answers[key], key);
            return (
              <div key={key}>
                <dt>{PROFILE_LABELS[key]}</dt>
                <dd>
                  {link ? (
                    <a href={link} target="_blank" rel="noopener noreferrer">
                      {link}
                    </a>
                  ) : answers[key] ? (
                    <span>{answers[key]} (link unavailable)</span>
                  ) : (
                    "Not provided"
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
      </section>
      <section className="adm-glass">
        <h2>Résumé</h2>
        <p>
          {resume.filename} · {(resume.size / 1024).toFixed(0)} KB
        </p>
        <p>Security scan completed {adminDate(resume.scannedAt)}.</p>
        <div className="vacancy-actions">
          <a
            className="adm-primary"
            href={`/aditya/internships/applications/${id}/resume?download=1`}
          >
            Download PDF
          </a>
          <a
            href={`/aditya/internships/applications/${id}/resume`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open PDF in a new tab
          </a>
        </div>
        <iframe
          className="applicant-resume"
          src={`/aditya/internships/applications/${id}/resume`}
          title={`Résumé for ${name}`}
          loading="lazy"
        />
        <p>
          If your browser cannot display the PDF, use the download link. Your
          admin session must remain active.
        </p>
      </section>
      <section className="adm-glass">
        <h2>Role at time of application</h2>
        <p>
          Published revision {revisionNumber}. This is the description attached
          to this application.
        </p>
        {vacancy && (
          <details>
            <summary>View original vacancy description</summary>
            <h3>{vacancy.title}</h3>
            {[
              ["Summary", vacancy.summary],
              ["Work mode", workMode(vacancy.mode)],
              ["Location", vacancy.location],
              ["Start", vacancy.startDate],
              ["Openings", String(vacancy.openings)],
              ["Deadline", deadlineLabel(vacancy.deadline) + " (IST)"],
              ["Overview", vacancy.overview],
              ["Responsibilities", vacancy.responsibilities],
              ["Minimum qualification", vacancy.qualifications],
              ["Required skills", vacancy.requiredSkills],
              ["Preferred skills", vacancy.preferredSkills],
              ["Eligibility", vacancy.eligibility],
              ["Benefits", vacancy.benefits],
              ["Selection process", vacancy.selectionProcess],
              ["Commitment", `${vacancy.duration} · ${vacancy.hours}`],
              [
                "Compensation",
                vacancy.compensation === "UNPAID" ? "Unpaid" : vacancy.stipend,
              ],
            ]
              .filter(([, text]) => text)
              .map(([title, text]) => (
                <section className="applicant-original-section" key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </section>
              ))}
          </details>
        )}
        <p>Recruitment acknowledgment: {consentVersion}</p>
      </section>
    </div>
  );
}
