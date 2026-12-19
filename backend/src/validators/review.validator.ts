import { z } from "zod";

/** Star values offered in the UI and accepted by the server. */
export const RATING_VALUES = [1, 2, 3, 4, 5] as const;
export const COMMENT_MAX_LENGTH = 2000;

/** One rating per learner; the value can be changed but never duplicated. */
export const ratingSchema = z
  .object({
    value: z
      .number()
      .int("Choose a whole number of stars.")
      .min(1, "Choose at least one star.")
      .max(5, "Ratings are between one and five stars."),
  })
  .strict();

export type RatingInput = z.infer<typeof ratingSchema>;

/** A comment is plain text; whitespace-only bodies are rejected. */
export const commentSchema = z
  .object({
    body: z
      .string()
      .trim()
      .min(1, "Write a comment before posting.")
      .max(COMMENT_MAX_LENGTH, "Comments are limited to 2000 characters."),
  })
  .strict();

export type CommentInput = z.infer<typeof commentSchema>;

/** Comment pages are capped so one request can't load the whole thread. */
export const reviewListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(10),
  })
  .strict();

export type ReviewListQuery = z.infer<typeof reviewListQuerySchema>;

/** Feedback types an instructor can filter their own course reviews by. */
export const INSTRUCTOR_REVIEW_KINDS = ["all", "rating", "comment"] as const;

export type InstructorReviewKind = (typeof INSTRUCTOR_REVIEW_KINDS)[number];

/**
 * Instructor feedback feed query: a page of ratings and comments across the
 * caller's own courses. Capped like every other list endpoint.
 */
export const instructorReviewsQuerySchema = z
  .object({
    kind: z.enum(INSTRUCTOR_REVIEW_KINDS).default("all"),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(10),
  })
  .strict();

export type InstructorReviewsQuery = z.infer<typeof instructorReviewsQuerySchema>;
