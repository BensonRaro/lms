import { Link } from "react-router";
import { HiOutlineBookOpen } from "react-icons/hi";
import { CourseStatusBadge } from "@/components/instructor/course-status-badge";
import { ReviewStars } from "@/components/globals/review-stars";
import type { InstructorCourseAnalytics } from "@/lib/api/instructor-analytics";
import { formatUsd } from "@/lib/api/courses";
import { formatCommentDate } from "@/lib/format-date";

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`;
}

/**
 * One course's performance row on the instructor analytics page: enrollments,
 * completion rate with a visible progress bar, learner ratings/comments, and
 * earnings for non-free courses.
 */
export function CourseAnalyticsItem({
  course,
}: {
  course: InstructorCourseAnalytics;
}) {
  const level = course.level[0].toUpperCase() + course.level.slice(1);

  return (
    <li className="rounded-2xl border border-slate-100 bg-slate-50/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            to={`/dashboard/instructor/courses/${course.courseId}`}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-foreground transition-colors hover:text-primary"
          >
            <HiOutlineBookOpen className="size-4 shrink-0 text-slate-400" />
            <span className="break-words">{course.title}</span>
          </Link>
          <p className="mt-1 text-xs text-slate-500">
            {plural(course.lessonCount, "lesson", "lessons")} · {level} ·{" "}
            {course.pricing === "paid" ? "Paid" : "Free"}
            {course.lastEnrollmentAt
              ? ` · Last enrollment ${formatCommentDate(course.lastEnrollmentAt)}`
              : ""}
          </p>
        </div>
        <CourseStatusBadge status={course.status} />
      </div>

      <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="text-xs font-medium text-slate-500">Enrollments</dt>
          <dd className="mt-1 text-xl font-extrabold tracking-tight text-foreground">
            {course.enrollmentCount}
          </dd>
          <p className="mt-1 text-[11px] text-slate-400">
            {course.enrollmentCount === 0
              ? "No learners yet"
              : plural(course.completedLearners, "learner", "learners") +
                " finished"}
          </p>
        </div>

        <div>
          <dt className="text-xs font-medium text-slate-500">Completion</dt>
          <dd className="mt-1 text-xl font-extrabold tracking-tight text-foreground">
            {course.completionRate}%
          </dd>
          <div
            role="progressbar"
            aria-label={`${course.title} completion rate`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={course.completionRate}
            className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200/80"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-300"
              style={{ width: `${course.completionRate}%` }}
            />
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            {course.completedLearners} of {course.enrollmentCount} finished
          </p>
        </div>

        <div>
          <dt className="text-xs font-medium text-slate-500">Learner rating</dt>
          <dd className="mt-1 flex min-h-7 flex-wrap items-center gap-2">
            {course.ratingCount > 0 ? (
              <>
                <span className="text-xl font-extrabold tracking-tight text-foreground">
                  {course.averageRating.toFixed(1)}
                </span>
                <ReviewStars value={course.averageRating} />
              </>
            ) : (
              <span className="text-sm text-slate-400">No ratings yet</span>
            )}
          </dd>
          <p className="mt-1 text-[11px] text-slate-400">
            {plural(course.ratingCount, "rating", "ratings")} ·{" "}
            {plural(course.commentCount, "comment", "comments")}
          </p>
        </div>

        <div>
          <dt className="text-xs font-medium text-slate-500">Earnings</dt>
          <dd className="mt-1 text-xl font-extrabold tracking-tight text-foreground">
            {course.pricing === "paid"
              ? formatUsd(course.earningsCents)
              : "—"}
          </dd>
          <p className="mt-1 text-[11px] text-slate-400">
            {course.pricing === "free"
              ? "Free course"
              : course.purchaseCount === 0
                ? "No paid enrollments yet"
                : plural(
                    course.purchaseCount,
                    "paid enrollment",
                    "paid enrollments",
                  )}
          </p>
        </div>
      </dl>
    </li>
  );
}
