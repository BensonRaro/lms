/**
 * Whole-number percentage of enrollments that reached completion. Zero
 * enrollments or bad input report 0%, and the result is clamped to 100 so
 * legacy progress rows can never produce a nonsensical rate.
 */
export function completionPercent(completed: number, enrolled: number) {
  if (
    !Number.isFinite(completed) ||
    !Number.isFinite(enrolled) ||
    enrolled <= 0
  ) {
    return 0;
  }

  const percent = Math.round((completed / enrolled) * 100);
  return Math.max(0, Math.min(100, percent));
}
