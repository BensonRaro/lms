import { api } from "./client";
import type { ExpertiseTopic } from "./instructors";
import type {
  Course,
  CourseLevel,
  CourseListQuery,
  CoursePricing,
  CourseStatus,
} from "./courses";

/** Mirrors the backend validator: a rejection must explain what to change. */
export const MIN_REJECTION_REASON = 20;
export const MAX_REJECTION_REASON = 1000;

/** Mirrors `AdminOverviewDTO` on the backend. */
export type AdminOverview = {
  courses: {
    total: number;
    draft: number;
    inReview: number;
    published: number;
    rejected: number;
  };
  instructors: number;
};

/** Mirrors `AdminCourseSummaryDTO`: a row in the queue or the catalog. */
export type AdminCourseSummary = {
  id: string;
  title: string;
  status: CourseStatus;
  category: ExpertiseTopic;
  level: CourseLevel;
  thumbnailUrl: string | null;
  lessonCount: number;
  pricing: CoursePricing;
  priceCents: number | null;
  submittedAt: string | null;
  updatedAt: string;
};

/** One page of the admin catalog. */
export type AdminCoursePage = {
  items: AdminCourseSummary[];
  total: number;
  page: number;
  pageSize: number;
};

/** GET /api/admin/overview */
export async function fetchAdminOverview() {
  const response = await api.get<{ data: AdminOverview }>("/api/admin/overview");
  return response.data.data;
}

/** GET /api/admin/review-queue */
export async function fetchReviewQueue() {
  const response = await api.get<{ data: AdminCourseSummary[] }>(
    "/api/admin/review-queue",
  );
  return response.data.data;
}

/** GET /api/admin/courses — every course, filtered and paged. */
export async function fetchAdminCourses(query: CourseListQuery) {
  const response = await api.get<{ data: AdminCoursePage }>(
    "/api/admin/courses",
    {
      params: {
        status: query.status,
        pricing: query.pricing,
        page: query.page,
        pageSize: query.pageSize,
        ...(query.q ? { q: query.q } : {}),
      },
    },
  );
  return response.data.data;
}

/** GET /api/admin/courses/:courseId — full course for a staff review. */
export async function fetchReviewCourse(courseId: string) {
  const response = await api.get<{ data: Course }>(
    `/api/admin/courses/${courseId}`,
  );
  return response.data.data;
}

/** POST /api/admin/courses/:courseId/approve */
export async function approveReviewCourse(courseId: string) {
  const response = await api.post<{ data: Course }>(
    `/api/admin/courses/${courseId}/approve`,
  );
  return response.data.data;
}

/** POST /api/admin/courses/:courseId/reject */
export async function rejectReviewCourse(courseId: string, reason: string) {
  const response = await api.post<{ data: Course }>(
    `/api/admin/courses/${courseId}/reject`,
    { reason },
  );
  return response.data.data;
}
