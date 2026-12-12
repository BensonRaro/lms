import type { NextFunction, Request, Response } from "express";
import { getSession, readOptionalSession } from "../middlewares/auth.js";
import { AppError } from "../middlewares/error.js";
import {
  enrollInFreeCourse,
  getLearnerCourse,
} from "../services/learner-course.service.js";
import {
  markLessonComplete,
  saveLessonProgress,
} from "../services/lesson-progress.service.js";
import { startCourseCheckout } from "../services/checkout.service.js";
import { lessonProgressSchema } from "../validators/learning.validator.js";

function paramFrom(req: Request, name: "courseId" | "lessonId") {
  const value = req.params[name];

  if (typeof value !== "string" || value.length === 0) {
    throw new AppError(404, "NOT_FOUND", "This page could not be found.");
  }

  return value;
}

/** GET /api/courses/:courseId/learn — course page for guests and learners. */
export async function getCourse(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const session = await readOptionalSession(req);
    const data = await getLearnerCourse(session, paramFrom(req, "courseId"));
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

/** POST /api/courses/:courseId/enroll — free courses only, idempotent. */
export async function enroll(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const data = await enrollInFreeCourse(
      getSession(res),
      paramFrom(req, "courseId"),
    );
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

/** POST /api/courses/:courseId/checkout — hosted Stripe Checkout for paid courses. */
export async function startCheckout(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const data = await startCourseCheckout(
      getSession(res),
      paramFrom(req, "courseId"),
    );
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

/** PUT /api/courses/:courseId/lessons/:lessonId/progress — heartbeat. */export async function saveProgress(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const parsed = lessonProgressSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid progress.",
      );
    }

    const data = await saveLessonProgress(
      getSession(res),
      paramFrom(req, "courseId"),
      paramFrom(req, "lessonId"),
      parsed.data,
    );
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

/** POST /api/courses/:courseId/lessons/:lessonId/complete — manual complete. */
export async function completeLesson(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const data = await markLessonComplete(
      getSession(res),
      paramFrom(req, "courseId"),
      paramFrom(req, "lessonId"),
    );
    res.json({ data });
  } catch (error) {
    next(error);
  }
}
