import { test } from "node:test";
import assert from "node:assert/strict";
import {
  retryDelay,
  retryableEmailResponse,
} from "../src/lib/email-send-policy";
import {
  applicantEmailProblemWhere,
  reviewEmailStateLabel,
} from "../src/lib/recruitment-email-health";

test("retry policy respects provider cooldowns and separates permanent and temporary errors", () => {
  assert.equal(retryDelay(1, null), 60000);
  assert.equal(retryDelay(2, null), 120000);
  assert.equal(retryDelay(1, "300"), 300000);
  const now = Date.parse("2026-12-10T00:00:00Z");
  assert.equal(retryDelay(1, "Thu, 10 Dec 2026 00:05:00 GMT", now), 300000);
  assert.equal(retryDelay(1, "invalid", now), 60000);
  assert.equal(retryDelay(1, "999999999999"), 20 * 3600000);
  for (const status of [400, 401, 403, 404, 409, 422])
    assert.equal(retryableEmailResponse(status), false);
  for (const status of [408, 429, 500, 503])
    assert.equal(retryableEmailResponse(status), true);
  assert.equal(
    retryableEmailResponse(409, "concurrent_idempotent_requests"),
    true,
  );
  assert.equal(
    retryableEmailResponse(409, "invalid_idempotent_request"),
    false,
  );
});
test("email health distinguishes sending, cooldowns, stale attempts and acceptance", () => {
  const now = Date.now();
  const email = {
    status: "PENDING",
    attempts: 1,
    createdAt: new Date(now),
    lockedUntil: null,
    nextAttempt: new Date(now),
  };
  assert.equal(reviewEmailStateLabel(null, now), "Not sent");
  assert.equal(reviewEmailStateLabel(email, now), "Acceptance not confirmed");
  assert.equal(
    reviewEmailStateLabel({ ...email, lockedUntil: new Date(now + 1000) }, now),
    "Sending",
  );
  assert.equal(
    reviewEmailStateLabel({ ...email, nextAttempt: new Date(now + 1000) }, now),
    "Waiting for manual retry",
  );
  assert.equal(
    reviewEmailStateLabel(
      { ...email, createdAt: new Date(now - 21 * 3600000) },
      now,
    ),
    "Needs provider review",
  );
  assert.equal(
    reviewEmailStateLabel({ ...email, status: "SENT" }, now),
    "Accepted by email provider",
  );
  const filter = applicantEmailProblemWhere(new Date(now));
  assert.ok(filter.OR?.some((clause) => clause.reviewEmail));
  assert.ok(filter.OR?.some((clause) => clause.confirmation));
});
