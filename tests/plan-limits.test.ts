import test from "node:test";
import assert from "node:assert/strict";
import {
  formatWidgetLimit,
  isPaused,
  isUnlimitedWidgets,
  PAID_PAUSE_MULTIPLIER,
  UNLIMITED_WIDGETS,
  viewPausePoint,
} from "../src/lib/plan-limits";

test("the fair-use widget cap reads as Unlimited; smaller caps show the number", () => {
  assert.equal(formatWidgetLimit(UNLIMITED_WIDGETS), "Unlimited");
  assert.equal(formatWidgetLimit(UNLIMITED_WIDGETS + 500), "Unlimited");
  assert.equal(formatWidgetLimit(3), "3");
  assert.equal(isUnlimitedWidgets(UNLIMITED_WIDGETS - 1), false);
});

test("Free (hardViewCutoff) pauses exactly at its views; paid plans pause at 3x", () => {
  const free = viewPausePoint(1000, true);
  assert.equal(free, 1000);
  assert.equal(isPaused(999, free), false);
  assert.equal(isPaused(1000, free), true);

  const lite = viewPausePoint(5000, false);
  assert.equal(lite, 5000 * PAID_PAUSE_MULTIPLIER);
  assert.equal(isPaused(5001, lite), false, "over the views but under 3x keeps rendering");
  assert.equal(isPaused(15000, lite), true);
});

test("a plan without a view limit never pauses", () => {
  assert.equal(viewPausePoint(0, true), null);
  assert.equal(isPaused(1_000_000, viewPausePoint(0, false)), false);
});
