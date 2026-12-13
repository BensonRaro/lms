import { cloudinaryThumbnailUrl } from "../lib/cloudinary/index.js";
import {
  decideCourseAccess,
  decideLessonAccess,
  isLessonPlayable,
} from "../lib/learning-access.js";
import { courseProgress } from "../lib/learning-progress.js";
import type {
  EnrollResultDTO,
  LearnerCourseDTO,
  LearnerLessonDTO,
  LearnerSectionDTO,
  LeanEnrollment,
  LeanLessonProgress,
} from "../lib/learning-dto.js";
import type { LeanCourse } from "../lib/course-dto.js";
import { type AppSession } from "../middlewares/auth.js";
import { AppError } from "../middlewares/error.js";
import { Course } from "../models/course.model.js";
import { Enrollment } from "../models/enrollment.model.js";
import { LessonProgress } from "../models/lesson-progress.model.js";
import { getCourseCertificate } from "./certificate.service.js";
import { toCourseObjectId } from "./course-fields.js";
import { sessionIsStaff } from "./lesson-access.service.js";

/** Published course or a 404 — drafts and in-review courses never leak. */
export async function findPublishedCourse(courseId: string) {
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

  return course;
}

function isDuplicateKey(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: number }).code === 11000
  );
}

async function findOrCreateEnrollment(
  userId: string,
  courseId: LeanCourse["_id"],
): Promise<LeanEnrollment> {
  const existing = await Enrollment.findOne({ userId, courseId }).lean<LeanEnrollment>();
  if (existing) return existing;

  try {
    const created = await Enrollment.findOneAndUpdate(
      { userId, courseId },
      {
        $setOnInsert: {
          userId,
          courseId,
          lastAccessedAt: new Date(),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean<LeanEnrollment>();

    if (created) return created;
  } catch (error) {
    // A concurrent enroll won the unique index race; read the winner below.
    if (!isDuplicateKey(error)) throw error;
  }

  const raced = await Enrollment.findOne({ userId, courseId }).lean<LeanEnrollment>();

  if (!raced) {
    throw new AppError(500, "ENROLLMENT_FAILED", "Could not enroll you right now.");
  }

  return raced;
}

/**
 * The course page for any caller. Guests and un-enrolled learners see the
 * landing state; enrolled learners see their progress and resume point.
 */
export async function getLearnerCourse(
  session: AppSession | null,
  courseId: string,
): Promise<LearnerCourseDTO> {
  const course = await findPublishedCourse(courseId);
  const userId = session?.user.id;
  const enrollment = userId
    ? await Enrollment.findOne({ userId, courseId: course._id }).lean<LeanEnrollment>()
    : null;
  const owner = Boolean(session && course.instructorId === session.user.id);
  const staff = sessionIsStaff(session);
  const enrolled = Boolean(enrollment);

  const progressRows = enrollment && userId
    ? await LessonProgress.find({ userId, courseId: course._id }).lean<
        LeanLessonProgress[]
      >()
    : [];
  const progressByLesson = new Map(
    progressRows.map((row) => [String(row.lessonId), row]),
  );
  const completedLessonIds = new Set(
    progressRows
      .filter((row) => row.completedAt !== null)
      .map((row) => String(row.lessonId)),
  );

  const certificate =
    enrollment && userId
      ? await getCourseCertificate(userId, course._id)
      : null;

  const access = decideCourseAccess({
    enrolled,
    owner,
    staff,
    pricing: course.pricing,
  });

  const sections: LearnerSectionDTO[] = course.sections.map((section) => ({
    id: String(section._id),
    title: section.title,
    lessons: section.lessons.map((lesson): LearnerLessonDTO => {
      const lessonAccess = decideLessonAccess({
        published: true,
        enrolled,
        owner,
        staff,
        preview: lesson.isPreview,
        pricing: course.pricing,
      });
      const row = progressByLesson.get(String(lesson._id));
      const playable = isLessonPlayable(lessonAccess);

      return {
        id: String(lesson._id),
        title: lesson.title,
        summary: lesson.summary,
        content: playable ? lesson.content : null,
        hasVideo: Boolean(lesson.video),
        isPreview: lesson.isPreview,
        locked: !playable,
        completed: Boolean(row?.completedAt),
        lastPositionMs: row?.lastPositionMs ?? 0,
        beat: row?.beat ?? 0,
      };
    }),
  }));

  const lessons = sections.flatMap((section) => section.lessons);
  const accessible = lessons.filter((lesson) => !lesson.locked);
  const lastOpened = enrollment?.lastLessonId
    ? accessible.find((lesson) => lesson.id === enrollment.lastLessonId)
    : undefined;
  const resume =
    lastOpened ??
    accessible.find((lesson) => !lesson.completed) ??
    accessible[0] ??
    null;

  return {
    id: String(course._id),
    title: course.title,
    subtitle: course.subtitle,
    description: course.description,
    category: course.category,
    level: course.level,
    thumbnailUrl: course.thumbnail
      ? cloudinaryThumbnailUrl(course.thumbnail.publicId, course.thumbnail.version)
      : null,
    pricing: course.pricing,
    priceCents: course.priceCents,
    lessonCount: lessons.length,
    updatedAt: course.updatedAt.toISOString(),
    sections,
    enrollment: enrollment
      ? {
          enrolledAt: enrollment.createdAt.toISOString(),
          lastLessonId: enrollment.lastLessonId,
        }
      : null,
    progress: courseProgress(lessons.length, completedLessonIds.size),
    resumeLessonId: resume?.id ?? null,
    certificate,
    access,
  };
}

/**
 * Free courses unlock immediately; paid courses wait for checkout, which is
 * not built yet. The unique index makes the operation idempotent.
 */
export async function enrollInFreeCourse(
  session: AppSession,
  courseId: string,
): Promise<EnrollResultDTO> {
  const course = await findPublishedCourse(courseId);

  if (course.pricing !== "free") {
    throw new AppError(
      403,
      "CHECKOUT_REQUIRED",
      "This is a paid course. Complete checkout to unlock every lesson.",
    );
  }

  const enrollment = await findOrCreateEnrollment(session.user.id, course._id);
  const firstLesson = course.sections[0]?.lessons[0];

  return {
    enrolledAt: enrollment.createdAt.toISOString(),
    resumeLessonId: firstLesson ? String(firstLesson._id) : null,
  };
}
