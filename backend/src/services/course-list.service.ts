import type { FilterQuery } from "mongoose";
import {
  toCourseSummaryDTO,
  type CourseStatus,
  type CourseSummaryDTO,
  type LeanCourse,
} from "../lib/course-dto.js";
import {
  courseListFilter,
  pageWindow,
  type CoursePage,
} from "../lib/course-query.js";
import { Course } from "../models/course.model.js";
import type { CourseListQuery } from "../validators/course-list.validator.js";

export type CourseStatusCounts = Record<CourseStatus, number>;

/**
 * One aggregation instead of four counts. Used for the dashboard checklist
 * and status hints, and never affected by the active list filters.
 */
async function countCoursesByStatus(
  scope: FilterQuery<LeanCourse>,
): Promise<CourseStatusCounts> {
  const rows = await Course.aggregate<{ _id: CourseStatus; count: number }>([
    { $match: scope },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const counts: CourseStatusCounts = {
    draft: 0,
    in_review: 0,
    published: 0,
    rejected: 0,
  };

  for (const row of rows) {
    counts[row._id] = row.count;
  }

  return counts;
}

/**
 * Newest-first page of the caller's courses, filtered by search, status and
 * price. `counts` describes the whole collection so the UI can show progress
 * even while a filter hides most rows.
 */
export async function listMyCourses(
  instructorId: string,
  query: CourseListQuery,
): Promise<CoursePage<CourseSummaryDTO> & { counts: CourseStatusCounts }> {
  const filter = courseListFilter(query, { instructorId });
  const { skip, limit } = pageWindow(query);

  const [docs, total, counts] = await Promise.all([
    Course.find(filter)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean<LeanCourse[]>(),
    Course.countDocuments(filter),
    countCoursesByStatus({ instructorId }),
  ]);

  return {
    items: docs.map(toCourseSummaryDTO),
    total,
    page: query.page,
    pageSize: query.pageSize,
    counts,
  };
}
