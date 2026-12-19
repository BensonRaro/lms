import { useCallback } from "react";
import { useSearchParams } from "react-router";
import {
  AUDIT_LOG_CATEGORIES,
  type AuditLogCategoryFilter,
} from "@/lib/api/admin";

function categoryFrom(value: string | null): AuditLogCategoryFilter {
  return AUDIT_LOG_CATEGORIES.find((category) => category === value) ?? "all";
}

function pageFrom(value: string | null) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

/**
 * Audit log filters live in the URL so a category and page survive refresh and
 * the back button. Changing the category always returns to page 1.
 */
export function useAuditLogParams() {
  const [params, setParams] = useSearchParams();
  const category = categoryFrom(params.get("category"));
  const page = pageFrom(params.get("page"));

  const setCategory = useCallback(
    (value: AuditLogCategoryFilter) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (value === "all") next.delete("category");
          else next.set("category", value);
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

  return { category, page, setCategory, setPage };
}
