import type { Types } from "mongoose";

/** Plain shapes returned by `.lean()` for the review collections. */
export type LeanCourseRating = {
  _id: Types.ObjectId;
  userId: string;
  courseId: Types.ObjectId;
  value: number;
  createdAt: Date;
  updatedAt: Date;
};

export type LeanCourseComment = {
  _id: Types.ObjectId;
  userId: string;
  courseId: Types.ObjectId;
  body: string;
  authorName: string;
  createdAt: Date;
  updatedAt: Date;
};

/** Aggregated star rating for a course. */
export type ReviewSummaryDTO = {
  /** Mean star value, rounded to one decimal; 0 when there are no ratings. */
  average: number;
  count: number;
};

export type CourseCommentDTO = {
  id: string;
  body: string;
  authorName: string;
  createdAt: string;
  /** True when the comment belongs to the caller. */
  mine: boolean;
};

export type CourseCommentPageDTO = {
  items: CourseCommentDTO[];
  total: number;
  page: number;
  pageSize: number;
};

/** Everything the review section needs for one course. */
export type CourseReviewsDTO = {
  summary: ReviewSummaryDTO;
  /** The caller's own rating, or null for guests and unrated learners. */
  myRating: number | null;
  comments: CourseCommentPageDTO;
};

export type RatingResultDTO = {
  myRating: number;
  summary: ReviewSummaryDTO;
};

/** A star rating left on one of the instructor's courses. Ratings stay anonymous. */
export type InstructorRatingItemDTO = {
  id: string;
  kind: "rating";
  courseId: string;
  courseTitle: string;
  createdAt: string;
  value: number;
};

/** A written comment left on one of the instructor's courses. */
export type InstructorCommentItemDTO = {
  id: string;
  kind: "comment";
  courseId: string;
  courseTitle: string;
  createdAt: string;
  authorName: string;
  body: string;
};

export type InstructorReviewItemDTO =
  | InstructorRatingItemDTO
  | InstructorCommentItemDTO;

/** Totals across all of the instructor's courses, independent of filters. */
export type InstructorReviewSummaryDTO = {
  average: number;
  ratingCount: number;
  commentCount: number;
};

/** One page of the instructor's feedback feed plus its aggregate totals. */
export type InstructorReviewsDTO = {
  summary: InstructorReviewSummaryDTO;
  items: InstructorReviewItemDTO[];
  total: number;
  page: number;
  pageSize: number;
};
