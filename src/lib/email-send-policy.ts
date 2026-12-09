export const REVIEW_SEND_LEASE_MS = 120000;
export function retryDelay(
  attempt: number,
  retryAfter: string | null,
  now = Date.now(),
) {
  const backoff = Math.min(3600000, 60000 * 2 ** Math.min(attempt - 1, 6));
  const providerDelay =
    retryAfter && /^\d+$/.test(retryAfter.trim())
      ? Number(retryAfter) * 1000
      : retryAfter
        ? Date.parse(retryAfter) - now
        : 0;
  return Math.min(
    20 * 3600000,
    Math.max(backoff, Number.isFinite(providerDelay) ? providerDelay : 0),
  );
}
export function retryableEmailResponse(status: number, code?: string) {
  return (
    status >= 500 ||
    status === 408 ||
    status === 429 ||
    (status === 409 && code === "concurrent_idempotent_requests")
  );
}
