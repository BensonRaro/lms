import { Link } from "react-router";
import { HiOutlinePlus } from "react-icons/hi";
import type { Route } from "./+types/courses";
import { CourseFilters } from "@/components/globals/course-filters";
import { CourseList, toCourseRow } from "@/components/globals/course-list";
import { Pagination } from "@/components/globals/pagination";
import { DashboardSkeleton } from "@/components/instructor/dashboard-states";
import type { CourseListQuery } from "@/lib/api/courses";
import { useCourseListParams } from "@/lib/hooks/use-course-list-params";
import { useMyCourses } from "@/lib/hooks/use-courses";
import { useSessionUser } from "@/lib/session";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "draft", label: "Draft" },
  { value: "in_review", label: "In review" },
  { value: "rejected", label: "Changes requested" },
  { value: "published", label: "Published" },
];

const PAGE_SIZE = 10;

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Your courses · Lumina" },
    {
      name: "description",
      content: "Search, filter and manage every course you have written.",
    },
  ];
}

export default function InstructorCoursesPage() {
  // Access is enforced by the dashboard layout; the session only gates queries.
  const { user } = useSessionUser();
  const list = useCourseListParams();
  const query: CourseListQuery = {
    q: list.q || undefined,
    status: list.status,
    pricing: list.pricing,
    page: list.page,
    pageSize: PAGE_SIZE,
  };
  const coursesQuery = useMyCourses({
    userId: user?.id,
    enabled: Boolean(user?.id),
    query,
  });

  if (!user) {
    return <DashboardSkeleton />;
  }

  const data = coursesQuery.data;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Teaching
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">
            Your courses
          </h1>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-500">
            Search and filter everything you have written. Drafts stay private
            until you submit them for review.
          </p>
        </div>
        <Link
          to="/dashboard/instructor/courses/new"
          className="button-3d inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-indigo-600"
        >
          <HiOutlinePlus className="size-4" />
          New course
        </Link>
      </header>

      <CourseFilters
        search={list.search}
        onSearchChange={list.setSearch}
        status={list.status}
        pricing={list.pricing}
        statusOptions={STATUS_OPTIONS}
        onFilterChange={list.setFilter}
        onClear={list.clearFilters}
        hasFilters={list.hasFilters}
        isFetching={coursesQuery.isFetching && !coursesQuery.isPending}
      />

      <section className="rounded-[28px] border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
        <CourseList
          rows={(data?.items ?? []).map(toCourseRow)}
          isPending={coursesQuery.isPending}
          error={coursesQuery.error}
          onRetry={() => void coursesQuery.refetch()}
          hrefFor={(courseId) => `/dashboard/instructor/courses/${courseId}`}
          emptyTitle={
            list.hasFilters ? "No courses match these filters" : "No courses yet"
          }
          emptyHint={
            list.hasFilters
              ? "Try a different search, or clear the filters to see everything."
              : "Start with a title and an outline. You can save a draft at any point and submit it for review when it is ready."
          }
        />

        {data ? (
          <Pagination
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            onPageChange={list.setPage}
          />
        ) : null}
      </section>
    </div>
  );
}
