import { HiOutlineSearch, HiOutlineX } from "react-icons/hi";
import { FilterSelect } from "@/components/globals/course-filters";
import {
  ADMIN_USER_ROLES,
  type AdminUserRoleFilter,
} from "@/lib/api/admin";

const ROLE_OPTIONS = [
  { value: "all", label: "All roles" },
  { value: "student", label: "Learners" },
  { value: "instructor", label: "Instructors" },
  { value: "admin", label: "Admins" },
  { value: "superadmin", label: "Superadmins" },
];

function roleFromOption(value: string): AdminUserRoleFilter {
  return ADMIN_USER_ROLES.find((role) => role === value) ?? "all";
}

/**
 * Search and role controls for the admin people directory. Search is debounced
 * by the URL-param hook; the native role select keeps keyboard and mobile
 * pickers for free.
 */
export function PeopleFilters({
  search,
  role,
  onSearchChange,
  onRoleChange,
  onClear,
  hasFilters,
  isFetching = false,
}: {
  search: string;
  role: AdminUserRoleFilter;
  onSearchChange: (value: string) => void;
  onRoleChange: (role: AdminUserRoleFilter) => void;
  onClear: () => void;
  hasFilters: boolean;
  isFetching?: boolean;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-[24px] border border-white/10 bg-white/[0.04] p-3 sm:flex-row sm:items-center sm:p-4">
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">Search people</span>
        <HiOutlineSearch
          aria-hidden
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-500"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by name or email"
          className="h-11 w-full rounded-2xl border border-white/10 bg-white/5 pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus-visible:border-primary/60 focus-visible:ring-4 focus-visible:ring-primary/20"
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <FilterSelect
          label="Filter by role"
          value={role}
          options={ROLE_OPTIONS}
          onChange={(value) => onRoleChange(roleFromOption(value))}
          tone="dark"
        />

        {hasFilters ? (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl border border-white/10 px-3 text-sm font-semibold text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
          >
            <HiOutlineX className="size-4" />
            Clear
          </button>
        ) : null}

        <span aria-live="polite" className="min-w-16 text-xs text-slate-400">
          {isFetching ? "Updating…" : ""}
        </span>
      </div>
    </div>
  );
}
