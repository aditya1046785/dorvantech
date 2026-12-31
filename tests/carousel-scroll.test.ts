import test from "node:test";
import assert from "node:assert/strict";
import {
  computeCardSlideTransform,
  computeTrackState,
  progressForCardIndex,
} from "../src/lib/carousel-scroll";

test("computeTrackState rests cleanly on card 0 at start and card 2 at end", () => {
  assert.equal(computeTrackState(0, 3).position, 0);
  assert.equal(computeTrackState(0.05, 3).position, 0);
  assert.equal(computeTrackState(1, 3).position, 2);
  assert.equal(computeTrackState(0.95, 3).position, 2);
});

test("computeTrackState rests on middle card near progress 0.5", () => {
  const mid = computeTrackState(0.5, 3);
  assert.equal(mid.position, 1);
  assert.equal(mid.activeIndex, 1);
});

test("computeTrackState clamps out-of-range inputs safely", () => {
  assert.equal(computeTrackState(-0.4, 3).position, 0);
  assert.equal(computeTrackState(1.8, 3).position, 2);
});

test("computeCardSlideTransform moves exiting card left with fade and incoming card from right", () => {
  const outgoing = computeCardSlideTransform(0, 0.5);
  const incoming = computeCardSlideTransform(1, 0.5);
  assert.ok(outgoing.translateXPercent < 0);
  assert.ok(incoming.translateXPercent > 0);
  assert.ok(outgoing.opacity < 1 && outgoing.opacity > 0);
  assert.ok(incoming.opacity < 1 && incoming.opacity > 0);
});

test("computeCardSlideTransform centers active card at full opacity and scale 1", () => {
  const active = computeCardSlideTransform(1, 1);
  assert.equal(active.translateXPercent, 0);
  assert.equal(active.opacity, 1);
  assert.equal(active.scale, 1);
  assert.equal(active.isActive, true);
  assert.equal(computeCardSlideTransform(2, 0).isActive, false);
});

test("progressForCardIndex returns normalized jump targets", () => {
  assert.equal(progressForCardIndex(0, 3), 0);
  assert.equal(progressForCardIndex(1, 3), 0.5);
  assert.equal(progressForCardIndex(2, 3), 1);
});
