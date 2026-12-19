import type { NextFunction, Request, Response } from "express";
import { getSession, readOptionalSession } from "../middlewares/auth.js";
import { AppError } from "../middlewares/error.js";
import {
  addCourseComment,
  getCourseReviews,
  saveCourseRating,
} from "../services/review.service.js";
import { listReviewsForInstructor } from "../services/instructor-review.service.js";
import {
  commentSchema,
  instructorReviewsQuerySchema,
  ratingSchema,
  reviewListQuerySchema,
} from "../validators/review.validator.js";

function courseIdFrom(req: Request) {
  const value = req.params.courseId;

  if (typeof value !== "string" || value.length === 0) {
    throw new AppError(404, "NOT_FOUND", "This page could not be found.");
  }

  return value;
}

function validationMessage(error: { issues: { message?: string }[] }, fallback: string) {
  return error.issues[0]?.message ?? fallback;
}

/** GET /api/courses/:courseId/reviews — public summary, comments and my rating. */
export async function listReviews(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const parsed = reviewListQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        validationMessage(parsed.error, "Invalid review filters."),
      );
    }

    const session = await readOptionalSession(req);
    const data = await getCourseReviews(
      session,
      courseIdFrom(req),
      parsed.data,
    );
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

/** PUT /api/courses/:courseId/reviews/rating — one rating per learner. */
export async function rateCourse(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const parsed = ratingSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        validationMessage(parsed.error, "Choose a rating between 1 and 5."),
      );
    }

    const data = await saveCourseRating(
      getSession(res),
      courseIdFrom(req),
      parsed.data,
    );
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

/** POST /api/courses/:courseId/reviews/comments — append a comment. */
export async function commentOnCourse(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const parsed = commentSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        validationMessage(parsed.error, "Write a comment before posting."),
      );
    }

    const data = await addCourseComment(
      getSession(res),
      courseIdFrom(req),
      parsed.data,
    );
    res.status(201).json({ data });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/instructors/reviews — ratings and comments across the caller's own
 * courses, newest first, with aggregate totals.
 */
export async function listInstructorReviews(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const parsed = instructorReviewsQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        validationMessage(parsed.error, "Invalid feedback filters."),
      );
    }

    const session = getSession(res);
    const data = await listReviewsForInstructor(
      session.user.id,
      parsed.data,
    );
    res.json({ data });
  } catch (error) {
    next(error);
  }
}
