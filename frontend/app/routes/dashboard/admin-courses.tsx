import type { Route } from "./+types/admin-courses";
import { CourseFilters } from "@/components/globals/course-filters";
import { CourseList, toCourseRow } from "@/components/globals/course-list";
import { Pagination } from "@/components/globals/pagination";
import { AdminSkeleton } from "@/components/admin/admin-states";
import type { CourseListQuery } from "@/lib/api/courses";
import { useAdminCourses } from "@/lib/hooks/use-admin";
import { useCourseListParams } from "@/lib/hooks/use-course-list-params";
import { useSessionUser } from "@/lib/session";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "in_review", label: "Needs review" },
  { value: "draft", label: "Draft" },
  { value: "rejected", label: "Changes requested" },
  { value: "published", label: "Published" },
];

const PAGE_SIZE = 10;

export function meta({}: Route.MetaArgs) {
  return [
    { title: "All courses · Lumina" },
    {
      name: "description",
      content: "Browse, search and filter every course on the platform.",
    },
  ];
}

export default function AdminCoursesPage() {
  const { user } = useSessionUser();
  const list = useCourseListParams();
  const query: CourseListQuery = {
    q: list.q || undefined,
    status: list.status,
    pricing: list.pricing,
    page: list.page,
    pageSize: PAGE_SIZE,
  };
  const coursesQuery = useAdminCourses({
    query,
    enabled: Boolean(user?.id),
  });

  if (!user) {
    return <AdminSkeleton />;
  }

  const data = coursesQuery.data;
  const rows = (data?.items ?? []).map((course) => ({
    ...toCourseRow(course),
    date: course.submittedAt ?? course.updatedAt,
    dateLabel: course.submittedAt ? "Submitted" : "Updated",
  }));

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-violet-300">
          Catalog
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
          All courses
        </h1>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-400">
          Every course on the platform. Filter to what needs review, or search
          for a title.
        </p>
        {data ? (
          <p className="mt-2 text-xs text-slate-500">
            {data.total} {data.total === 1 ? "course" : "courses"} match these
            filters.
          </p>
        ) : null}
      </header>

      <CourseFilters
        tone="dark"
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

      <section className="rounded-[28px] border border-white/10 bg-white/[0.04] p-4 shadow-lg shadow-black/20 sm:p-6">
        <CourseList
          tone="dark"
          rows={rows}
          isPending={coursesQuery.isPending}
          error={coursesQuery.error}
          onRetry={() => void coursesQuery.refetch()}
          hrefFor={(courseId) => `/dashboard/admin/courses/${courseId}`}
          emptyTitle={
            list.hasFilters ? "No courses match these filters" : "No courses yet"
          }
          emptyHint={
            list.hasFilters
              ? "Try a different search, or clear the filters to see everything."
              : "Courses appear here as soon as an instructor saves a draft."
          }
        />

        {data ? (
          <Pagination
            tone="dark"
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
