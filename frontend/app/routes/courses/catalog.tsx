import type { Route } from "./+types/catalog";
import { HiOutlineBookOpen, HiOutlineRefresh } from "react-icons/hi";
import { SiteHeader } from "@/components/globals/site-header";
import {
  CourseCard,
  CourseCardSkeleton,
} from "@/components/globals/course-card";
import { Pagination } from "@/components/globals/pagination";
import { apiErrorMessage } from "@/lib/api/client";
import type { CourseCatalogQuery } from "@/lib/api/courses";
import { useCourseCatalog } from "@/lib/hooks/use-courses";
import { useCatalogParams } from "@/lib/hooks/use-catalog-params";
import { CatalogFilters } from "./components/catalog-filters";

const PAGE_SIZE = 12;

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Browse courses · Lumina" },
    {
      name: "description",
      content:
        "Browse published video courses by topic, level and price. Every course pairs lessons with written tutorials you can keep.",
    },
  ];
}

export default function CourseCatalogPage() {
  const params = useCatalogParams();
  const query: CourseCatalogQuery = {
    q: params.q || undefined,
    category: params.category === "all" ? undefined : params.category,
    level: params.level,
    pricing: params.pricing,
    sort: params.sort,
    page: params.page,
    pageSize: PAGE_SIZE,
  };
  const catalog = useCourseCatalog(query);

  const data = catalog.data;
  const courses = data?.items ?? [];
  const isFirstLoad = catalog.isPending;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] overflow-hidden bg-gradient-to-b from-accent via-accent/60 to-background"
      >
        <div className="absolute inset-0 bg-grid-soft [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="absolute -left-28 top-8 size-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute right-0 top-24 size-64 rounded-full bg-secondary/10 blur-3xl" />
      </div>

      <SiteHeader />

      <main className="relative mx-auto w-full max-w-[90rem] px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        <section className="relative overflow-hidden rounded-[32px] border border-white bg-white/70 px-6 py-9 shadow-soft-3d backdrop-blur-sm sm:px-10 sm:py-11">
          <p className="inline-flex rounded-full bg-primary-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
            Course catalog
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Learn something{" "}
            <span className="font-display font-normal italic text-primary">
              worth
            </span>{" "}
            your time.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-500">
            Video lessons with written tutorials beneath them, taught by working
            experts. Filter by what you want to learn and start with a free
            preview.
          </p>
        </section>

        <div className="mt-6">
          <CatalogFilters
            search={params.search}
            onSearchChange={params.setSearch}
            category={params.category}
            level={params.level}
            pricing={params.pricing}
            sort={params.sort}
            onFilterChange={params.setFilter}
            onClear={params.clearFilters}
            hasFilters={params.hasFilters}
          />
        </div>

        <section aria-labelledby="catalog-results" className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2
                id="catalog-results"
                className="text-xl font-extrabold tracking-tight text-foreground"
              >
                Courses
              </h2>
              <p
                aria-live="polite"
                className="mt-1 text-sm text-slate-500"
              >
                {isFirstLoad
                  ? "Loading courses…"
                  : data
                    ? `${data.total} ${
                        data.total === 1 ? "course" : "courses"
                      }${params.hasFilters ? " match your filters" : ""}`
                    : ""}
                {!isFirstLoad && catalog.isFetching ? (
                  <span className="ml-2 text-slate-400">Updating…</span>
                ) : null}
              </p>
            </div>
            {params.hasFilters ? (
              <button
                type="button"
                onClick={params.clearFilters}
                className="text-sm font-semibold text-primary transition-colors hover:text-indigo-600"
              >
                Reset filters
              </button>
            ) : null}
          </div>

          {isFirstLoad ? (
            <div
              aria-busy="true"
              className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
            >
              {[0, 1, 2, 3, 4, 5].map((key) => (
                <CourseCardSkeleton key={key} />
              ))}
            </div>
          ) : catalog.error ? (
            <div className="mt-5 rounded-[26px] border border-red-100 bg-red-50/50 px-6 py-10 text-center">
              <p className="text-sm text-slate-600">
                {apiErrorMessage(
                  catalog.error,
                  "We couldn't load the catalog. Please try again.",
                )}
              </p>
              <button
                type="button"
                onClick={() => void catalog.refetch()}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm transition-colors hover:text-foreground"
              >
                <HiOutlineRefresh className="size-4" />
                Try again
              </button>
            </div>
          ) : courses.length === 0 ? (
            <div className="mt-5 rounded-[26px] border border-dashed border-slate-200 bg-white/70 px-6 py-12 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
                <HiOutlineBookOpen className="size-6" />
              </span>
              <p className="mt-3 text-sm font-semibold text-foreground">
                {params.hasFilters
                  ? "No courses match these filters"
                  : "No courses published yet"}
              </p>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-slate-500">
                {params.hasFilters
                  ? "Try a different search or a wider category, level or price."
                  : "New courses appear here as soon as our instructors publish them."}
              </p>
              {params.hasFilters ? (
                <button
                  type="button"
                  onClick={params.clearFilters}
                  className="mt-4 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-indigo-600"
                >
                  Clear filters
                </button>
              ) : null}
            </div>
          ) : (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}

          {data ? (
            <Pagination
              page={data.page}
              pageSize={data.pageSize}
              total={data.total}
              onPageChange={params.setPage}
            />
          ) : null}
        </section>
      </main>
    </div>
  );
}
