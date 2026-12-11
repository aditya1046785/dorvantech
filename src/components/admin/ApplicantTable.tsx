import Link from "@/components/NavigationLink";
import { adminDate, emailLabel, statusLabel } from "@/lib/applicant-schema";
import { reviewEmailStateLabel } from "@/lib/recruitment-email-health";
import { deliveryLabel } from "@/lib/recruitment-lifecycle-schema";
import { vacancySchema } from "@/lib/vacancy-schema";
import type { listAdminApplications } from "@/logic/applications";

type ApplicantRow = Awaited<ReturnType<typeof listAdminApplications>>[number];

export function ApplicantTable({
  applicants,
  page,
  totalCount,
  pageSize,
  pageLink,
}: {
  applicants: ApplicantRow[];
  page: number;
  totalCount: number;
  pageSize: number;
  pageLink: (next: number) => string;
}) {
  if (!applicants.length) {
    return (
      <p>
        No applications match these filters. Only completed submissions appear
        here.
      </p>
    );
  }
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  return (
    <>
      <div className="applicant-table-wrap">
        <table className="applicant-table">
          <caption className="sr-only">
            Submitted applications matching your filters
          </caption>
          <thead>
            <tr>
              <th scope="col">Applicant</th>
              <th scope="col">Registration / vacancy</th>
              <th scope="col">Submitted</th>
              <th scope="col">Status</th>
              <th scope="col">Confirmation email</th>
              <th scope="col">Review email</th>
            </tr>
          </thead>
          <tbody>
            {applicants.map((a) => {
              const content = vacancySchema.safeParse(a.revision.content);
              return (
                <tr key={a.id}>
                  <td>
                    <Link href={`/aditya/internships/applications/${a.id}`}>
                      {a.name}
                    </Link>
                    <span>{a.email}</span>
                  </td>
                  <td>
                    {a.registration}
                    <span>
                      {content.success ? content.data.title : "Vacancy"}
                    </span>
                  </td>
                  <td>{adminDate(a.createdAt)}</td>
                  <td>{statusLabel(a.status)}</td>
                  <td>
                    {emailLabel(a.confirmation?.status)}
                    <span>{deliveryLabel(a.confirmation?.deliveryStatus)}</span>
                  </td>
                  <td>
                    {reviewEmailStateLabel(a.reviewEmail)}
                    {a.reviewEmail && (
                      <span>
                        {deliveryLabel(a.reviewEmail.deliveryStatus)}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <nav className="applicant-pagination" aria-label="Applicant pages">
        {page > 1 ? <Link href={pageLink(page - 1)}>Previous</Link> : <span />}
        <span>
          Page {page} of {totalPages} · {totalCount} applications
        </span>
        {page * pageSize < totalCount ? (
          <Link href={pageLink(page + 1)}>Next</Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  );
}
