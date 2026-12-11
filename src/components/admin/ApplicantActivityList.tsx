import type { ApplicationActivity } from "@prisma/client";
import Link from "@/components/NavigationLink";
import { adminDate, statusLabel } from "@/lib/applicant-schema";

const EMAIL_ACTIVITY_LABELS: Record<string, string> = {
  REVIEW_EMAIL_REQUESTED: "Review email requested",
  REVIEW_EMAIL_ACCEPTED: "Review email accepted",
  REVIEW_EMAIL_FAILED: "Review email attempt unsuccessful",
};

function activityHeading(item: ApplicationActivity): string {
  if (item.kind === "STATUS") {
    return `${statusLabel(item.fromStatus ?? "")} to ${statusLabel(item.toStatus ?? "")}`;
  }
  if (item.kind === "NOTE") return "Internal note";
  return EMAIL_ACTIVITY_LABELS[item.kind] ?? "Email retry";
}

export function ApplicantActivityList({
  activity,
  historyPage,
  activityCount,
  receivedAt,
}: {
  activity: ApplicationActivity[];
  historyPage: number;
  activityCount: number;
  receivedAt: Date;
}) {
  const totalPages = Math.max(1, Math.ceil(activityCount / 20));
  return (
    <section id="activity" className="adm-glass">
      <h2>Internal notes & activity</h2>
      <ol className="applicant-activity">
        {activity.map((item) => (
          <li key={item.id}>
            <p>
              <strong>{activityHeading(item)}</strong>
            </p>
            {item.body && <p>{item.body}</p>}
            <small>{adminDate(item.createdAt)} · Owner</small>
          </li>
        ))}
      </ol>
      {!activity.length && <p>No review activity yet.</p>}
      <nav className="applicant-pagination" aria-label="Activity pages">
        {historyPage > 1 ? (
          <Link href={`?history=${historyPage - 1}#activity`}>
            Newer activity
          </Link>
        ) : (
          <span />
        )}
        <span>
          Page {historyPage} of {totalPages}
        </span>
        {historyPage * 20 < activityCount ? (
          <Link href={`?history=${historyPage + 1}#activity`}>
            Older activity
          </Link>
        ) : (
          <span />
        )}
      </nav>
      <p>Application received {adminDate(receivedAt)}.</p>
    </section>
  );
}
