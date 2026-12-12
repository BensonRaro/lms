import type { ReviewSummaryDTO } from "./review-dto.js";

/** One star value and how many learners picked it. */
export type RatingBucket = {
  value: number;
  count: number;
};

const STARS = [1, 2, 3, 4, 5];

/** One decimal is all the UI shows, so every average goes through this. */
export function roundRating(value: number) {
  return Math.round(value * 10) / 10;
}

/**
 * Turns grouped rating buckets into the public summary. Only whole 1–5 star
 * values count, so corrupt data can never skew the average. Rounded to one
 * decimal for display; the raw counts stay available via `count`.
 */
export function summarizeRatings(buckets: RatingBucket[]): ReviewSummaryDTO {
  let count = 0;
  let total = 0;

  for (const bucket of buckets) {
    if (!STARS.includes(bucket.value) || !Number.isFinite(bucket.count)) {
      continue;
    }

    if (bucket.count <= 0) continue;

    count += bucket.count;
    total += bucket.value * bucket.count;
  }

  return {
    average: count === 0 ? 0 : roundRating(total / count),
    count,
  };
}
