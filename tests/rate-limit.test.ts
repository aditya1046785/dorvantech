import { test } from "node:test";
import assert from "node:assert/strict";
import { SlidingWindowLimiter } from "../src/lib/rate-limit";

test("sliding window expires requests exactly at its boundary", () => {
  const limiter = new SlidingWindowLimiter(2, 100);
  assert.equal(limiter.allow("a", 0), true);
  assert.equal(limiter.allow("a", 20), true);
  assert.equal(limiter.allow("a", 99), false);
  assert.equal(limiter.allow("a", 100), true);
  assert.equal(limiter.allow("a", 101), false);
  assert.equal(limiter.allow("a", 120), true);
});
test("new IP floods cannot grow memory or evict an active allowance", () => {
  const limiter = new SlidingWindowLimiter(1, 100, 2);
  assert.equal(limiter.allow("a", 0), true);
  assert.equal(limiter.allow("b", 0), true);
  for (let i = 0; i < 1000; i++)
    assert.equal(limiter.allow(String(i), 50), false);
  assert.equal(limiter.size, 2);
  assert.equal(limiter.allow("a", 50), false);
  assert.equal(limiter.allow("c", 100), true);
  assert.equal(limiter.size, 1);
});
