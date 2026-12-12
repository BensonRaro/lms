import { api } from "./client";

/** Aggregated stars for a course. */
export type ReviewSummary = {
  /** Mean star value rounded to one decimal; 0 when unrated. */
  average: number;
  count: number;
};

export type CourseComment = {
  id: string;
  body: string;
  authorName: string;
  createdAt: string;
  /** True when the comment belongs to the signed-in learner. */
  mine: boolean;
};

export type CourseCommentPage = {
  items: CourseComment[];
  total: number;
  page: number;
  pageSize: number;
};

/** Mirrors `CourseReviewsDTO` on the backend. */
export type CourseReviews = {
  summary: ReviewSummary;
  myRating: number | null;
  comments: CourseCommentPage;
};

export type RatingResult = {
  myRating: number;
  summary: ReviewSummary;
};

/** GET /api/courses/:courseId/reviews — public summary and comment page. */
export async function fetchCourseReviews(
  courseId: string,
  page: number,
  pageSize: number,
  signal?: AbortSignal,
) {
  const response = await api.get<{ data: CourseReviews }>(
    `/api/courses/${courseId}/reviews`,
    { params: { page, pageSize }, signal },
  );
  return response.data.data;
}

/** PUT /api/courses/:courseId/reviews/rating — one rating per learner. */
export async function saveCourseRating(courseId: string, value: number) {
  const response = await api.put<{ data: RatingResult }>(
    `/api/courses/${courseId}/reviews/rating`,
    { value },
  );
  return response.data.data;
}

/** POST /api/courses/:courseId/reviews/comments — append a comment. */
export async function addCourseComment(courseId: string, body: string) {
  const response = await api.post<{ data: CourseComment }>(
    `/api/courses/${courseId}/reviews/comments`,
    { body },
  );
  return response.data.data;
}
