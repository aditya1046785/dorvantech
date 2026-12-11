import Form from "next/form";
import Link from "@/components/NavigationLink";
import { ApplicantTable } from "@/components/admin/ApplicantTable";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { adminApplicantSummary, adminVacancyOptions } from "@/lib/admin-data";
import {
  applicantFilters,
  applicationStatuses,
  statusLabel,
  type ApplicantQuery,
} from "@/lib/applicant-schema";
import { requireOwner } from "@/lib/auth";
import { vacancySchema } from "@/lib/vacancy-schema";
import { listAdminApplications } from "@/logic/applications";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 25;

export default async function Applicants({
  searchParams,
}: {
  searchParams: Promise<ApplicantQuery>;
}) {
  await requireOwner();
  const filters = applicantFilters(await searchParams);
  const { q, vacancy, status, from, to, where, error } = filters;
  const [vacancies, counts] = await Promise.all([
    adminVacancyOptions(),
    error ? [0, 0, 0, 0] : adminApplicantSummary(where),
  ]);
  const page = Math.min(
    filters.page,
    Math.max(1, Math.ceil(counts[0] / PAGE_SIZE)),
  );
  const applicants = error
    ? []
    : await listAdminApplications(where, page, PAGE_SIZE);

  function pageLink(next: number) {
    const query = new URLSearchParams({
      q,
      vacancy,
      status,
      from,
      to,
      page: String(next),
    });
    return `/aditya/internships/applications?${query}`;
  }

  return (
    <>
      <header className="adm-heading">
        <div>
          <p className="adm-eyebrow">INTERNSHIPS / APPLICATIONS</p>
          <h1>Meet your applicants.</h1>
          <p>Review submitted applications and manage the next steps.</p>
        </div>
        <Link href="/aditya/internships">Manage vacancies</Link>
      </header>
      <section className="adm-glass">
        <h2>Find applications</h2>
        <Form
          action="/aditya/internships/applications"
          className="applicant-filters"
        >
          <label>
            Search
            <input
              name="q"
              defaultValue={q}
              maxLength={200}
              placeholder="Name, email or registration number"
            />
          </label>
          <label>
            Vacancy
            <select name="vacancy" defaultValue={vacancy}>
              <option value="">All vacancies</option>
              {vacancies.map((v) => {
                const content = vacancySchema.safeParse(v.draft);
                return (
                  <option value={v.id} key={v.id}>
                    {content.success ? content.data.title : v.slug}
                  </option>
                );
              })}
            </select>
          </label>
          <label>
            Review status
            <select name="status" defaultValue={status}>
              <option value="">All statuses</option>
              {applicationStatuses.map((s) => (
                <option key={s} value={s}>
                  {statusLabel(s)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Submitted from (IST)
            <input type="date" name="from" defaultValue={from} />
          </label>
          <label>
            Submitted through (IST)
            <input type="date" name="to" defaultValue={to} />
          </label>
          <div className="vacancy-actions">
            <SubmitButton className="adm-primary">Apply filters</SubmitButton>
            <Link href="/aditya/internships/applications">Clear filters</Link>
          </div>
        </Form>
        {error && <p role="alert">{error}</p>}
      </section>
      {!error && (
        <>
          <p>
            Counts below match the current search, vacancy, status and date
            filters.
          </p>
          <div className="adm-stats applicant-stats">
            {[
              ["Submitted applications", counts[0]],
              ["New", counts[1]],
              ["Shortlisted", counts[2]],
              ["Applicants needing email review", counts[3]],
            ].map(([label, count]) => (
              <div className="adm-glass" key={label}>
                <span>{label}</span>
                <strong>{count}</strong>
              </div>
            ))}
          </div>
          <section className="adm-glass">
            <h2>Applicants</h2>
            <ApplicantTable
              applicants={applicants}
              page={page}
              totalCount={counts[0]}
              pageSize={PAGE_SIZE}
              pageLink={pageLink}
            />
          </section>
        </>
      )}
    </>
  );
}
