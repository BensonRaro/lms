import type { Types } from "mongoose";
import {
  toCatalogCourseDTO,
  type CatalogCourseDTO,
  type LeanCatalogCourse,
} from "../lib/course-dto.js";
import {
  courseCatalogFilter,
  courseCatalogSort,
  pageWindow,
  type CoursePage,
} from "../lib/course-query.js";
import { roundRating } from "../lib/review-summary.js";
import { Course } from "../models/course.model.js";
import { CourseRating } from "../models/course-rating.model.js";
import type { CourseCatalogQuery } from "../validators/course-list.validator.js";

/** Fields a public card needs; lesson bodies are never loaded here. */
const CATALOG_PROJECTION =
  "title subtitle category level thumbnail pricing priceCents sections.lessons._id updatedAt";

/** Same fields, as an aggregation `$project`, used when joining ratings. */
const CATALOG_AGGREGATION_PROJECTION = {
  title: 1,
  subtitle: 1,
  category: 1,
  level: 1,
  thumbnail: 1,
  pricing: 1,
  priceCents: 1,
  updatedAt: 1,
  "sections.lessons._id": 1,
};

/**
 * One page of published courses for the public catalog. Only approved courses
 * are visible, and every filter is applied server-side so a client can't
 * widen the result set.
 */
export async function listPublishedCourses(
  query: CourseCatalogQuery,
): Promise<CoursePage<CatalogCourseDTO>> {
  const filter = courseCatalogFilter(query);
  const { skip, limit } = pageWindow(query);

  const [docs, total] = await Promise.all([
    Course.find(filter)
      .sort(courseCatalogSort(query.sort))
      .skip(skip)
      .limit(limit)
      .select(CATALOG_PROJECTION)
      .lean<LeanCatalogCourse[]>(),
    Course.countDocuments(filter),
  ]);

  return {
    items: docs.map((doc) => toCatalogCourseDTO(doc)),
    total,
    page: query.page,
    pageSize: query.pageSize,
  };
}

/** One aggregated course row inside the top-rated pipeline. */
type TopRatedRow = {
  _id: Types.ObjectId;
  average: number;
  count: number;
  course: LeanCatalogCourse;
};

/**
 * The best-rated published courses for the home page. Every rated course is
 * grouped into one mean/count row, ordered by mean then by how many learners
 * backed it, and only then joined back to the published catalog. The limit is
 * applied after the join so an unpublished course can never shorten the list.
 */
export async function listTopRatedCourses(
  limit: number,
): Promise<CatalogCourseDTO[]> {
  const rows = await CourseRating.aggregate<TopRatedRow>([
    {
      $group: {
        _id: "$courseId",
        average: { $avg: "$value" },
        count: { $sum: 1 },
      },
    },
    // A 5.0 from 20 learners beats a 5.0 from one; `_id` keeps ties stable.
    { $sort: { average: -1, count: -1, _id: 1 } },
    {
      $lookup: {
        from: Course.collection.name,
        localField: "_id",
        foreignField: "_id",
        as: "course",
        pipeline: [
          { $match: { status: "published" } },
          { $project: CATALOG_AGGREGATION_PROJECTION },
        ],
      },
    },
    { $unwind: "$course" },
    { $limit: limit },
  ]);

  return rows.map((row) =>
    toCatalogCourseDTO(row.course, {
      average: roundRating(row.average),
      count: row.count,
    }),
  );
}
