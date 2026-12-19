import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import {
  ADMIN_USER_ROLES,
  type AdminUserRoleFilter,
} from "@/lib/api/admin";

const SEARCH_DEBOUNCE_MS = 300;

function roleFrom(value: string | null): AdminUserRoleFilter {
  return ADMIN_USER_ROLES.find((role) => role === value) ?? "all";
}

function pageFrom(value: string | null) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

/**
 * People-directory filters live in the URL so a filtered or paged view
 * survives refresh and the back button. Typing is debounced; changing a filter
 * or the search always returns to page 1 so results never open on an empty page.
 */
export function usePeopleParams() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const role = roleFrom(params.get("role"));
  const page = pageFrom(params.get("page"));

  const [search, setSearch] = useState(q);

  // Back/forward or "clear" changes the URL under us; mirror it in the box.
  useEffect(() => setSearch(q), [q]);

  useEffect(() => {
    const trimmed = search.trim();
    if (trimmed === q) return;

    const timer = window.setTimeout(() => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (trimmed) next.set("q", trimmed);
          else next.delete("q");
          next.delete("page");
          return next;
        },
        { replace: true },
      );
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [search, q, setParams]);

  const setRole = useCallback(
    (value: AdminUserRoleFilter) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (value === "all") next.delete("role");
          else next.set("role", value);
          next.delete("page");
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const setPage = useCallback(
    (value: number) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (value <= 1) next.delete("page");
          else next.set("page", String(value));
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const clearFilters = useCallback(() => {
    setSearch("");
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete("q");
        next.delete("role");
        next.delete("page");
        return next;
      },
      { replace: true },
    );
  }, [setParams]);

  return {
    q,
    search,
    setSearch,
    role,
    page,
    setRole,
    setPage,
    clearFilters,
    hasFilters: q.length > 0 || role !== "all",
  };
}
