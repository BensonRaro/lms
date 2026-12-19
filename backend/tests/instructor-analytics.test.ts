import { describe, expect, test } from "bun:test";
import { completionPercent } from "../src/lib/analytics-math.js";
import { buildEarningsTrend } from "../src/lib/earnings-trend.js";

describe("completionPercent", () => {
  test("rounds the share of enrollments that completed", () => {
    expect(completionPercent(1, 4)).toBe(25);
    expect(completionPercent(2, 3)).toBe(67);
    expect(completionPercent(3, 3)).toBe(100);
  });

  test("reports zero when there are no enrollments or invalid numbers", () => {
    expect(completionPercent(0, 0)).toBe(0);
    expect(completionPercent(5, 0)).toBe(0);
    expect(completionPercent(Number.NaN, 10)).toBe(0);
    expect(completionPercent(5, Number.POSITIVE_INFINITY)).toBe(0);
  });

  test("clamps completions above enrollments to 100%", () => {
    expect(completionPercent(4, 2)).toBe(100);
  });
});

describe("buildEarningsTrend", () => {
  test("fills missing months in oldest-to-newest order", () => {
    const now = new Date(Date.UTC(2026, 11, 19));

    expect(
      buildEarningsTrend(
        [{ month: "2026-10", earningsCents: 4_900, purchaseCount: 1 }],
        3,
        now,
      ),
    ).toEqual([
      { month: "2026-10", earningsCents: 4_900, purchaseCount: 1 },
      { month: "2026-11", earningsCents: 0, purchaseCount: 0 },
      { month: "2026-12", earningsCents: 0, purchaseCount: 0 },
    ]);
  });

  test("crosses the year boundary without skipping a month", () => {
    const now = new Date(Date.UTC(2026, 0, 2));

    expect(buildEarningsTrend([], 3, now).map((row) => row.month)).toEqual([
      "2025-11",
      "2025-12",
      "2026-01",
    ]);
  });
});
