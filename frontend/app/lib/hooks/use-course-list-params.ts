import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import {
  COURSE_PRICING_FILTERS,
  COURSE_STATUS_FILTERS,
  type CoursePricingFilter,
  type CourseStatusFilter,
} from "@/lib/api/courses";

const SEARCH_DEBOUNCE_MS = 300;

function statusFrom(value: string | null): CourseStatusFilter {
  return COURSE_STATUS_FILTERS.find((option) => option === value) ?? "all";
}

function pricingFrom(value: string | null): CoursePricingFilter {
  return COURSE_PRICING_FILTERS.find((option) => option === value) ?? "all";
}

function pageFrom(value: string | null) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

/**
 * Course-list filters live in the URL so a filtered view survives a refresh
 * and the back button. Typing is debounced, and changing a filter or the
 * search always returns to page 1 so results never open on an empty page.
 */
export function useCourseListParams() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const status = statusFrom(params.get("status"));
  const pricing = pricingFrom(params.get("pricing"));
  const page = pageFrom(params.get("page"));

  const [search, setSearch] = useState(q);

  // Back/forward or "clear" changes the URL under us; mirror it in the box.
  useEffect(() => setSearch(q), [q]);

  useEffect(() => {
    if (search === q) return;

    const timer = window.setTimeout(() => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (search) next.set("q", search);
          else next.delete("q");
          next.delete("page");
          return next;
        },
        { replace: true },
      );
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [search, q, setParams]);

  const setFilter = useCallback(
    (key: "status" | "pricing", value: string) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (value === "all") next.delete(key);
          else next.set(key, value);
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
        next.delete("status");
        next.delete("pricing");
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
    status,
    pricing,
    page,
    setFilter,
    setPage,
    clearFilters,
    hasFilters: q.length > 0 || status !== "all" || pricing !== "all",
  };
}
