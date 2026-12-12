import { Link } from "react-router";
import {
  HiOutlineBookOpen,
  HiOutlineChevronRight,
} from "react-icons/hi";
import type {
  CourseLevel,
  CoursePricing,
  CourseStatus,
  CourseSummary,
} from "@/lib/api/courses";
import { coursePriceLabel } from "@/lib/api/courses";
import { CourseStatusBadge } from "@/components/instructor/course-status-badge";
import { cn } from "@/lib/utils";

const DATE_FORMAT = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

/** What a row needs, independent of which list endpoint produced it. */
export type CourseRow = {
  id: string;
  title: string;
  status: CourseStatus;
  category: string;
  level: CourseLevel;
  thumbnailUrl: string | null;
  lessonCount: number;
  pricing: CoursePricing;
  priceCents: number | null;
  /** ISO date shown in the meta line; `dateLabel` says what it means. */
  date: string;
  dateLabel: string;
};

/** Maps an instructor summary; admin rows reuse it and swap the date. */
export function toCourseRow(course: CourseSummary): CourseRow {
  return {
    id: course.id,
    title: course.title,
    status: course.status,
    category: course.category,
    level: course.level,
    thumbnailUrl: course.thumbnailUrl,
    lessonCount: course.lessonCount,
    pricing: course.pricing,
    priceCents: course.priceCents,
    date: course.updatedAt,
    dateLabel: "Updated",
  };
}

/** One course row: light on instructor pages, dark on the admin console. */
export function CourseRowItem({
  course,
  href,
  tone,
}: {
  course: CourseRow;
  href: string;
  tone: "light" | "dark";
}) {
  const dark = tone === "dark";

  return (
    <li>
      <Link
        to={href}
        className={cn(
          "group flex items-center gap-4 rounded-xl px-2 py-4 transition-colors",
          dark ? "hover:bg-white/5" : "hover:bg-slate-50/80",
        )}
      >
        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt=""
            loading="lazy"
            className={cn(
              "size-10 shrink-0 rounded-xl object-cover",
              dark ? "bg-white/5" : "bg-slate-100",
            )}
          />
        ) : (
          <span
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-xl",
              dark
                ? "bg-primary/15 text-violet-300"
                : "bg-primary-soft text-primary",
            )}
          >
            <HiOutlineBookOpen className="size-5" />
          </span>
        )}

        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "block truncate text-sm font-semibold",
              dark ? "text-white" : "text-foreground",
            )}
          >
            {course.title}
          </span>
          <span
            className={cn(
              "mt-0.5 block truncate text-xs",
              dark ? "text-slate-400" : "text-slate-500",
            )}
          >
            {course.category} ·{" "}
            {course.level[0].toUpperCase() + course.level.slice(1)} ·{" "}
            {course.lessonCount}{" "}
            {course.lessonCount === 1 ? "lesson" : "lessons"} ·{" "}
            {course.dateLabel} {DATE_FORMAT.format(new Date(course.date))}
          </span>
        </span>

        <span
          className={cn(
            "hidden shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold sm:inline-flex",
            dark ? "bg-white/5 text-slate-300" : "bg-slate-100 text-slate-600",
          )}
        >
          {coursePriceLabel(course.pricing, course.priceCents)}
        </span>

        <CourseStatusBadge status={course.status} tone={tone} />

        <HiOutlineChevronRight
          className={cn(
            "size-4 shrink-0 transition-transform group-hover:translate-x-0.5",
            dark ? "text-slate-600" : "text-slate-300",
          )}
        />
      </Link>
    </li>
  );
}
