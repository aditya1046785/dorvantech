/** Per-process sliding window with bounded storage and lazy expiry; no timers. */
export class SlidingWindowLimiter {
  private entries = new Map<string, number[]>();
  private nextSweep = 0;

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly maxKeys = 10_000,
  ) {}

  get size() {
    return this.entries.size;
  }

  allow(key: string, now = Date.now()) {
    const cutoff = now - this.windowMs;
    if (now >= this.nextSweep) {
      for (const [ip, times] of this.entries) {
        if (times[times.length - 1] <= cutoff) this.entries.delete(ip);
      }
      this.nextSweep = now + Math.min(this.windowMs, 60_000);
    }
    const times = (this.entries.get(key) ?? []).filter((time) => time > cutoff);
    if (times.length >= this.limit) return false;
    // Reject new keys at capacity rather than evict active limits, which would
    // let a flood of new IPs reset another visitor's allowance.
    if (!this.entries.has(key) && this.entries.size >= this.maxKeys)
      return false;
    times.push(now);
    this.entries.set(key, times);
    return true;
  }
}
