import { completionPercent } from "../lib/analytics-math.js";
import {
  buildEarningsTrend,
  EARNINGS_TREND_MONTHS,
} from "../lib/earnings-trend.js";
import type {
  InstructorAnalyticsDTO,
  InstructorAnalyticsSummaryDTO,
  InstructorCourseAnalyticsDTO,
} from "../lib/instructor-analytics-dto.js";
import { summarizeRatings, type RatingBucket } from "../lib/review-summary.js";
import {
  loadCourseActivity,
  loadOwnedCourses,
} from "./instructor-analytics-data.js";

function emptyAnalytics(): InstructorAnalyticsDTO {
  const summary: InstructorAnalyticsSummaryDTO = {
    courseCount: 0,
    publishedCourseCount: 0,
    learnerCount: 0,
    enrollmentCount: 0,
    completionCount: 0,
    completionRate: 0,
    averageRating: 0,
    ratingCount: 0,
    commentCount: 0,
    earningsCents: 0,
    purchaseCount: 0,
    paidCourseCount: 0,
  };

  return {
    summary,
    courses: [],
    earningsTrend: buildEarningsTrend([], EARNINGS_TREND_MONTHS),
  };
}

/**
 * Aggregates the caller's own-course analytics: learners, enrollments,
 * completions, ratings and comments. Every query is narrowed to courses this
 * instructor owns, so another instructor's activity can never be counted, and
 * results are bounded by the instructor's course count.
 */
export async function getAnalyticsForInstructor(
  instructorId: string,
): Promise<InstructorAnalyticsDTO> {
  const owned = await loadOwnedCourses(instructorId);

  if (owned.length === 0) {
    return emptyAnalytics();
  }

  const courseIds = owned.map((course) => course._id);
  const {
    enrollmentStats,
    completions,
    ratingRows,
    commentRows,
    purchases,
    earningsTrend,
  } = await loadCourseActivity(courseIds);

  const enrollmentByCourse = new Map(
    enrollmentStats.byCourse.map((row) => [String(row._id), row]),
  );
  const completedByCourse = new Map(
    completions.map((row) => [String(row._id), row.completedLearners]),
  );
  const commentsByCourse = new Map(
    commentRows.map((row) => [String(row._id), row.count]),
  );
  const purchasesByCourse = new Map(
    purchases.map((row) => [String(row._id), row]),
  );

  const bucketsByCourse = new Map<string, RatingBucket[]>();
  for (const row of ratingRows) {
    const key = String(row._id.courseId);
    const buckets = bucketsByCourse.get(key) ?? [];
    buckets.push({ value: row._id.value, count: row.count });
    bucketsByCourse.set(key, buckets);
  }

  const courses: InstructorCourseAnalyticsDTO[] = owned.map((course) => {
    const courseId = String(course._id);
    const enrollment = enrollmentByCourse.get(courseId);
    const enrollmentCount = enrollment?.count ?? 0;
    const completedLearners = completedByCourse.get(courseId) ?? 0;
    const ratings = summarizeRatings(bucketsByCourse.get(courseId) ?? []);
    const purchase = purchasesByCourse.get(courseId);

    return {
      courseId,
      title: course.title,
      status: course.status,
      level: course.level,
      pricing: course.pricing,
      lessonCount: course.lessonCount,
      enrollmentCount,
      completedLearners,
      completionRate: completionPercent(completedLearners, enrollmentCount),
      averageRating: ratings.average,
      ratingCount: ratings.count,
      commentCount: commentsByCourse.get(courseId) ?? 0,
      earningsCents: purchase?.earningsCents ?? 0,
      purchaseCount: purchase?.purchaseCount ?? 0,
      lastEnrollmentAt: enrollment?.lastEnrollmentAt
        ? enrollment.lastEnrollmentAt.toISOString()
        : null,
    };
  });

  courses.sort(
    (left, right) =>
      right.enrollmentCount - left.enrollmentCount ||
      left.title.localeCompare(right.title),
  );

  const overallRatings = summarizeRatings(
    ratingRows.map((row) => ({ value: row._id.value, count: row.count })),
  );
  const enrollmentCount = courses.reduce(
    (total, course) => total + course.enrollmentCount,
    0,
  );
  const completionCount = courses.reduce(
    (total, course) => total + course.completedLearners,
    0,
  );
  const commentCount = courses.reduce(
    (total, course) => total + course.commentCount,
    0,
  );
  const earningsCents = courses.reduce(
    (total, course) => total + course.earningsCents,
    0,
  );
  const purchaseCount = courses.reduce(
    (total, course) => total + course.purchaseCount,
    0,
  );

  const summary: InstructorAnalyticsSummaryDTO = {
    courseCount: courses.length,
    publishedCourseCount: courses.filter(
      (course) => course.status === "published",
    ).length,
    learnerCount: enrollmentStats.learners[0]?.total ?? 0,
    enrollmentCount,
    completionCount,
    completionRate: completionPercent(completionCount, enrollmentCount),
    averageRating: overallRatings.average,
    ratingCount: overallRatings.count,
    commentCount,
    earningsCents,
    purchaseCount,
    paidCourseCount: courses.filter((course) => course.pricing === "paid")
      .length,
  };

  return {
    summary,
    courses,
    earningsTrend: buildEarningsTrend(earningsTrend),
  };
}
