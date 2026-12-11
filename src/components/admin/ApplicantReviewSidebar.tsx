import {
  ApplicantDeleteForm,
  ApplicantEmailForm,
  ApplicantNoteForm,
  ApplicantReviewEmailForm,
  ApplicantStatusForm,
} from "@/components/admin/ApplicantForms";
import { adminDate, emailLabel } from "@/lib/applicant-schema";
import { reviewEmailStateLabel } from "@/lib/recruitment-email-health";
import { deliveryLabel } from "@/lib/recruitment-lifecycle-schema";
import { reviewEmailRetryAllowed } from "@/lib/review-email-template";
import type { applicantReviewEmailPreview } from "@/lib/applicant-review-email";
import type { getApplicantDetail } from "@/logic/applications";

type Detail = NonNullable<Awaited<ReturnType<typeof getApplicantDetail>>>;
type Application = Detail["application"];
type ReviewPreview = ReturnType<typeof applicantReviewEmailPreview>;

export function ApplicantReviewSidebar({
  id,
  application,
  reviewPreview,
}: {
  id: string;
  application: Application;
  reviewPreview: ReviewPreview;
}) {
  const email = application.confirmation;
  const reviewEmail = application.reviewEmail;
  const reviewState = reviewEmail ? reviewEmailStateLabel(reviewEmail) : null;

  return (
    <aside>
      <section className="adm-glass">
        <h2>Review</h2>
        <p>
          Updating the status does not send an email. Send a review update
          separately below.
        </p>
        <ApplicantStatusForm
          key={`${id}-${application.version}`}
          id={id}
          status={application.status}
          version={application.version}
        />
      </section>
      <section className="adm-glass" id="review-email">
        <h2>Application under review email</h2>
        <p>
          Send a personal application update after you begin reviewing. Includes
          the application number and role.
        </p>
        {reviewEmail ? (
          <>
            <p>
              <strong>{reviewState}</strong>
            </p>
            <p>Delivery: {deliveryLabel(reviewEmail.deliveryStatus)}</p>
            {reviewEmail.deliveryUpdatedAt && (
              <p>Delivery update: {adminDate(reviewEmail.deliveryUpdatedAt)}</p>
            )}
            <p>
              First requested: {adminDate(reviewEmail.createdAt)} · Attempts:{" "}
              {reviewEmail.attempts}
            </p>
            {reviewEmail.sentAt && <p>Accepted: {adminDate(reviewEmail.sentAt)}</p>}
            {reviewEmail.providerId && (
              <p className="applicant-break">
                Provider message ID: {reviewEmail.providerId}
              </p>
            )}
            {reviewEmail.lastError && <p role="status">{reviewEmail.lastError}</p>}
            {reviewState === "Needs provider review" && (
              <p>
                Check this message in Resend before contacting the applicant.
                Further sends are blocked to prevent duplicates.
              </p>
            )}
            {reviewState === "Sending" && (
              <p>
                A send attempt is in progress. Refresh in a moment to check the
                result.
              </p>
            )}
            {reviewState === "Waiting for manual retry" && (
              <p>
                Manual retry is available after{" "}
                {adminDate(reviewEmail.nextAttempt)}. Refresh this page after
                that time. No email will be retried automatically.
              </p>
            )}
          </>
        ) : (
          <p>No review email has been requested.</p>
        )}
        {reviewEmail?.status !== "SENT" && reviewPreview.error && (
          <p role="status">{reviewPreview.error}</p>
        )}
        {reviewPreview.payload && (
          <details>
            <summary>
              {reviewEmail?.status === "SENT"
                ? "View sent email"
                : "Preview review email"}
            </summary>
            <dl className="applicant-email-meta">
              <dt>From</dt>
              <dd>{reviewPreview.payload.from}</dd>
              <dt>To</dt>
              <dd>{reviewPreview.payload.to}</dd>
              <dt>Reply to</dt>
              <dd>{reviewPreview.payload.reply_to}</dd>
              <dt>Subject</dt>
              <dd>{reviewPreview.payload.subject}</dd>
            </dl>
            <iframe
              className="applicant-email-preview"
              title="Application under review email preview"
              sandbox=""
              referrerPolicy="no-referrer"
              srcDoc={reviewPreview.payload.html}
            />
            <details>
              <summary>Plain-text version</summary>
              <pre className="applicant-email-text">
                {reviewPreview.payload.text}
              </pre>
            </details>
            {!reviewPreview.error &&
              reviewPreview.token &&
              (!reviewEmail || reviewEmailRetryAllowed(reviewEmail)) && (
                <ApplicantReviewEmailForm
                  id={id}
                  version={application.version}
                  previewToken={reviewPreview.token}
                  retry={!!reviewEmail}
                />
              )}
          </details>
        )}
        <p>
          Delivery updates come from verified Resend webhooks. Provider
          acceptance does not guarantee inbox delivery.
        </p>
      </section>
      <section className="adm-glass">
        <h2>Confirmation email</h2>
        <p>Queue: {emailLabel(email?.status)}</p>
        <p>Delivery: {deliveryLabel(email?.deliveryStatus)}</p>
        {email?.deliveryUpdatedAt && (
          <p>Delivery update: {adminDate(email.deliveryUpdatedAt)}</p>
        )}
        {email && (
          <>
            <p>Attempts: {email.attempts}</p>
            {email.sentAt && (
              <p>Accepted by provider: {adminDate(email.sentAt)}</p>
            )}
            {email.providerId && (
              <p className="applicant-break">
                Provider message ID: {email.providerId}
              </p>
            )}
            {email.status === "PENDING" && (
              <p>Next attempt: {adminDate(email.nextAttempt)}</p>
            )}
            {email.status !== "SENT" && <ApplicantEmailForm id={id} />}
          </>
        )}
        <p>
          Delivery updates come from verified Resend webhooks. If no update is
          reported, check the message in Resend.
        </p>
      </section>
      <section className="adm-glass">
        <h2>Add a note</h2>
        <ApplicantNoteForm id={id} />
      </section>
      <section className="adm-glass recruitment-danger">
        <h2>Delete application</h2>
        <ApplicantDeleteForm
          id={id}
          version={application.version}
          registration={application.registration}
        />
      </section>
    </aside>
  );
}
