import type { NextFunction, Request, Response } from "express";
import { getSession, readOptionalSession } from "../middlewares/auth.js";
import { AppError } from "../middlewares/error.js";
import {
  getLearnerLessonVideoUrl,
  getLessonVideoUrl,
} from "../services/video-playback.service.js";
import {
  learnerLessonVideoSchema,
  lessonVideoUrlSchema,
} from "../validators/media.validator.js";

/** POST /api/media/lesson-video-url — signed playback URL for a preview. */
export async function lessonVideoUrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const parsed = lessonVideoUrlSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid video id.",
      );
    }

    const session = getSession(res);
    const data = await getLessonVideoUrl(session, parsed.data.publicId);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/media/learn/lesson-video-url — signed URL for a learner (or a
 * guest watching the free preview). Access is checked against the lesson.
 */
export async function learnerLessonVideoUrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const parsed = learnerLessonVideoSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid lesson.",
      );
    }

    const session = await readOptionalSession(req);
    const data = await getLearnerLessonVideoUrl(
      session,
      parsed.data.courseId,
      parsed.data.lessonId,
    );
    res.json({ data });
  } catch (error) {
    next(error);
  }
}
