import mongoose from "mongoose";
import { writeAuditLog } from "../lib/audit-log.js";
import {
  toAdminCourseSummaryDTO,
  toCourseDTO,
  type AdminCourseSummaryDTO,
  type CourseDTO,
  type LeanCourse,
} from "../lib/course-dto.js";
import {
  courseListFilter,
  pageWindow,
  type CoursePage,
} from "../lib/course-query.js";
import { AppError } from "../middlewares/error.js";
import { Course } from "../models/course.model.js";
import { InstructorProfile } from "../models/instructor-profile.model.js";
import type { CourseListQuery } from "../validators/course-list.validator.js";
import { toCourseObjectId } from "./course-fields.js";

export type AdminOverviewDTO = {
  courses: {
    total: number;
    draft: number;
    inReview: number;
    published: number;
    rejected: number;
  };
  /** Onboarded teaching profiles, not every account with a staff role. */
  instructors: number;
};

/**
 * Read-only counts for the admin console. Aggregations only, so the dashboard
 * never loads full course documents just to show numbers.
 */
export async function getAdminOverview(): Promise<AdminOverviewDTO> {
  const [total, draft, inReview, published, rejected, instructors] =
    await Promise.all([
      Course.countDocuments(),
      Course.countDocuments({ status: "draft" }),
      Course.countDocuments({ status: "in_review" }),
      Course.countDocuments({ status: "published" }),
      Course.countDocuments({ status: "rejected" }),
      InstructorProfile.countDocuments(),
    ]);

  return {
    courses: { total, draft, inReview, published, rejected },
    instructors,
  };
}

/**
 * Courses waiting for a decision, oldest submission first so nothing starves.
 * This is the triage list; each row opens the full review page.
 */
export async function listReviewQueue(
  limit = 50,
): Promise<AdminCourseSummaryDTO[]> {
  const docs = await Course.find({ status: "in_review" })
    .sort({ submittedAt: 1 })
    .limit(limit)
    .lean<LeanCourse[]>();

  return docs.map(toAdminCourseSummaryDTO);
}

/**
 * Every course on the platform, filtered and paged for the admin catalog.
 * Newest activity first, so recently edited submissions surface naturally.
 */
export async function listAllCourses(
  query: CourseListQuery,
): Promise<CoursePage<AdminCourseSummaryDTO>> {
  const filter = courseListFilter(query);
  const { skip, limit } = pageWindow(query);

  const [docs, total] = await Promise.all([
    Course.find(filter)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean<LeanCourse[]>(),
    Course.countDocuments(filter),
  ]);

  return {
    items: docs.map(toAdminCourseSummaryDTO),
    total,
    page: query.page,
    pageSize: query.pageSize,
  };
}

/**
 * Full course for a staff view, whatever its status. The admin catalog links
 * drafts and decided courses too, so every row opens something readable.
 */
export async function getCourseForReview(
  courseId: string,
): Promise<CourseDTO> {
  const doc = await Course.findById(
    toCourseObjectId(courseId),
  ).lean<LeanCourse>();

  if (!doc) {
    throw new AppError(404, "COURSE_NOT_FOUND", "This course could not be found.");
  }

  return toCourseDTO(doc);
}

/**
 * Moves one submission out of `in_review` and audits the decision in the same
 * transaction. The status filter makes the transition atomic: two admins
 * acting at once can only produce one decision.
 */
async function decide(params: {
  adminId: string;
  courseId: string;
  status: "published" | "rejected";
  reason: string | null;
}): Promise<CourseDTO> {
  const { adminId, courseId, status, reason } = params;
  const _id = toCourseObjectId(courseId);
  const session = await mongoose.startSession();

  try {
    let result: LeanCourse | null = null;

    await session.withTransaction(async () => {
      const updated = await Course.findOneAndUpdate(
        { _id, status: "in_review" },
        { $set: { status, rejectionReason: reason, reviewedAt: new Date() } },
        { new: true, session },
      ).lean<LeanCourse>();

      if (!updated) {
        throw new AppError(
          409,
          "COURSE_NOT_IN_REVIEW",
          "This course is not waiting for review.",
        );
      }

      result = updated;

      await writeAuditLog(
        {
          actorId: adminId,
          action:
            status === "published" ? "course.approved" : "course.rejected",
          targetType: "course",
          targetId: String(_id),
          metadata: {
            title: updated.title,
            ...(reason ? { reason } : {}),
          },
        },
        session,
      );
    });

    if (!result) {
      throw new AppError(
        500,
        "COURSE_WRITE_FAILED",
        "Could not record the review decision.",
      );
    }

    return toCourseDTO(result);
  } finally {
    await session.endSession();
  }
}

/** Publishes a submission. */
export function approveCourse(params: {
  adminId: string;
  courseId: string;
}): Promise<CourseDTO> {
  return decide({ ...params, status: "published", reason: null });
}

/** Sends a submission back with the reason the instructor needs to act on. */
export function rejectCourse(params: {
  adminId: string;
  courseId: string;
  reason: string;
}): Promise<CourseDTO> {
  return decide({ ...params, status: "rejected", reason: params.reason });
}
