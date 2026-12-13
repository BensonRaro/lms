import type { LeanCourse } from "../lib/course-dto.js";
import {
  clampPosition,
  courseProgress,
  isCompleteAt,
  isCourseComplete,
} from "../lib/learning-progress.js";
import type {
  LearnerProgressDTO,
  LeanLessonProgress,
  LessonProgressDTO,
} from "../lib/learning-dto.js";
import { type AppSession } from "../middlewares/auth.js";
import { AppError } from "../middlewares/error.js";
import { Enrollment } from "../models/enrollment.model.js";
import { LessonProgress } from "../models/lesson-progress.model.js";
import type { LessonProgressInput } from "../validators/learning.validator.js";
import { ensureCertificateAfterCompletion } from "./certificate.service.js";
import { loadLessonContext, assertProgressTracked } from "./lesson-access.service.js";

function isDuplicateKey(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: number }).code === 11000
  );
}

async function courseProgressFor(
  userId: string,
  courseId: LeanLessonProgress["courseId"],
  totalLessons: number,
): Promise<LearnerProgressDTO> {
  const completed = await LessonProgress.countDocuments({
    userId,
    courseId,
    completedAt: { $ne: null },
  });

  return courseProgress(totalLessons, completed);
}

async function touchEnrollment(
  userId: string,
  courseId: LeanLessonProgress["courseId"],
  lessonId: string,
) {
  await Enrollment.updateOne(
    { userId, courseId },
    { $set: { lastLessonId: lessonId, lastAccessedAt: new Date() } },
  );
}

/**
 * Generates the certificate the moment the final lesson is completed. It is a
 * best effort: the course page can always issue it on demand, so a failure
 * here must never fail the learner's progress save.
 */
async function tryIssueCertificate(
  session: AppSession,
  course: LeanCourse,
  progress: LearnerProgressDTO,
) {
  if (!isCourseComplete(progress.totalLessons, progress.completedLessons)) {
    return;
  }

  try {
    await ensureCertificateAfterCompletion({
      session,
      course,
      completedLessons: progress.completedLessons,
    });
  } catch (error) {
    console.error(
      "Automatic certificate issuance failed:",
      error instanceof Error ? error.message : "unknown error",
    );
  }
}

function toProgressDTO(
  row: LeanLessonProgress,
  progress: LearnerProgressDTO,
): LessonProgressDTO {
  return {
    lessonId: String(row.lessonId),
    lastPositionMs: row.lastPositionMs,
    completed: row.completedAt !== null,
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    beat: row.beat,
    progress,
  };
}

/** Reads the row again after a race or a rejected stale heartbeat. */
async function currentRow(userId: string, courseId: LeanLessonProgress["courseId"], lessonId: string) {
  return LessonProgress.findOne({ userId, courseId, lessonId }).lean<LeanLessonProgress>();
}

/**
 * Applies one playback heartbeat. A stale beat can never move the learner
 * backwards; completion is derived here from the reported position.
 */
export async function saveLessonProgress(
  session: AppSession,
  courseId: string,
  lessonId: string,
  input: LessonProgressInput,
): Promise<LessonProgressDTO> {
  const context = await loadLessonContext(session, courseId, lessonId);
  assertProgressTracked(context);

  const userId = session.user.id;
  const positionMs = clampPosition(input.positionMs, input.durationMs);
  const completedNow =
    input.completed === true || isCompleteAt(positionMs, input.durationMs);

  let row: LeanLessonProgress | null = null;

  try {
    row = await LessonProgress.findOneAndUpdate(
      {
        userId,
        courseId: context.course._id,
        lessonId: context.lesson._id,
        $or: [{ beat: { $lt: input.beat } }, { beat: { $exists: false } }],
      },
      {
        $set: {
          lastPositionMs: positionMs,
          durationMs: input.durationMs,
          beat: input.beat,
        },
        $setOnInsert: { completedAt: null },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean<LeanLessonProgress>();
  } catch (error) {
    // Losing the unique-index race means another request already wrote a
    // newer beat; the stored row wins.
    if (!isDuplicateKey(error)) throw error;
  }

  if (!row) {
    row = await currentRow(userId, context.course._id, String(context.lesson._id));
  }

  if (!row) {
    throw new AppError(
      500,
      "PROGRESS_WRITE_FAILED",
      "Could not save your progress.",
    );
  }

  if (completedNow && row.completedAt === null) {
    row =
      (await LessonProgress.findOneAndUpdate(
        { _id: row._id, completedAt: null },
        { $set: { completedAt: new Date() } },
        { new: true },
      ).lean<LeanLessonProgress>()) ?? row;
  }

  await touchEnrollment(userId, context.course._id, String(context.lesson._id));

  const totalLessons = context.course.sections.reduce(
    (total, section) => total + section.lessons.length,
    0,
  );
  const progress = await courseProgressFor(userId, context.course._id, totalLessons);

  // Only the request that completes the final lesson needs to try issuing.
  if (completedNow) {
    await tryIssueCertificate(session, context.course, progress);
  }

  return toProgressDTO(row, progress);
}

/** Manual "mark complete"; idempotent and safe to retry. */
export async function markLessonComplete(
  session: AppSession,
  courseId: string,
  lessonId: string,
): Promise<LessonProgressDTO> {
  const context = await loadLessonContext(session, courseId, lessonId);
  assertProgressTracked(context);

  const userId = session.user.id;

  let row = await currentRow(userId, context.course._id, String(context.lesson._id));

  if (!row) {
    try {
      const created = await LessonProgress.create({
        userId,
        courseId: context.course._id,
        lessonId: context.lesson._id,
        completedAt: new Date(),
      });
      row = created.toObject() as LeanLessonProgress;
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;
      row = await currentRow(
        userId,
        context.course._id,
        String(context.lesson._id),
      );
    }
  }

  if (!row) {
    throw new AppError(
      500,
      "PROGRESS_WRITE_FAILED",
      "Could not save your progress.",
    );
  }

  if (row.completedAt === null) {
    row =
      (await LessonProgress.findOneAndUpdate(
        { _id: row._id, completedAt: null },
        { $set: { completedAt: new Date() } },
        { new: true },
      ).lean<LeanLessonProgress>()) ?? row;
  }

  await touchEnrollment(userId, context.course._id, String(context.lesson._id));

  const totalLessons = context.course.sections.reduce(
    (total, section) => total + section.lessons.length,
    0,
  );
  const progress = await courseProgressFor(userId, context.course._id, totalLessons);

  await tryIssueCertificate(session, context.course, progress);

  return toProgressDTO(row, progress);
}
