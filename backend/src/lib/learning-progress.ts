/** A lesson counts as complete at 90% watched; the server checks this. */
export const COMPLETION_RATIO = 0.9;

/** Playback positions beyond a day are treated as invalid input. */
export const MAX_MEDIA_MS = 24 * 60 * 60 * 1000;

/** Keep a reported position inside the lesson video. */
export function clampPosition(positionMs: number, durationMs: number) {
  if (!Number.isFinite(durationMs) || durationMs <= 0) {
    return Math.max(0, positionMs);
  }
  return Math.min(Math.max(0, positionMs), durationMs);
}

export function isCompleteAt(positionMs: number, durationMs: number) {
  return durationMs > 0 && positionMs / durationMs >= COMPLETION_RATIO;
}

/** Derived course progress; never taken from the client. */
export function courseProgress(totalLessons: number, completedLessons: number) {
  const total = Math.max(0, totalLessons);
  const completed = Math.min(Math.max(0, completedLessons), total);

  return {
    completedLessons: completed,
    totalLessons: total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

/** A course is complete only when it has lessons and all of them are done. */
export function isCourseComplete(
  totalLessons: number,
  completedLessons: number,
) {
  return totalLessons > 0 && completedLessons >= totalLessons;
}

/**
 * True when an incoming heartbeat is older than what the server already
 * accepted. A missing stored beat (new row) is never stale.
 */
export function isStaleBeat(
  incoming: number,
  stored: number | null | undefined,
) {
  return stored !== null && stored !== undefined && incoming <= stored;
}
