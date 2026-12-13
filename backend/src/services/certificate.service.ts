import type { Types } from "mongoose";
import {
  toCertificateDTO,
  type CertificateDTO,
  type LeanCertificate,
} from "../lib/certificate-dto.js";
import {
  generateCertificateNumber,
  isCertificateNumber,
} from "../lib/certificate-number.js";
import { countLessons, type LeanCourse } from "../lib/course-dto.js";
import { isCourseComplete } from "../lib/learning-progress.js";
import type { AppSession } from "../middlewares/auth.js";
import { AppError } from "../middlewares/error.js";
import { Certificate } from "../models/certificate.model.js";
import { Course } from "../models/course.model.js";
import { Enrollment } from "../models/enrollment.model.js";
import { LessonProgress } from "../models/lesson-progress.model.js";
import { toCourseObjectId } from "./course-fields.js";

/** Enough retries to survive a number collision without masking a real failure. */
const MAX_NUMBER_ATTEMPTS = 6;

function isDuplicateKey(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: number }).code === 11000
  );
}

/** The name printed on the certificate, always from the session, never input. */
function learnerDisplayName(session: AppSession) {
  const name = session.user.name?.trim();
  if (name) return name;
  return session.user.email?.trim() || "Lumina learner";
}

function findCertificate(userId: string, courseId: LeanCourse["_id"]) {
  return Certificate.findOne({ userId, courseId }).lean<LeanCertificate>();
}

async function createCertificate(input: {
  userId: string;
  courseId: Types.ObjectId;
  learnerName: string;
  courseTitle: string;
  lessonCount: number;
}): Promise<LeanCertificate> {
  for (let attempt = 0; attempt < MAX_NUMBER_ATTEMPTS; attempt += 1) {
    try {
      const created = await Certificate.create({
        ...input,
        certificateNumber: generateCertificateNumber(),
        issuedAt: new Date(),
      });
      return created.toObject() as LeanCertificate;
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;

      // A concurrent request may have won the one-per-course race; return it.
      const existing = await findCertificate(input.userId, input.courseId);
      if (existing) return existing;

      // Otherwise the generated number collided; try another one.
    }
  }

  throw new AppError(
    500,
    "CERTIFICATE_FAILED",
    "Could not generate your certificate. Please try again.",
  );
}

async function completedLessonCount(
  userId: string,
  courseId: LeanCourse["_id"],
  lessonIds: Types.ObjectId[],
) {
  if (lessonIds.length === 0) return 0;

  return LessonProgress.countDocuments({
    userId,
    courseId,
    lessonId: { $in: lessonIds },
    completedAt: { $ne: null },
  });
}

/** The certificate already earned for this course, if any. */
export async function getCourseCertificate(
  userId: string,
  courseId: LeanCourse["_id"],
): Promise<CertificateDTO | null> {
  const doc = await findCertificate(userId, courseId);
  return doc ? toCertificateDTO(doc) : null;
}

/**
 * Issues a learner's certificate once they have completed every lesson. Safe to
 * call repeatedly: the unique `{ userId, courseId }` index returns the one
 * existing certificate instead of creating another.
 */
export async function issueCertificate(
  session: AppSession,
  courseId: string,
): Promise<CertificateDTO> {
  const _id = toCourseObjectId(courseId);
  const course = await Course.findById(_id).lean<LeanCourse>();

  if (!course) {
    throw new AppError(
      404,
      "COURSE_NOT_FOUND",
      "This course could not be found.",
    );
  }

  const userId = session.user.id;
  const enrolled = await Enrollment.exists({ userId, courseId: _id });

  if (!enrolled) {
    throw new AppError(
      403,
      "ENROLLMENT_REQUIRED",
      "Enroll in this course to earn its certificate.",
    );
  }

  const existing = await findCertificate(userId, _id);
  if (existing) return toCertificateDTO(existing);

  const lessonCount = countLessons(course.sections);
  const lessonIds = course.sections.flatMap((section) =>
    section.lessons.map((lesson) => lesson._id),
  );
  const completed = await completedLessonCount(userId, _id, lessonIds);

  if (!isCourseComplete(lessonCount, completed)) {
    throw new AppError(
      409,
      "COURSE_NOT_COMPLETED",
      "Finish every lesson in this course to earn your certificate.",
    );
  }

  const created = await createCertificate({
    userId,
    courseId: _id,
    learnerName: learnerDisplayName(session),
    courseTitle: course.title,
    lessonCount,
  });

  return toCertificateDTO(created);
}

/**
 * Best-effort issuance after the final lesson is marked complete. The course
 * page's button covers any request where this attempt could not run.
 */
export async function ensureCertificateAfterCompletion(params: {
  session: AppSession;
  course: LeanCourse;
  completedLessons: number;
}): Promise<CertificateDTO | null> {
  const lessonCount = countLessons(params.course.sections);

  if (!isCourseComplete(lessonCount, params.completedLessons)) return null;

  const userId = params.session.user.id;
  const existing = await findCertificate(userId, params.course._id);
  if (existing) return toCertificateDTO(existing);

  const created = await createCertificate({
    userId,
    courseId: params.course._id,
    learnerName: learnerDisplayName(params.session),
    courseTitle: params.course.title,
    lessonCount,
  });

  return toCertificateDTO(created);
}

/** One certificate by its printed number, scoped to the signed-in learner. */
export async function getLearnerCertificate(
  session: AppSession,
  certificateNumber: string,
): Promise<CertificateDTO> {
  if (!isCertificateNumber(certificateNumber)) {
    throw new AppError(
      404,
      "CERTIFICATE_NOT_FOUND",
      "This certificate could not be found.",
    );
  }

  const doc = await Certificate.findOne({
    certificateNumber,
    userId: session.user.id,
  }).lean<LeanCertificate>();

  if (!doc) {
    throw new AppError(
      404,
      "CERTIFICATE_NOT_FOUND",
      "This certificate could not be found.",
    );
  }

  return toCertificateDTO(doc);
}
