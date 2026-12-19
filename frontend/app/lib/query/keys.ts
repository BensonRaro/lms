import type {
  AdminAuditLogQuery,
  AdminPeopleQuery,
} from "@/lib/api/admin";
import type {
  CourseCatalogQuery,
  CourseListQuery,
} from "@/lib/api/courses";
import type { InstructorReviewsQuery } from "@/lib/api/instructor-reviews";

/**
 * Query key factory for the instructor resource. Keys are hierarchical so
 * `instructorKeys.all` can invalidate everything after an onboarding submit,
 * and user-scoped so one account never reads another account's cache.
 */
export const instructorKeys = {
  all: ["instructors"] as const,
  me: (userId: string) => [...instructorKeys.all, "me", userId] as const,
};

/**
 * Query key factory for courses. `all` invalidates every course query after a
 * save or submit; list and detail keys include the user id for the same
 * isolation reason as `instructorKeys`, and list keys include the filters so
 * a search never reads another query's cache.
 */
export const courseKeys = {
  all: ["courses"] as const,
  mine: (userId: string, query: CourseListQuery) =>
    [...courseKeys.all, "mine", userId, query] as const,
  detail: (userId: string, courseId: string) =>
    [...courseKeys.all, "detail", userId, courseId] as const,
  catalog: (query: CourseCatalogQuery) =>
    [...courseKeys.all, "catalog", query] as const,
  topRated: (limit: number) =>
    [...courseKeys.all, "top-rated", limit] as const,
};

/** Query keys for the staff console; global, so `all` clears every admin view. */
export const adminKeys = {
  all: ["admin"] as const,
  overview: () => [...adminKeys.all, "overview"] as const,
  reviewQueue: () => [...adminKeys.all, "review-queue"] as const,
  people: (query: AdminPeopleQuery) =>
    [...adminKeys.all, "people", query] as const,
  auditLogs: (query: AdminAuditLogQuery) =>
    [...adminKeys.all, "audit-logs", query] as const,
  courses: (query: CourseListQuery) =>
    [...adminKeys.all, "courses", query] as const,
  course: (courseId: string) =>
    [...adminKeys.all, "course", courseId] as const,
};

/** Signed media URLs are keyed by the asset they unlock. */
export const mediaKeys = {
  all: ["media"] as const,
  lessonVideo: (publicId: string) =>
    [...mediaKeys.all, "lesson-video", publicId] as const,
};

/**
 * Learner course state and playback URLs. Enrolling or completing a lesson
 * invalidates the course key so progress everywhere reflects the server.
 */
export const learningKeys = {
  all: ["learning"] as const,
  course: (courseId: string) =>
    [...learningKeys.all, "course", courseId] as const,
  lessonVideo: (courseId: string, lessonId: string) =>
    [...learningKeys.all, "video", courseId, lessonId] as const,
};

/** Ratings and comments for one course; one key covers the reviews section. */
export const reviewKeys = {
  all: ["reviews"] as const,
  course: (courseId: string) =>
    [...reviewKeys.all, "course", courseId] as const,
  /** Instructor feedback feed, scoped to the owner and the active filters. */
  instructor: (userId: string, query: InstructorReviewsQuery) =>
    [...reviewKeys.all, "instructor", userId, query] as const,
};

/** Instructor analytics; user-scoped so accounts never share metrics. */
export const analyticsKeys = {
  all: ["analytics"] as const,
  instructor: (userId: string) =>
    [...analyticsKeys.all, "instructor", userId] as const,
};

/** A certificate is keyed by its printed number, which is globally unique. */
export const certificateKeys = {
  all: ["certificates"] as const,
  detail: (certificateNumber: string) =>
    [...certificateKeys.all, "detail", certificateNumber] as const,
};
