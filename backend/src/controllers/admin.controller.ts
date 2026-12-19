import type { NextFunction, Request, Response } from "express";
import { getSession } from "../middlewares/auth.js";
import { AppError } from "../middlewares/error.js";
import { courseListQueryFrom } from "./course-query.js";
import {
  approveCourse,
  getAdminOverview,
  getCourseForReview,
  listAllCourses,
  listReviewQueue,
  rejectCourse,
} from "../services/admin.service.js";
import { listAdminAuditLogs } from "../services/admin-audit-log.service.js";
import {
  adminAuditLogQuerySchema,
  rejectCourseSchema,
  type AdminAuditLogQuery,
} from "../validators/admin.validator.js";

/** Express 5 types params loosely; a malformed id is simply not found. */
function courseIdFrom(req: Request) {
  const value = req.params.courseId;

  if (typeof value !== "string" || value.length === 0) {
    throw new AppError(404, "COURSE_NOT_FOUND", "This course could not be found.");
  }

  return value;
}

function rejectionReasonFrom(body: unknown) {
  const parsed = rejectCourseSchema.safeParse(body);

  if (!parsed.success) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid review note.",
    );
  }

  return parsed.data.reason;
}

function auditLogQueryFrom(req: Request): AdminAuditLogQuery {
  const parsed = adminAuditLogQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid audit log filters.",
    );
  }

  return parsed.data;
}

/** GET /api/admin/overview — course status counts and instructor totals. */
export async function getOverview(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const overview = await getAdminOverview();
    res.json({ data: overview });
  } catch (error) {
    next(error);
  }
}

/** GET /api/admin/audit-logs — append-only trail of sensitive changes. */
export async function listAuditLogs(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const page = await listAdminAuditLogs(auditLogQueryFrom(req));
    res.json({ data: page });
  } catch (error) {
    next(error);
  }
}

/** GET /api/admin/review-queue — courses waiting for review, oldest first. */
export async function getReviewQueue(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const courses = await listReviewQueue();
    res.json({ data: courses });
  } catch (error) {
    next(error);
  }
}

/** GET /api/admin/courses — every course, filtered and paged. */
export async function listCourses(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const courses = await listAllCourses(courseListQueryFrom(req));
    res.json({ data: courses });
  } catch (error) {
    next(error);
  }
}

/** GET /api/admin/courses/:courseId — full course for a staff review. */
export async function getCourse(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const course = await getCourseForReview(courseIdFrom(req));
    res.json({ data: course });
  } catch (error) {
    next(error);
  }
}

/** POST /api/admin/courses/:courseId/approve — publishes the submission. */
export async function approve(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const session = getSession(res);
    const course = await approveCourse({
      adminId: session.user.id,
      courseId: courseIdFrom(req),
    });
    res.json({ data: course });
  } catch (error) {
    next(error);
  }
}

/** POST /api/admin/courses/:courseId/reject — sends it back with a reason. */
export async function reject(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const session = getSession(res);
    const course = await rejectCourse({
      adminId: session.user.id,
      courseId: courseIdFrom(req),
      reason: rejectionReasonFrom(req.body),
    });
    res.json({ data: course });
  } catch (error) {
    next(error);
  }
}
