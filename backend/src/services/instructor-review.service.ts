import type { PipelineStage, Types } from "mongoose";
import { pageWindow } from "../lib/course-query.js";
import type {
  InstructorReviewItemDTO,
  InstructorReviewsDTO,
} from "../lib/review-dto.js";
import { summarizeRatings } from "../lib/review-summary.js";
import type { InstructorReviewsQuery } from "../validators/review.validator.js";
import { Course } from "../models/course.model.js";
import { CourseComment } from "../models/course-comment.model.js";
import { CourseRating } from "../models/course-rating.model.js";

type OwnedCourseRow = {
  _id: Types.ObjectId;
  title: string;
};

type RatingItemRow = {
  id: Types.ObjectId;
  kind: "rating";
  courseId: Types.ObjectId;
  createdAt: Date;
  value: number;
};

type CommentItemRow = {
  id: Types.ObjectId;
  kind: "comment";
  courseId: Types.ObjectId;
  createdAt: Date;
  authorName: string;
  body: string;
};

type ReviewItemRow = RatingItemRow | CommentItemRow;

type UnionPipelineStage = Exclude<
  PipelineStage,
  PipelineStage.Out | PipelineStage.Merge
>;

const ratingStages = (courseIds: Types.ObjectId[]): UnionPipelineStage[] => [
  { $match: { courseId: { $in: courseIds } } },
  {
    $project: {
      _id: 0,
      id: "$_id",
      kind: { $literal: "rating" },
      courseId: 1,
      value: 1,
      createdAt: 1,
    },
  },
];

const commentStages = (courseIds: Types.ObjectId[]): UnionPipelineStage[] => [
  { $match: { courseId: { $in: courseIds } } },
  {
    $project: {
      _id: 0,
      id: "$_id",
      kind: { $literal: "comment" },
      courseId: 1,
      authorName: 1,
      body: 1,
      createdAt: 1,
    },
  },
];

function toItemDTO(
  row: ReviewItemRow,
  titles: Map<string, string>,
): InstructorReviewItemDTO {
  const courseId = String(row.courseId);
  const courseTitle = titles.get(courseId) ?? "Untitled course";

  if (row.kind === "rating") {
    return {
      id: String(row.id),
      kind: "rating",
      courseId,
      courseTitle,
      createdAt: row.createdAt.toISOString(),
      value: row.value,
    };
  }

  return {
    id: String(row.id),
    kind: "comment",
    courseId,
    courseTitle,
    createdAt: row.createdAt.toISOString(),
    authorName: row.authorName,
    body: row.body,
  };
}

/**
 * Merged, newest-first feedback feed for the signed-in instructor. Every query
 * is narrowed to the courses this instructor owns, so another instructor's
 * ratings and comments can never appear. Star ratings are listed without the
 * learner's identity; comments keep the public display name captured at post.
 */
export async function listReviewsForInstructor(
  instructorId: string,
  query: InstructorReviewsQuery,
): Promise<InstructorReviewsDTO> {
  const courses = await Course.find({ instructorId })
    .select("_id title")
    .lean<OwnedCourseRow[]>();
  const courseIds = courses.map((course) => course._id);

  if (courseIds.length === 0) {
    return {
      summary: { average: 0, ratingCount: 0, commentCount: 0 },
      items: [],
      total: 0,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  const { skip, limit } = pageWindow(query);
  const tail: PipelineStage[] = [
    { $sort: { createdAt: -1, id: -1 } },
    { $skip: skip },
    { $limit: limit },
  ];

  const itemsQuery =
    query.kind === "comment"
      ? CourseComment.aggregate<ReviewItemRow>([
          ...commentStages(courseIds),
          ...tail,
        ])
      : query.kind === "rating"
        ? CourseRating.aggregate<ReviewItemRow>([
            ...ratingStages(courseIds),
            ...tail,
          ])
        : CourseRating.aggregate<ReviewItemRow>([
            ...ratingStages(courseIds),
            {
              $unionWith: {
                coll: CourseComment.collection.name,
                pipeline: commentStages(courseIds),
              },
            },
            ...tail,
          ]);

  const [buckets, commentCount, rows] = await Promise.all([
    CourseRating.aggregate<{ _id: number; count: number }>([
      { $match: { courseId: { $in: courseIds } } },
      { $group: { _id: "$value", count: { $sum: 1 } } },
    ]),
    CourseComment.countDocuments({ courseId: { $in: courseIds } }),
    itemsQuery,
  ]);

  const ratingSummary = summarizeRatings(
    buckets.map((bucket) => ({ value: bucket._id, count: bucket.count })),
  );
  const ratingCount = ratingSummary.count;
  const total =
    query.kind === "rating"
      ? ratingCount
      : query.kind === "comment"
        ? commentCount
        : ratingCount + commentCount;

  const titles = new Map(
    courses.map((course) => [String(course._id), course.title]),
  );

  return {
    summary: {
      average: ratingSummary.average,
      ratingCount,
      commentCount,
    },
    items: rows.map((row) => toItemDTO(row, titles)),
    total,
    page: query.page,
    pageSize: query.pageSize,
  };
}
