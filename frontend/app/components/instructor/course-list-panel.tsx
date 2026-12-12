import { Link } from "react-router";
import { HiOutlinePlus } from "react-icons/hi";
import type { CourseSummary } from "@/lib/api/courses";
import { CourseList, toCourseRow } from "@/components/globals/course-list";

type CourseListPanelProps = {
  courses: CourseSummary[] | undefined;
  isPending: boolean;
  error: unknown;
  onRetry: () => void;
};

/**
 * Compact course list for the instructor dashboard overview: heading, the
 * create action, and the shared rows with their loading/error/empty states.
 */
export function CourseListPanel({
  courses,
  isPending,
  error,
  onRetry,
}: CourseListPanelProps) {
  return (
    <section className="rounded-[28px] border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            Your courses
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Drafts and submissions, most recently updated first.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/dashboard/instructor/courses"
            className="text-sm font-semibold text-primary hover:underline"
          >
            View all
          </Link>
          <Link
            to="/dashboard/instructor/courses/new"
            className="button-3d inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-indigo-600"
          >
            <HiOutlinePlus className="size-4" />
            New course
          </Link>
        </div>
      </div>

      <div className="mt-6">
        <CourseList
          rows={(courses ?? []).map(toCourseRow)}
          isPending={isPending}
          error={error}
          onRetry={onRetry}
          hrefFor={(courseId) => `/dashboard/instructor/courses/${courseId}`}
          emptyTitle="No courses yet"
          emptyHint="Start with a title and an outline. You can save a draft at any point and submit it for review when it is ready."
        />
      </div>
    </section>
  );
}
