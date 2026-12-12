import { HiOutlineBookOpen, HiOutlineRefresh } from "react-icons/hi";
import { apiErrorMessage } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { CourseRowItem, type CourseRow } from "./course-row";

export { toCourseRow, type CourseRow } from "./course-row";

type CourseListProps = {
  rows: CourseRow[];
  isPending: boolean;
  error: unknown;
  onRetry: () => void;
  hrefFor: (courseId: string) => string;
  emptyTitle: string;
  emptyHint: string;
  tone?: "light" | "dark";
};

/**
 * Course rows shared by the instructor lists and the admin catalog. Owns the
 * loading, error and empty states so every caller behaves the same.
 */
export function CourseList({
  rows,
  isPending,
  error,
  onRetry,
  hrefFor,
  emptyTitle,
  emptyHint,
  tone = "light",
}: CourseListProps) {
  const dark = tone === "dark";

  if (isPending) {
    return (
      <div className="space-y-3" aria-busy="true">
        {[0, 1, 2].map((key) => (
          <div
            key={key}
            className={cn(
              "h-16 animate-pulse rounded-2xl",
              dark ? "bg-white/[0.04]" : "bg-slate-100/80",
            )}
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={cn(
          "rounded-2xl border p-5 text-center",
          dark
            ? "border-red-500/20 bg-red-500/5"
            : "border-red-100 bg-red-50/40",
        )}
      >
        <p className={cn("text-sm", dark ? "text-slate-300" : "text-slate-600")}>
          {apiErrorMessage(error, "Could not load these courses.")}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className={cn(
            "mt-3 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
            dark
              ? "bg-white/10 text-white hover:bg-white/15"
              : "bg-white text-slate-600 shadow-sm hover:text-foreground",
          )}
        >
          <HiOutlineRefresh className="size-4" />
          Try again
        </button>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div
        className={cn(
          "rounded-2xl border border-dashed px-6 py-10 text-center",
          dark
            ? "border-white/10 bg-white/[0.02]"
            : "border-slate-200 bg-slate-50/50",
        )}
      >
        <span
          className={cn(
            "mx-auto grid size-12 place-items-center rounded-2xl",
            dark
              ? "bg-primary/15 text-violet-300"
              : "bg-white text-primary shadow-sm",
          )}
        >
          <HiOutlineBookOpen className="size-6" />
        </span>
        <p
          className={cn(
            "mt-3 text-sm font-semibold",
            dark ? "text-white" : "text-foreground",
          )}
        >
          {emptyTitle}
        </p>
        <p
          className={cn(
            "mx-auto mt-1 max-w-sm text-sm leading-relaxed",
            dark ? "text-slate-400" : "text-slate-500",
          )}
        >
          {emptyHint}
        </p>
      </div>
    );
  }

  return (
    <ul
      className={cn("divide-y", dark ? "divide-white/5" : "divide-slate-100")}
    >
      {rows.map((course) => (
        <CourseRowItem
          key={course.id}
          course={course}
          href={hrefFor(course.id)}
          tone={tone}
        />
      ))}
    </ul>
  );
}
