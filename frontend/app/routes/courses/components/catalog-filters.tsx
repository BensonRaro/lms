import { HiOutlineSearch, HiOutlineX } from "react-icons/hi";
import { FilterSelect } from "@/components/globals/course-filters";
import { EXPERTISE_TOPICS } from "@/lib/api/instructors";
import {
  COURSE_CATALOG_SORT_OPTIONS,
  COURSE_LEVEL_OPTIONS,
  COURSE_PRICING_OPTIONS,
  type CourseCatalogSort,
  type CourseCategoryFilter,
  type CourseLevelFilter,
  type CoursePricingFilter,
} from "@/lib/api/courses";

const CATEGORY_OPTIONS = [
  { value: "all", label: "All categories" },
  ...EXPERTISE_TOPICS.map((topic) => ({ value: topic, label: topic })),
];

type CatalogFiltersProps = {
  search: string;
  onSearchChange: (value: string) => void;
  category: CourseCategoryFilter;
  level: CourseLevelFilter;
  pricing: CoursePricingFilter;
  sort: CourseCatalogSort;
  onFilterChange: (
    key: "category" | "level" | "pricing" | "sort",
    value: string,
  ) => void;
  onClear: () => void;
  hasFilters: boolean;
};

/**
 * Search and facet controls for the public catalog. Every control writes to
 * the URL through the caller, so changing a filter is shareable and survives a
 * refresh.
 */
export function CatalogFilters({
  search,
  onSearchChange,
  category,
  level,
  pricing,
  sort,
  onFilterChange,
  onClear,
  hasFilters,
}: CatalogFiltersProps) {
  return (
    <section
      aria-label="Filter courses"
      className="rounded-[26px] border border-white bg-white/85 p-3 shadow-soft-3d backdrop-blur-sm sm:p-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search courses</span>
          <HiOutlineSearch
            aria-hidden
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="What do you want to learn? Try “Python” or “design”"
            className="h-12 w-full rounded-2xl border border-slate-100 bg-slate-50/70 pl-11 pr-4 text-sm text-foreground outline-none transition placeholder:text-slate-400 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/20"
          />
        </label>

        {hasFilters ? (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-slate-100 px-4 text-sm font-semibold text-slate-500 transition-colors hover:bg-slate-50 hover:text-foreground"
          >
            <HiOutlineX className="size-4" />
            Clear filters
          </button>
        ) : null}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <FilterSelect
          label="Filter by category"
          value={category}
          options={CATEGORY_OPTIONS}
          onChange={(value) => onFilterChange("category", value)}
          tone="light"
          className="w-full sm:w-auto"
        />
        <FilterSelect
          label="Filter by level"
          value={level}
          options={COURSE_LEVEL_OPTIONS}
          onChange={(value) => onFilterChange("level", value)}
          tone="light"
          className="w-full sm:w-auto"
        />
        <FilterSelect
          label="Filter by price"
          value={pricing}
          options={COURSE_PRICING_OPTIONS}
          onChange={(value) => onFilterChange("pricing", value)}
          tone="light"
          className="w-full sm:w-auto"
        />
        <FilterSelect
          label="Sort results"
          value={sort}
          options={COURSE_CATALOG_SORT_OPTIONS}
          onChange={(value) => onFilterChange("sort", value)}
          tone="light"
          className="w-full sm:w-auto"
        />
      </div>
    </section>
  );
}
