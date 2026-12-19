import { FilterSelect } from "@/components/globals/course-filters";
import {
  AUDIT_LOG_CATEGORIES,
  type AuditLogCategoryFilter,
} from "@/lib/api/admin";

const CATEGORY_OPTIONS = [
  { value: "all", label: "All events" },
  { value: "courses", label: "Course activity" },
  { value: "accounts", label: "Account activity" },
  { value: "purchases", label: "Purchases" },
];

function categoryFromOption(value: string): AuditLogCategoryFilter {
  return AUDIT_LOG_CATEGORIES.find((category) => category === value) ?? "all";
}

/**
 * Category filter for the audit log. The native select keeps keyboard and
 * mobile pickers for free; the route hook stores the choice in the URL.
 */
export function AuditLogFilters({
  category,
  onCategoryChange,
  isFetching = false,
}: {
  category: AuditLogCategoryFilter;
  onCategoryChange: (category: AuditLogCategoryFilter) => void;
  isFetching?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-[24px] border border-white/10 bg-white/[0.04] p-3 sm:p-4">
      <p className="mr-auto text-xs text-slate-500">
        Newest changes first.
      </p>

      <FilterSelect
        label="Filter by event category"
        value={category}
        options={CATEGORY_OPTIONS}
        onChange={(value) => onCategoryChange(categoryFromOption(value))}
        tone="dark"
      />

      <span aria-live="polite" className="min-w-16 text-xs text-slate-400">
        {isFetching ? "Updating…" : ""}
      </span>
    </div>
  );
}
