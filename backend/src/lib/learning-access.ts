import type { CoursePricing } from "./course-dto.js";

/** Lesson-level decision used by the DTO mapper and the media endpoint. */
export type LessonAccess =
  | "full"
  | "preview"
  | "enrollment_required"
  | "checkout_required"
  | "forbidden";

export type AccessContext = {
  published: boolean;
  enrolled: boolean;
  owner: boolean;
  staff: boolean;
  preview: boolean;
  pricing: CoursePricing;
};

/**
 * Deny by default: a lesson is only playable when the course is published and
 * the caller is enrolled, the author, or staff — the one exception is a
 * course's flagged free-preview lesson, which anyone may watch.
 */
export function decideLessonAccess(context: AccessContext): LessonAccess {
  if (!context.published) return "forbidden";
  if (context.enrolled || context.owner || context.staff) return "full";
  if (context.preview) return "preview";
  return context.pricing === "paid" ? "checkout_required" : "enrollment_required";
}

export function isLessonPlayable(access: LessonAccess) {
  return access === "full" || access === "preview";
}

/** Course-level state that decides which page the learner sees. */
export function decideCourseAccess(params: {
  enrolled: boolean;
  owner: boolean;
  staff: boolean;
  pricing: CoursePricing;
}): "full" | "preview" | "checkout_required" {
  if (params.enrolled || params.owner || params.staff) return "full";
  return params.pricing === "paid" ? "checkout_required" : "preview";
}
