import { Link } from "react-router";
import { HiOutlineBookOpen, HiOutlinePlay, HiOutlineStar } from "react-icons/hi";
import {
  coursePriceLabel,
  type CatalogCourse,
  type CourseLevel,
} from "@/lib/api/courses";
import { cn } from "@/lib/utils";

const LEVEL_LABEL: Record<CourseLevel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

/**
 * One published-course card, used by the catalog grid and the home page's
 * top-rated shelf. The whole card is a single link so it stays one tab stop.
 * `rating` is only set by lists that aggregate stars.
 */
export function CourseCard({ course }: { course: CatalogCourse }) {
  const free = course.pricing === "free";

  return (
    <article className="h-full">
      <Link
        to={`/courses/${course.id}`}
        className="group flex h-full flex-col overflow-hidden rounded-[26px] border border-white bg-white shadow-soft-3d transition duration-200 hover:-translate-y-1 hover:shadow-[0_26px_60px_-16px_rgba(139,92,246,0.28)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-primary/20 via-accent to-secondary/15">
          {course.thumbnailUrl ? (
            <img
              src={course.thumbnailUrl}
              alt=""
              loading="lazy"
              className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <span className="grid size-full place-items-center">
              <HiOutlineBookOpen
                aria-hidden
                className="size-12 text-primary/40"
              />
            </span>
          )}

          <span className="absolute left-3 top-3 max-w-[70%] truncate rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-600 backdrop-blur-sm">
            {course.category}
          </span>
          <span className="absolute right-3 top-3 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            {LEVEL_LABEL[course.level]}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <h3 className="line-clamp-2 text-base font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
            {course.title}
          </h3>
          {course.subtitle ? (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">
              {course.subtitle}
            </p>
          ) : null}

          {course.rating ? (
            <p className="mt-3 flex flex-wrap items-center gap-x-1.5 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1 font-bold text-foreground">
                <HiOutlineStar aria-hidden className="size-4 text-amber-400" />
                {course.rating.average.toFixed(1)}
              </span>
              <span aria-hidden className="text-slate-300">
                ·
              </span>
              <span>
                {course.rating.count}{" "}
                {course.rating.count === 1 ? "rating" : "ratings"}
              </span>
            </p>
          ) : null}

          <div className="mt-auto pt-5">
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <HiOutlinePlay aria-hidden className="size-4 text-primary" />
                {course.lessonCount}{" "}
                {course.lessonCount === 1 ? "lesson" : "lessons"}
              </span>
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] font-bold",
                  free
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-primary-soft text-primary",
                )}
              >
                {coursePriceLabel(course.pricing, course.priceCents)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}

/** Placeholder card shown while the first page (or a filter) loads. */
export function CourseCardSkeleton() {
  return (
    <div className="h-full overflow-hidden rounded-[26px] border border-white bg-white shadow-soft-3d">
      <div className="aspect-[16/10] animate-pulse bg-slate-100" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-4/5 animate-pulse rounded-full bg-slate-100" />
        <div className="h-3 w-full animate-pulse rounded-full bg-slate-100" />
        <div className="h-3 w-2/3 animate-pulse rounded-full bg-slate-100" />
        <div className="mt-6 h-6 w-1/2 animate-pulse rounded-full bg-slate-100" />
      </div>
    </div>
  );
}
