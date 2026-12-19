import type { Types } from "mongoose";
import type {
  CourseLevel,
  CoursePricing,
  CourseStatus,
} from "../lib/course-dto.js";
import type { EarningsTrendRow } from "../lib/earnings-trend.js";
import { Course } from "../models/course.model.js";
import { CourseComment } from "../models/course-comment.model.js";
import { CourseRating } from "../models/course-rating.model.js";
import { Enrollment } from "../models/enrollment.model.js";
import { LessonProgress } from "../models/lesson-progress.model.js";
import {
  loadPurchaseStats,
  type PurchaseSummaryRow,
} from "./instructor-analytics-purchases.js";

export type OwnedCourseRow = {
  _id: Types.ObjectId;
  title: string;
  status: CourseStatus;
  level: CourseLevel;
  pricing: CoursePricing;
  lessonCount: number;
};

export type EnrollmentStats = {
  byCourse: {
    _id: Types.ObjectId;
    count: number;
    lastEnrollmentAt: Date | null;
  }[];
  learners: { total: number }[];
};

export type CompletionRow = { _id: Types.ObjectId; completedLearners: number };

export type RatingBucketRow = {
  _id: { courseId: Types.ObjectId; value: number };
  count: number;
};

export type CommentCountRow = { _id: Types.ObjectId; count: number };

export type CourseActivityRows = {
  enrollmentStats: EnrollmentStats;
  completions: CompletionRow[];
  ratingRows: RatingBucketRow[];
  commentRows: CommentCountRow[];
  purchases: PurchaseSummaryRow[];
  earningsTrend: EarningsTrendRow[];
};

/**
 * Owned courses with their computed lesson count, projected server-side so
 * lesson content never leaves Mongo for an analytics request.
 */
export async function loadOwnedCourses(instructorId: string) {
  return Course.aggregate<OwnedCourseRow>([
    { $match: { instructorId } },
    {
      $project: {
        _id: 1,
        title: 1,
        status: 1,
        level: 1,
        pricing: 1,
        lessonCount: {
          $sum: {
            $map: {
              input: "$sections",
              as: "section",
              in: { $size: "$$section.lessons" },
            },
          },
        },
      },
    },
  ]);
}

/**
 * Batched activity for a set of owned course ids: enrollment totals and
 * distinct learners, per-course completions, rating buckets and comment
 * counts. Each pipeline starts by matching only those course ids.
 */
export async function loadCourseActivity(
  courseIds: Types.ObjectId[],
): Promise<CourseActivityRows> {
  const [
    enrollmentStats,
    completions,
    ratingRows,
    commentRows,
    purchaseStats,
  ] = await Promise.all([
      Enrollment.aggregate<EnrollmentStats>([
        { $match: { courseId: { $in: courseIds } } },
        {
          $facet: {
            byCourse: [
              {
                $group: {
                  _id: "$courseId",
                  count: { $sum: 1 },
                  lastEnrollmentAt: { $max: "$createdAt" },
                },
              },
            ],
            learners: [{ $group: { _id: "$userId" } }, { $count: "total" }],
          },
        },
      ]),
      LessonProgress.aggregate<CompletionRow>([
        {
          $match: {
            courseId: { $in: courseIds },
            completedAt: { $ne: null },
          },
        },
        {
          $group: {
            _id: { courseId: "$courseId", userId: "$userId" },
            completedLessons: { $sum: 1 },
          },
        },
        {
          $lookup: {
            from: Course.collection.name,
            let: { courseId: "$_id.courseId" },
            pipeline: [
              { $match: { $expr: { $eq: ["$_id", "$$courseId"] } } },
              {
                $project: {
                  _id: 0,
                  lessonCount: {
                    $sum: {
                      $map: {
                        input: "$sections",
                        as: "section",
                        in: { $size: "$$section.lessons" },
                      },
                    },
                  },
                },
              },
            ],
            as: "course",
          },
        },
        { $unwind: "$course" },
        {
          $match: {
            "course.lessonCount": { $gt: 0 },
            $expr: { $gte: ["$completedLessons", "$course.lessonCount"] },
          },
        },
        {
          $group: {
            _id: "$_id.courseId",
            completedLearners: { $sum: 1 },
          },
        },
      ]),
      CourseRating.aggregate<RatingBucketRow>([
        { $match: { courseId: { $in: courseIds } } },
        {
          $group: {
            _id: { courseId: "$courseId", value: "$value" },
            count: { $sum: 1 },
          },
        },
      ]),
      CourseComment.aggregate<CommentCountRow>([
        { $match: { courseId: { $in: courseIds } } },
        { $group: { _id: "$courseId", count: { $sum: 1 } } },
      ]),
      loadPurchaseStats(courseIds),
    ]);

  return {
    enrollmentStats: enrollmentStats[0] ?? { byCourse: [], learners: [] },
    completions,
    ratingRows,
    commentRows,
    purchases: purchaseStats.byCourse,
    earningsTrend: purchaseStats.byMonth,
  };
}
