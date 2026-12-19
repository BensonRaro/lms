import { Link } from "react-router";
import { HiOutlineChartBar, HiOutlineRefresh } from "react-icons/hi";
import { apiErrorMessage } from "@/lib/api/client";
import type { InstructorAnalytics } from "@/lib/api/instructor-analytics";
import { CourseAnalyticsItem } from "./course-analytics-item";

type CourseAnalyticsListProps = {
  data: InstructorAnalytics | undefined;
  isPending: boolean;
  error: unknown;
  onRetry: () => void;
};

/**
 * Per-course performance panel for the analytics page. Shows a loading
 * skeleton, a retryable error, a first-course empty state, or one row per
 * owned course with enrollments, completion and feedback.
 */
export function CourseAnalyticsList({
  data,
  isPending,
  error,
  onRetry,
}: CourseAnalyticsListProps) {
  const courses = data?.courses ?? [];

  return (
    <section className="rounded-[28px] border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
      <div>
        <h2 className="text-lg font-bold tracking-tight text-foreground">
          Course performance
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Sorted by enrollments across all your courses.
        </p>
      </div>

      {isPending ? (
        <div
          aria-busy="true"
          aria-label="Loading course analytics"
          className="mt-5 space-y-4"
        >
          {[0, 1, 2].map((key) => (
            <div
              key={key}
              className="h-32 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      ) : error && !data ? (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-red-100 bg-red-50/70 px-5 py-8 text-center"
        >
          <p className="text-sm font-semibold text-red-800">
            {apiErrorMessage(error, "We couldn't load your analytics.")}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
          >
            <HiOutlineRefresh className="size-4" />
            Try again
          </button>
        </div>
      ) : courses.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-200 px-5 py-10 text-center">
          <HiOutlineChartBar
            aria-hidden
            className="mx-auto size-6 text-slate-400"
          />
          <p className="mt-2 text-sm font-semibold text-foreground">
            No courses to analyze yet
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            Create your first course and publish it. Enrollments, completion and
            ratings will appear here as learners start learning.
          </p>
          <Link
            to="/dashboard/instructor/courses/new"
            className="button-3d mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-indigo-600"
          >
            Create a course
          </Link>
        </div>
      ) : (
        <ul className="mt-5 space-y-4">
          {courses.map((course) => (
            <CourseAnalyticsItem key={course.courseId} course={course} />
          ))}
        </ul>
      )}
    </section>
  );
}
