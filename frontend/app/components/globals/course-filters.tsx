import {
  HiOutlineChevronDown,
  HiOutlineSearch,
  HiOutlineX,
} from "react-icons/hi";
import {
  COURSE_PRICING_OPTIONS,
  type CoursePricingFilter,
  type CourseStatusFilter,
} from "@/lib/api/courses";
import { cn } from "@/lib/utils";

type FilterOption = { value: string; label: string };

type CourseFiltersProps = {
  search: string;
  onSearchChange: (value: string) => void;
  status: CourseStatusFilter;
  pricing: CoursePricingFilter;
  /** Admin labels `in_review` as "Needs review"; the value stays the same. */
  statusOptions: FilterOption[];
  onFilterChange: (key: "status" | "pricing", value: string) => void;
  onClear: () => void;
  hasFilters: boolean;
  isFetching?: boolean;
  tone?: "light" | "dark";
};

export function FilterSelect({
  label,
  value,
  options,
  onChange,
  tone,
  className,
}: {
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  tone: "light" | "dark";
  /** Extra width/layout classes; the caller decides how it sits in a row. */
  className?: string;
}) {
  const dark = tone === "dark";

  return (
    <label className={cn("relative block sm:w-44", className)}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "h-11 w-full appearance-none rounded-2xl border pl-3 pr-9 text-sm font-medium outline-none transition focus-visible:ring-4",
          dark
            ? "border-white/10 bg-white/5 text-slate-200 focus-visible:border-primary/60 focus-visible:ring-primary/20"
            : "border-slate-100 bg-slate-50/60 text-slate-700 focus-visible:border-primary focus-visible:ring-primary/20",
        )}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="text-slate-900">
            {option.label}
          </option>
        ))}
      </select>
      <HiOutlineChevronDown
        aria-hidden
        className={cn(
          "pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2",
          dark ? "text-slate-500" : "text-slate-400",
        )}
      />
    </label>
  );
}

/**
 * Search, status and price controls shared by the instructor and admin course
 * lists. Typing is debounced by the caller; native selects keep keyboard and
 * mobile pickers for free.
 */
export function CourseFilters({
  search,
  onSearchChange,
  status,
  pricing,
  statusOptions,
  onFilterChange,
  onClear,
  hasFilters,
  isFetching = false,
  tone = "light",
}: CourseFiltersProps) {
  const dark = tone === "dark";

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-[24px] border p-3 sm:flex-row sm:items-center sm:p-4",
        dark
          ? "border-white/10 bg-white/[0.04]"
          : "border-slate-100 bg-white shadow-sm",
      )}
    >
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">Search courses</span>
        <HiOutlineSearch
          aria-hidden
          className={cn(
            "pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2",
            dark ? "text-slate-500" : "text-slate-400",
          )}
        />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by title"
          className={cn(
            "h-11 w-full rounded-2xl border pl-10 pr-3 text-sm outline-none transition focus-visible:ring-4",
            dark
              ? "border-white/10 bg-white/5 text-white placeholder:text-slate-500 focus-visible:border-primary/60 focus-visible:ring-primary/20"
              : "border-slate-100 bg-slate-50/60 text-foreground placeholder:text-slate-400 focus-visible:border-primary focus-visible:ring-primary/20",
          )}
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <FilterSelect
          label="Filter by status"
          value={status}
          options={statusOptions}
          onChange={(value) => onFilterChange("status", value)}
          tone={tone}
        />
        <FilterSelect
          label="Filter by price"
          value={pricing}
          options={COURSE_PRICING_OPTIONS}
          onChange={(value) => onFilterChange("pricing", value)}
          tone={tone}
        />

        {hasFilters ? (
          <button
            type="button"
            onClick={onClear}
            className={cn(
              "inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl border px-3 text-sm font-semibold transition-colors",
              dark
                ? "border-white/10 text-slate-300 hover:bg-white/5 hover:text-white"
                : "border-slate-100 text-slate-500 hover:bg-slate-50 hover:text-foreground",
            )}
          >
            <HiOutlineX className="size-4" />
            Clear
          </button>
        ) : null}

        <span
          aria-live="polite"
          className={cn(
            "min-w-16 text-xs",
            dark ? "text-slate-400" : "text-slate-500",
          )}
        >
          {isFetching ? "Updating…" : ""}
        </span>
      </div>
    </div>
  );
}
