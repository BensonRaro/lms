import { api } from "./client";

/** Feedback kinds the instructor feed can be filtered to. */
export const INSTRUCTOR_REVIEW_KINDS = ["all", "rating", "comment"] as const;

export type InstructorReviewKind = (typeof INSTRUCTOR_REVIEW_KINDS)[number];

/** Totals across all of the instructor's courses, independent of filters. */
export type InstructorReviewSummary = {
  average: number;
  ratingCount: number;
  commentCount: number;
};

/** A star rating on one of the instructor's courses. Ratings stay anonymous. */
export type InstructorRatingItem = {
  id: string;
  kind: "rating";
  courseId: string;
  courseTitle: string;
  createdAt: string;
  value: number;
};

/** A written comment on one of the instructor's courses. */
export type InstructorCommentItem = {
  id: string;
  kind: "comment";
  courseId: string;
  courseTitle: string;
  createdAt: string;
  authorName: string;
  body: string;
};

export type InstructorReviewItem =
  | InstructorRatingItem
  | InstructorCommentItem;

/** Mirrors `InstructorReviewsDTO` on the backend. */
export type InstructorReviews = {
  summary: InstructorReviewSummary;
  items: InstructorReviewItem[];
  total: number;
  page: number;
  pageSize: number;
};

export type InstructorReviewsQuery = {
  kind: InstructorReviewKind;
  page: number;
  pageSize: number;
};

/** GET /api/instructors/reviews — own-course ratings and comments, paged. */
export async function fetchInstructorReviews(
  query: InstructorReviewsQuery,
  signal?: AbortSignal,
) {
  const response = await api.get<{ data: InstructorReviews }>(
    "/api/instructors/reviews",
    { params: query, signal },
  );
  return response.data.data;
}
