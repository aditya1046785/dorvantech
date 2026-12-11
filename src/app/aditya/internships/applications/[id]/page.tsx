import Link from "@/components/NavigationLink";
import { notFound } from "next/navigation";
import { ApplicantActivityList } from "@/components/admin/ApplicantActivityList";
import { ApplicantAnswersCard } from "@/components/admin/ApplicantAnswersCard";
import { ApplicantReviewSidebar } from "@/components/admin/ApplicantReviewSidebar";
import { applicantReviewEmailPreview } from "@/lib/applicant-review-email";
import { adminDate, statusLabel } from "@/lib/applicant-schema";
import {
  emptyAnswers,
  type ApplicationAnswers,
} from "@/lib/application-schema";
import { requireOwner } from "@/lib/auth";
import { vacancySchema } from "@/lib/vacancy-schema";
import { getApplicantDetail } from "@/logic/applications";

export const dynamic = "force-dynamic";

function parseStoredAnswers(rawInput: unknown): ApplicationAnswers {
  const raw =
    rawInput && typeof rawInput === "object" && !Array.isArray(rawInput)
      ? (rawInput as Record<string, unknown>)
      : {};
  const answers = { ...emptyAnswers };
  for (const key of Object.keys(answers) as (keyof ApplicationAnswers)[]) {
    if (typeof raw[key] === "string") answers[key] = raw[key] as string;
  }
  return answers;
}

export default async function ApplicantDetails({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ history?: string }>;
}) {
  await requireOwner();
  const { id } = await params;
  const requested = Number((await searchParams).history ?? 1);
  const detail = await getApplicantDetail(id, requested);
  if (!detail) notFound();

  const { application, activityCount, historyPage, activity } = detail;
  const answers = parseStoredAnswers(application.answers);
  const vacancy = vacancySchema.safeParse(application.revision.content);
  const reviewPreview = applicantReviewEmailPreview(application);

  return (
    <>
      <Link href="/aditya/internships/applications">All applicants</Link>
      <header className="adm-heading">
        <div>
          <p className="adm-eyebrow">{application.registration}</p>
          <h1>{application.name}</h1>
          <p>
            {vacancy.success ? vacancy.data.title : "Vacancy"} · Applied{" "}
            {adminDate(application.createdAt)}
          </p>
        </div>
        <p>{statusLabel(application.status)}</p>
      </header>
      <div className="applicant-detail-grid">
        <ApplicantAnswersCard
          id={id}
          name={application.name}
          email={application.email}
          answers={answers}
          resume={application.resume}
          revisionNumber={application.revision.revision}
          consentVersion={application.consentVersion}
          vacancy={vacancy.success ? vacancy.data : null}
        />
        <ApplicantReviewSidebar
          id={id}
          application={application}
          reviewPreview={reviewPreview}
        />
      </div>
      <ApplicantActivityList
        activity={activity}
        historyPage={historyPage}
        activityCount={activityCount}
        receivedAt={application.createdAt}
      />
    </>
  );
}
