import { describe, expect, test } from "bun:test";
import { roundRating, summarizeRatings } from "../src/lib/review-summary.js";
import {
  COMMENT_MAX_LENGTH,
  commentSchema,
  instructorReviewsQuerySchema,
  ratingSchema,
  reviewListQuerySchema,
} from "../src/validators/review.validator.js";

describe("roundRating", () => {
  test("keeps one decimal and leaves whole numbers alone", () => {
    expect(roundRating(4.3333)).toBe(4.3);
    expect(roundRating(4.6667)).toBe(4.7);
    expect(roundRating(5)).toBe(5);
  });
});

describe("summarizeRatings", () => {
  test("an unrated course reports zero, not NaN", () => {
    expect(summarizeRatings([])).toEqual({ average: 0, count: 0 });
  });

  test("averages buckets weighted by their counts", () => {
    expect(
      summarizeRatings([
        { value: 5, count: 3 },
        { value: 4, count: 1 },
      ]),
    ).toEqual({ average: 4.8, count: 4 });
  });

  test("rounds the mean to one decimal", () => {
    expect(
      summarizeRatings([
        { value: 5, count: 2 },
        { value: 4, count: 1 },
      ]),
    ).toEqual({ average: 4.7, count: 3 });
  });

  test("ignores out-of-range stars and empty buckets", () => {
    expect(
      summarizeRatings([
        { value: 0, count: 9 },
        { value: 6, count: 9 },
        { value: 3, count: 0 },
        { value: 3, count: 2 },
      ]),
    ).toEqual({ average: 3, count: 2 });
  });
});

describe("ratingSchema", () => {
  test("accepts every whole star value", () => {
    for (const value of [1, 2, 3, 4, 5]) {
      expect(ratingSchema.parse({ value })).toEqual({ value });
    }
  });

  test("rejects fractions, out-of-range values and non-numbers", () => {
    expect(ratingSchema.safeParse({ value: 3.5 }).success).toBe(false);
    expect(ratingSchema.safeParse({ value: 0 }).success).toBe(false);
    expect(ratingSchema.safeParse({ value: 6 }).success).toBe(false);
    expect(ratingSchema.safeParse({ value: "5" }).success).toBe(false);
  });

  test("rejects unknown keys such as another learner's id", () => {
    expect(
      ratingSchema.safeParse({ value: 4, userId: "someone-else" }).success,
    ).toBe(false);
  });
});

describe("commentSchema", () => {
  test("trims surrounding whitespace", () => {
    expect(commentSchema.parse({ body: "  Great lesson!  " })).toEqual({
      body: "Great lesson!",
    });
  });

  test("rejects whitespace-only comments", () => {
    expect(commentSchema.safeParse({ body: "   \n  " }).success).toBe(false);
  });

  test("rejects comments past the limit and accepts exactly the limit", () => {
    expect(
      commentSchema.safeParse({ body: "a".repeat(COMMENT_MAX_LENGTH) }).success,
    ).toBe(true);
    expect(
      commentSchema.safeParse({ body: "a".repeat(COMMENT_MAX_LENGTH + 1) })
        .success,
    ).toBe(false);
  });

  test("rejects extra keys", () => {
    expect(
      commentSchema.safeParse({ body: "Hi", courseId: "64b7f9c2e4b0a1d2c3e4f5a6" })
        .success,
    ).toBe(false);
  });
});

describe("reviewListQuerySchema", () => {
  test("defaults to the first page of ten comments", () => {
    expect(reviewListQuerySchema.parse({})).toEqual({
      page: 1,
      pageSize: 10,
    });
  });

  test("coerces query-string numbers", () => {
    expect(reviewListQuerySchema.parse({ page: "2", pageSize: "25" })).toEqual({
      page: 2,
      pageSize: 25,
    });
  });

  test("caps the page size and rejects unknown filters", () => {
    expect(reviewListQuerySchema.safeParse({ pageSize: "51" }).success).toBe(
      false,
    );
    expect(reviewListQuerySchema.safeParse({ sort: "top" }).success).toBe(false);
  });
});

describe("instructorReviewsQuerySchema", () => {
  test("defaults to every feedback type on the first page", () => {
    expect(instructorReviewsQuerySchema.parse({})).toEqual({
      kind: "all",
      page: 1,
      pageSize: 10,
    });
  });

  test("accepts every feedback kind and coerces paging", () => {
    for (const kind of ["all", "rating", "comment"] as const) {
      expect(
        instructorReviewsQuerySchema.parse({
          kind,
          page: "3",
          pageSize: "25",
        }),
      ).toEqual({ kind, page: 3, pageSize: 25 });
    }
  });

  test("rejects unknown kinds, extra params and invalid paging", () => {
    expect(
      instructorReviewsQuerySchema.safeParse({ kind: "star" }).success,
    ).toBe(false);
    expect(
      instructorReviewsQuerySchema.safeParse({ instructorId: "someone-else" })
        .success,
    ).toBe(false);
    expect(
      instructorReviewsQuerySchema.safeParse({ page: "0" }).success,
    ).toBe(false);
    expect(
      instructorReviewsQuerySchema.safeParse({ pageSize: "51" }).success,
    ).toBe(false);
  });
});
