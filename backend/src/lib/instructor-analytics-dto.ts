import type {
  CourseLevel,
  CoursePricing,
  CourseStatus,
} from "./course-dto.js";

/** One month of earnings for the instructor analytics chart. */
export type InstructorEarningsPointDTO = {
  /** UTC month key, `YYYY-MM`. */
  month: string;
  earningsCents: number;
  purchaseCount: number;
};

/** Platform-wide totals for the signed-in instructor's own courses. */
export type InstructorAnalyticsSummaryDTO = {
  courseCount: number;
  publishedCourseCount: number;
  /** Distinct learners enrolled in at least one of the instructor's courses. */
  learnerCount: number;
  /** Enrollments summed across the instructor's courses. */
  enrollmentCount: number;
  /** Learner-course pairs where every lesson was completed. */
  completionCount: number;
  /** Whole-number percentage of enrollments that completed the course. */
  completionRate: number;
  averageRating: number;
  ratingCount: number;
  commentCount: number;
  /** Gross revenue from completed purchases of the instructor's paid courses. */
  earningsCents: number;
  /** Number of completed purchases behind `earningsCents`. */
  purchaseCount: number;
  /** Non-free courses in the instructor's catalog. */
  paidCourseCount: number;
};

/** One course's learning and feedback metrics. */
export type InstructorCourseAnalyticsDTO = {
  courseId: string;
  title: string;
  status: CourseStatus;
  level: CourseLevel;
  pricing: CoursePricing;
  lessonCount: number;
  enrollmentCount: number;
  completedLearners: number;
  completionRate: number;
  averageRating: number;
  ratingCount: number;
  commentCount: number;
  /** Gross revenue from completed purchases of this course. */
  earningsCents: number;
  /** Completed purchases of this course. */
  purchaseCount: number;
  lastEnrollmentAt: string | null;
};

/** Everything the instructor analytics page needs in one response. */
export type InstructorAnalyticsDTO = {
  summary: InstructorAnalyticsSummaryDTO;
  courses: InstructorCourseAnalyticsDTO[];
  /** Trailing months of paid-course revenue, oldest first. */
  earningsTrend: InstructorEarningsPointDTO[];
};
