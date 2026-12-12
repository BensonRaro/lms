import type { FilterQuery } from "mongoose";
import type { LeanCourse } from "./course-dto.js";
import type {
  CourseCatalogQuery,
  CourseCatalogSort,
  CourseListQuery,
} from "../validators/course-list.validator.js";

/** One page of results plus the totals the UI needs to paginate. */
export type CoursePage<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};

/** Escape user input so a search term can never act as a regex. */
export function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Literal, case-insensitive title/subtitle match shared by both lists. */
function searchFilter(term: string | undefined): FilterQuery<LeanCourse> {
  const trimmed = term?.trim();
  if (!trimmed) return {};

  const pattern = new RegExp(escapeRegex(trimmed), "i");
  return { $or: [{ title: pattern }, { subtitle: pattern }] };
}

/**
 * Turns a validated list query into a Mongo filter. `scope` narrows the set
 * (the caller's own courses, or everything for staff); search matches the
 * title and subtitle as a literal, case-insensitive substring.
 */
export function courseListFilter(
  query: CourseListQuery,
  scope: FilterQuery<LeanCourse> = {},
): FilterQuery<LeanCourse> {
  const filter: FilterQuery<LeanCourse> = { ...scope };

  if (query.status !== "all") filter.status = query.status;
  if (query.pricing !== "all") filter.pricing = query.pricing;

  return { ...filter, ...searchFilter(query.q) };
}

/**
 * Catalog filter: published courses only, then the optional category, level
 * and price facets. There is no status input, so drafts can never leak.
 */
export function courseCatalogFilter(
  query: CourseCatalogQuery,
): FilterQuery<LeanCourse> {
  const filter: FilterQuery<LeanCourse> = { status: "published" };

  if (query.category) filter.category = query.category;
  if (query.level !== "all") filter.level = query.level;
  if (query.pricing !== "all") filter.pricing = query.pricing;

  return { ...filter, ...searchFilter(query.q) };
}

/** Whitelisted sort orders; the client can never send a raw Mongo sort. */
export function courseCatalogSort(
  sort: CourseCatalogSort,
): Record<string, 1 | -1> {
  switch (sort) {
    case "price-asc":
      // Free courses have a null price and sort before paid ones.
      return { priceCents: 1, title: 1 };
    case "price-desc":
      return { priceCents: -1, title: 1 };
    case "title":
      return { title: 1 };
    case "newest":
    default:
      // `reviewedAt` is set when a course is approved.
      return { reviewedAt: -1, updatedAt: -1 };
  }
}

/** Skip/limit pair for the requested page. */
export function pageWindow(query: { page: number; pageSize: number }) {
  return {
    skip: (query.page - 1) * query.pageSize,
    limit: query.pageSize,
  };
}
