import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { EXPERTISE_TOPICS } from "@/lib/api/instructors";
import {
  COURSE_CATALOG_SORTS,
  COURSE_LEVEL_FILTERS,
  COURSE_PRICING_FILTERS,
  type CourseCatalogSort,
  type CourseCategoryFilter,
  type CourseLevelFilter,
  type CoursePricingFilter,
} from "@/lib/api/courses";

const SEARCH_DEBOUNCE_MS = 300;

function categoryFrom(value: string | null): CourseCategoryFilter {
  return (
    EXPERTISE_TOPICS.find((topic) => topic === value) ?? ("all" as const)
  );
}

function levelFrom(value: string | null): CourseLevelFilter {
  return COURSE_LEVEL_FILTERS.find((option) => option === value) ?? "all";
}

function pricingFrom(value: string | null): CoursePricingFilter {
  return COURSE_PRICING_FILTERS.find((option) => option === value) ?? "all";
}

function sortFrom(value: string | null): CourseCatalogSort {
  return COURSE_CATALOG_SORTS.find((option) => option === value) ?? "newest";
}

function pageFrom(value: string | null) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

type FilterKey = "category" | "level" | "pricing" | "sort";

/**
 * Public-catalog filters live in the URL so a shared or refreshed link keeps
 * the same results. Search is debounced; every filter change returns to page
 * one so a narrower result set never opens on an empty page.
 */
export function useCatalogParams() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const category = categoryFrom(params.get("category"));
  const level = levelFrom(params.get("level"));
  const pricing = pricingFrom(params.get("pricing"));
  const sort = sortFrom(params.get("sort"));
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
    (key: FilterKey, value: string) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          // "all"/"newest" are the defaults, so they stay out of the URL.
          if (value === "all" || (key === "sort" && value === "newest")) {
            next.delete(key);
          } else {
            next.set(key, value);
          }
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
        next.delete("category");
        next.delete("level");
        next.delete("pricing");
        next.delete("page");
        // Sort is a preference, not a filter, so it survives "clear".
        return next;
      },
      { replace: true },
    );
  }, [setParams]);

  return {
    q,
    search,
    setSearch,
    category,
    level,
    pricing,
    sort,
    page,
    setFilter,
    setPage,
    clearFilters,
    hasFilters:
      q.length > 0 ||
      category !== "all" ||
      level !== "all" ||
      pricing !== "all",
  };
}
