import type { CourseStatus } from "@/lib/api/courses";
import { cn } from "@/lib/utils";

const STATUS: Record<
  CourseStatus,
  { label: string; light: string; dark: string }
> = {
  draft: {
    label: "Draft",
    light: "bg-slate-100 text-slate-500",
    dark: "bg-white/10 text-slate-300",
  },
  in_review: {
    label: "In review",
    light: "bg-amber-50 text-amber-600",
    dark: "bg-amber-500/15 text-amber-300",
  },
  published: {
    label: "Published",
    light: "bg-emerald-50 text-emerald-600",
    dark: "bg-emerald-500/15 text-emerald-300",
  },
  rejected: {
    label: "Changes requested",
    light: "bg-red-50 text-red-600",
    dark: "bg-red-500/15 text-red-300",
  },
};

/**
 * Small pill for a course's review state, shared by lists, the editor and the
 * admin review page. `tone` keeps it readable on the dark staff console.
 */
export function CourseStatusBadge({
  status,
  tone = "light",
}: {
  status: CourseStatus;
  tone?: "light" | "dark";
}) {
  const config = STATUS[status];

  return (
    <span
      className={cn(
        "inline-flex shrink-0 rounded-full px-3 py-1 text-xs font-bold",
        tone === "dark" ? config.dark : config.light,
      )}
    >
      {config.label}
    </span>
  );
}
