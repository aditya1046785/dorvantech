import type { VacancyContent } from "@/lib/vacancy-schema";

export const VACANCY_FIELDS: {
  key: keyof VacancyContent;
  label: string;
  multiline?: boolean;
  hint?: string;
}[] = [
  { key: "title", label: "Position title" },
  { key: "department", label: "Department" },
  { key: "summary", label: "Short summary", multiline: true },
  { key: "location", label: "Location", hint: "Required for hybrid and on-site positions." },
  { key: "openings", label: "Number of openings" },
  { key: "duration", label: "Duration", hint: "For example, 3 months." },
  { key: "hours", label: "Expected commitment", hint: "For example, 20 hours per week." },
  { key: "startDate", label: "Start date", hint: "A date or Flexible start." },
  { key: "stipend", label: "Stipend / salary", hint: "Include currency, amount or range, and payment frequency." },
  { key: "overview", label: "Program overview", multiline: true },
  { key: "responsibilities", label: "Responsibilities", multiline: true },
  { key: "qualifications", label: "Minimum qualification", multiline: true },
  { key: "requiredSkills", label: "Required skills", multiline: true },
  { key: "preferredSkills", label: "Preferred skills (optional)", multiline: true },
  { key: "eligibility", label: "Eligible courses, years and other requirements", multiline: true },
  { key: "benefits", label: "Learning outcomes and benefits (optional)", multiline: true },
  { key: "selectionProcess", label: "Selection process", multiline: true },
  { key: "deadline", label: "Application deadline", hint: "Applications close at the end of this day in India Standard Time." },
  { key: "position", label: "Display order", hint: "Lower numbers appear first." },
];

export function VacancySelectFields({
  content,
  onChange,
}: {
  content: Record<string, string>;
  onChange: (key: string, value: string) => void;
}) {
  return (
    <>
      <label>
        Opportunity type
        <select name="type" value={content.type} onChange={(e) => onChange("type", e.target.value)}>
          <option value="INTERNSHIP">Internship</option>
          <option value="JOB">Job</option>
        </select>
      </label>
      <label>
        Work mode
        <select name="mode" value={content.mode} onChange={(e) => onChange("mode", e.target.value)}>
          <option value="REMOTE">Remote</option>
          <option value="HYBRID">Hybrid</option>
          <option value="ON_SITE">On-site</option>
        </select>
      </label>
      <label>
        Compensation
        <select name="compensation" value={content.compensation} onChange={(e) => onChange("compensation", e.target.value)}>
          <option value="PAID">Paid</option>
          <option value="UNPAID">Unpaid</option>
        </select>
      </label>
    </>
  );
}

export function VacancyTextFields({
  content,
  onChange,
}: {
  content: Record<string, string>;
  onChange: (key: string, value: string) => void;
}) {
  return (
    <>
      {VACANCY_FIELDS.map(({ key, label, multiline, hint }) => (
        <label key={key}>
          {label}
          {multiline ? (
            <textarea name={key} rows={5} value={content[key]} onChange={(e) => onChange(key, e.target.value)} maxLength={key === "summary" ? 400 : 10000} />
          ) : (
            <input
              name={key}
              value={content[key]}
              onChange={(e) => onChange(key, e.target.value)}
              required={key === "title"}
              type={key === "deadline" ? "date" : ["openings", "position"].includes(key) ? "number" : "text"}
              min={key === "openings" ? 1 : 0}
              max={10000}
            />
          )}
          {hint && <small>{hint}</small>}
        </label>
      ))}
    </>
  );
}
