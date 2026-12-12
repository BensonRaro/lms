import type { Request } from "express";
import { AppError } from "../middlewares/error.js";
import {
  courseCatalogQuerySchema,
  courseListQuerySchema,
  topRatedQuerySchema,
  type CourseCatalogQuery,
  type CourseListQuery,
  type TopRatedQuery,
} from "../validators/course-list.validator.js";

/** Parses the shared course-list query string; malformed filters are a 400. */
export function courseListQueryFrom(req: Request): CourseListQuery {
  const parsed = courseListQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid course filters.",
    );
  }

  return parsed.data;
}

/** Parses the public catalog filters; unknown facets are rejected. */
export function courseCatalogQueryFrom(req: Request): CourseCatalogQuery {
  const parsed = courseCatalogQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid course filters.",
    );
  }

  return parsed.data;
}

/** Parses the top-rated list size; anything outside 1–24 is a 400. */
export function topRatedQueryFrom(req: Request): TopRatedQuery {
  const parsed = topRatedQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid list size.",
    );
  }

  return parsed.data;
}
