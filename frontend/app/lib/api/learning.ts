import { api } from "./client";
import type { Certificate } from "./certificates";
import type { CourseLevel, CoursePricing } from "./courses";
import type { ExpertiseTopic } from "./instructors";

/** How much of a course this learner may use right now. */
export type CourseAccess = "full" | "preview" | "checkout_required";

/** One lesson as returned by the learner course endpoint. */
export type LearnerLesson = {
  id: string;
  title: string;
  summary: string;
  /** Written tutorial; null when the lesson is locked. */
  content: string | null;
  hasVideo: boolean;
  isPreview: boolean;
  locked: boolean;
  completed: boolean;
  lastPositionMs: number;
  /** Last accepted heartbeat, so a new session continues the sequence. */
  beat: number;
};

export type LearnerSection = {
  id: string;
  title: string;
  lessons: LearnerLesson[];
};

export type LearnerProgress = {
  completedLessons: number;
  totalLessons: number;
  percent: number;
};

export type LearnerEnrollment = {
  enrolledAt: string;
  lastLessonId: string | null;
};

/** Mirrors `LearnerCourseDTO` on the backend. */
export type LearnerCourse = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: ExpertiseTopic;
  level: CourseLevel;
  thumbnailUrl: string | null;
  pricing: CoursePricing;
  priceCents: number | null;
  lessonCount: number;
  updatedAt: string;
  sections: LearnerSection[];
  enrollment: LearnerEnrollment | null;
  progress: LearnerProgress;
  /** Earned certificate for this course, if one exists. */
  certificate: Certificate | null;
  resumeLessonId: string | null;
  access: CourseAccess;
};

export type EnrollmentResult = {
  enrolledAt: string;
  resumeLessonId: string | null;
};

export type LessonProgress = {
  lessonId: string;
  lastPositionMs: number;
  completed: boolean;
  completedAt: string | null;
  beat: number;
  progress: LearnerProgress;
};

export type LessonHeartbeat = {
  positionMs: number;
  durationMs: number;
  beat: number;
  completed?: boolean;
};

/** GET /api/courses/:courseId/learn — landing page or player state. */
export async function fetchLearnerCourse(
  courseId: string,
  signal?: AbortSignal,
) {
  const response = await api.get<{ data: LearnerCourse }>(
    `/api/courses/${courseId}/learn`,
    { signal },
  );
  return response.data.data;
}

/** POST /api/courses/:courseId/enroll — free courses only. */
export async function enrollInCourse(courseId: string) {
  const response = await api.post<{ data: EnrollmentResult }>(
    `/api/courses/${courseId}/enroll`,
  );
  return response.data.data;
}

/** POST /api/courses/:courseId/checkout — hosted Stripe Checkout for paid courses. */
export async function startCourseCheckout(courseId: string) {
  const response = await api.post<{ data: { url: string } }>(
    `/api/courses/${courseId}/checkout`,
  );
  return response.data.data;
}

/** PUT .../lessons/:lessonId/progress — idempotent playback heartbeat. */
export async function saveLessonProgress(
  courseId: string,
  lessonId: string,
  heartbeat: LessonHeartbeat,
) {
  const response = await api.put<{ data: LessonProgress }>(
    `/api/courses/${courseId}/lessons/${lessonId}/progress`,
    heartbeat,
  );
  return response.data.data;
}

/** POST .../lessons/:lessonId/complete — manual "mark complete". */
export async function markLessonComplete(courseId: string, lessonId: string) {
  const response = await api.post<{ data: LessonProgress }>(
    `/api/courses/${courseId}/lessons/${lessonId}/complete`,
  );
  return response.data.data;
}

/** POST /api/media/learn/lesson-video-url — signed learner playback URL. */
export async function fetchLearnerLessonVideo(
  courseId: string,
  lessonId: string,
  signal?: AbortSignal,
) {
  const response = await api.post<{
    data: { url: string; cloudName: string };
  }>(
    "/api/media/learn/lesson-video-url",
    { courseId, lessonId },
    { signal },
  );
  return response.data.data;
}
