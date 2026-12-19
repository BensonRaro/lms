import { api } from "./client";
import type { CourseLevel, CoursePricing, CourseStatus } from "./courses";

/** Totals across the signed-in instructor's own courses. */
export type InstructorAnalyticsSummary = {
  courseCount: number;
  publishedCourseCount: number;
  learnerCount: number;
  enrollmentCount: number;
  completionCount: number;
  completionRate: number;
  averageRating: number;
  ratingCount: number;
  commentCount: number;
  earningsCents: number;
  purchaseCount: number;
  paidCourseCount: number;
};

/** One month of paid-course revenue shown in the earnings chart. */
export type InstructorEarningsPoint = {
  /** UTC month key, `YYYY-MM`. */
  month: string;
  earningsCents: number;
  purchaseCount: number;
};

/** Learning and feedback metrics for one of the instructor's courses. */
export type InstructorCourseAnalytics = {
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
  earningsCents: number;
  purchaseCount: number;
  lastEnrollmentAt: string | null;
};

/** Mirrors `InstructorAnalyticsDTO` on the backend. */
export type InstructorAnalytics = {
  summary: InstructorAnalyticsSummary;
  courses: InstructorCourseAnalytics[];
  earningsTrend: InstructorEarningsPoint[];
};

/** GET /api/instructors/analytics — own-course learning and feedback metrics. */
export async function fetchInstructorAnalytics(signal?: AbortSignal) {
  const response = await api.get<{ data: InstructorAnalytics }>(
    "/api/instructors/analytics",
    { signal },
  );
  const data = response.data.data;

  // Tolerate an older backend or cached response during a rolling deploy.
  return {
    ...data,
    earningsTrend: Array.isArray(data.earningsTrend)
      ? data.earningsTrend
      : [],
  };
}
