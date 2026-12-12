import { useEffect } from "react";
import { HiOutlineChevronLeft, HiOutlineChevronRight } from "react-icons/hi";
import { cn } from "@/lib/utils";

type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  tone?: "light" | "dark";
};

/**
 * Page controls shared by both course lists. Shows the visible range and
 * clamps to the last page when a deletion shrinks the result set.
 */
export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  tone = "light",
}: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  useEffect(() => {
    if (page > pageCount) onPageChange(pageCount);
  }, [page, pageCount, onPageChange]);

  if (total === 0) return null;

  const dark = tone === "dark";
  const buttonClass = cn(
    "grid size-9 place-items-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-40",
    dark
      ? "border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"
      : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-foreground",
  );

  return (
    <div
      className={cn(
        "mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4",
        dark ? "border-white/5" : "border-slate-100",
      )}
    >
      <p className={cn("text-xs", dark ? "text-slate-400" : "text-slate-500")}>
        Showing {from}–{to} of {total}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className={buttonClass}
        >
          <HiOutlineChevronLeft className="size-4" />
        </button>
        <span
          className={cn(
            "px-1 text-xs font-semibold",
            dark ? "text-slate-300" : "text-slate-600",
          )}
        >
          Page {page} of {pageCount}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          aria-label="Next page"
          className={buttonClass}
        >
          <HiOutlineChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
