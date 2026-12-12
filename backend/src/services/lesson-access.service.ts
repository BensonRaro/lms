import { Types } from "mongoose";
import {
  decideLessonAccess,
  isLessonPlayable,
  type LessonAccess,
} from "../lib/learning-access.js";
import type { LeanCourse, LeanLesson } from "../lib/course-dto.js";
import type { LeanEnrollment } from "../lib/learning-dto.js";
import { roleOf, type AppSession } from "../middlewares/auth.js";
import { AppError } from "../middlewares/error.js";
import { Course } from "../models/course.model.js";
import { Enrollment } from "../models/enrollment.model.js";
import { toCourseObjectId } from "./course-fields.js";

export type LessonContext = {
  course: LeanCourse;
  lesson: LeanLesson;
  enrollment: LeanEnrollment | null;
  access: LessonAccess;
};

export function sessionIsStaff(session: AppSession | null) {
  if (!session) return false;
  const role = roleOf(session);
  return role === "admin" || role === "superadmin";
}

function lessonIdFrom(lessonId: string) {
  if (!Types.ObjectId.isValid(lessonId)) {
    throw new AppError(
      404,
      "LESSON_NOT_FOUND",
      "This lesson could not be found.",
    );
  }
  return lessonId;
}

/** One published course's lesson plus the caller's access to it. */
export async function loadLessonContext(
  session: AppSession | null,
  courseId: string,
  lessonId: string,
): Promise<LessonContext> {
  const course = await Course.findOne({
    _id: toCourseObjectId(courseId),
    status: "published",
  }).lean<LeanCourse>();

  if (!course) {
    throw new AppError(
      404,
      "COURSE_NOT_FOUND",
      "This course could not be found.",
    );
  }

  const wantedId = lessonIdFrom(lessonId);
  const lesson = course.sections
    .flatMap((section) => section.lessons)
    .find((candidate) => String(candidate._id) === wantedId);

  if (!lesson) {
    throw new AppError(
      404,
      "LESSON_NOT_FOUND",
      "This lesson could not be found.",
    );
  }

  const enrollment = session
    ? await Enrollment.findOne({
        userId: session.user.id,
        courseId: course._id,
      }).lean<LeanEnrollment>()
    : null;

  const owner = Boolean(session && course.instructorId === session.user.id);
  const access = decideLessonAccess({
    published: true,
    enrolled: Boolean(enrollment),
    owner,
    staff: sessionIsStaff(session),
    preview: lesson.isPreview,
    pricing: course.pricing,
  });

  return { course, lesson, enrollment, access };
}

/** Stops a caller who may not watch this lesson's video or read its content. */
export function assertLessonPlayable(context: LessonContext) {
  if (isLessonPlayable(context.access)) return;

  if (context.access === "checkout_required") {
    throw new AppError(
      403,
      "CHECKOUT_REQUIRED",
      "This is a paid course. Complete checkout to unlock every lesson.",
    );
  }

  if (context.access === "enrollment_required") {
    throw new AppError(
      403,
      "ENROLLMENT_REQUIRED",
      "Enroll in this course to open this lesson.",
    );
  }

  throw new AppError(403, "FORBIDDEN", "You do not have access to this lesson.");
}

/** Progress belongs to enrolled learners; owners and staff only preview. */
export function assertProgressTracked(context: LessonContext) {
  if (!context.enrollment) {
    throw new AppError(
      403,
      "ENROLLMENT_REQUIRED",
      "Enroll in this course to save your progress.",
    );
  }
}
