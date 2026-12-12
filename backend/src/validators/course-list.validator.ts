import { z } from "zod";
import { EXPERTISE_TOPICS } from "./instructor.validator.js";

/** Filters shared by the instructor course list and the admin catalog. */
export const COURSE_STATUS_FILTERS = [
  "all",
  "draft",
  "in_review",
  "published",
  "rejected",
] as const;

export const COURSE_PRICING_FILTERS = ["all", "free", "paid"] as const;

export const COURSE_LEVEL_FILTERS = [
  "all",
  "beginner",
  "intermediate",
  "advanced",
] as const;

export const COURSE_CATALOG_SORTS = [
  "newest",
  "price-asc",
  "price-desc",
  "title",
] as const;

/**
 * Query string for both course lists. Values arrive as strings, so numbers are
 * coerced; unknown keys are rejected like every other input. `pageSize` is
 * capped so one request can never load the whole catalog.
 */
export const courseListQuerySchema = z
  .object({
    q: z.string().trim().max(100).optional(),
    status: z.enum(COURSE_STATUS_FILTERS).default("all"),
    pricing: z.enum(COURSE_PRICING_FILTERS).default("all"),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(10),
  })
  .strict();

export type CourseListQuery = z.infer<typeof courseListQuerySchema>;

/**
 * Public catalog query. Status is deliberately absent: the endpoint only ever
 * returns published courses, so a caller can't ask for drafts.
 */
export const courseCatalogQuerySchema = z
  .object({
    q: z.string().trim().max(100).optional(),
    category: z.enum(EXPERTISE_TOPICS).optional(),
    level: z.enum(COURSE_LEVEL_FILTERS).default("all"),
    pricing: z.enum(COURSE_PRICING_FILTERS).default("all"),
    sort: z.enum(COURSE_CATALOG_SORTS).default("newest"),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(24).default(12),
  })
  .strict();

export type CourseCatalogQuery = z.infer<typeof courseCatalogQuerySchema>;
export type CourseCatalogSort = (typeof COURSE_CATALOG_SORTS)[number];
export type CourseLevelFilter = (typeof COURSE_LEVEL_FILTERS)[number];

/** The home page asks for a short, fixed-size list of its best-rated courses. */
export const TOP_RATED_LIMIT_DEFAULT = 10;
export const TOP_RATED_LIMIT_MAX = 24;

export const topRatedQuerySchema = z
  .object({
    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(TOP_RATED_LIMIT_MAX)
      .default(TOP_RATED_LIMIT_DEFAULT),
  })
  .strict();

export type TopRatedQuery = z.infer<typeof topRatedQuerySchema>;
