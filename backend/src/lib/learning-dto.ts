import type { Types } from "mongoose";
import type { CertificateDTO } from "./certificate-dto.js";
import type { CourseLevel, CoursePricing } from "./course-dto.js";

/** Plain shapes returned by `.lean()` for the learning collections. */
export type LeanEnrollment = {
  _id: Types.ObjectId;
  userId: string;
  courseId: Types.ObjectId;
  lastLessonId: string | null;
  lastAccessedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type LeanLessonProgress = {
  _id: Types.ObjectId;
  userId: string;
  courseId: Types.ObjectId;
  lessonId: Types.ObjectId;
  lastPositionMs: number;
  durationMs: number;
  completedAt: Date | null;
  beat: number;
  createdAt: Date;
  updatedAt: Date;
};

/** How much of a course the caller may use right now. */
export type CourseAccess = "full" | "preview" | "checkout_required";

/** A lesson as shown in the player or on the course landing page. */
export type LearnerLessonDTO = {
  id: string;
  title: string;
  summary: string;
  /** Written tutorial; null when the lesson is locked. */
  content: string | null;
  hasVideo: boolean;
  isPreview: boolean;
  /** Locked lessons show a lock and cannot be opened. */
  locked: boolean;
  completed: boolean;
  lastPositionMs: number;
  /** Last accepted heartbeat, so a new session can continue the sequence. */
  beat: number;
};

export type LearnerSectionDTO = {
  id: string;
  title: string;
  lessons: LearnerLessonDTO[];
};

export type LearnerProgressDTO = {
  completedLessons: number;
  totalLessons: number;
  percent: number;
};

export type LearnerEnrollmentDTO = {
  enrolledAt: string;
  lastLessonId: string | null;
};

export type LearnerCourseDTO = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: CourseLevel;
  thumbnailUrl: string | null;
  pricing: CoursePricing;
  priceCents: number | null;
  lessonCount: number;
  updatedAt: string;
  sections: LearnerSectionDTO[];
  enrollment: LearnerEnrollmentDTO | null;
  progress: LearnerProgressDTO;
  /** Earned certificate for this course, if one exists. */
  certificate: CertificateDTO | null;
  /** Where the player opens: last lesson, else the first unfinished one. */
  resumeLessonId: string | null;
  access: CourseAccess;
};

export type EnrollResultDTO = {
  enrolledAt: string;
  resumeLessonId: string | null;
};

/** The hosted Stripe Checkout page a learner is sent to for a paid course. */
export type CheckoutSessionDTO = {
  url: string;
};

/** Result of one heartbeat or manual completion. */
export type LessonProgressDTO = {
  lessonId: string;
  lastPositionMs: number;
  completed: boolean;
  completedAt: string | null;
  beat: number;
  progress: LearnerProgressDTO;
};
