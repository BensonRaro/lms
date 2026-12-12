import { Link } from "react-router";
import {
  HiOutlineChevronRight,
  HiOutlineClipboardCheck,
  HiOutlineRefresh,
} from "react-icons/hi";
import type { AdminCourseSummary } from "@/lib/api/admin";
import { apiErrorMessage } from "@/lib/api/client";
import { coursePriceLabel } from "@/lib/api/courses";

const DATE_FORMAT = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

type ReviewQueuePanelProps = {
  courses: AdminCourseSummary[] | undefined;
  isPending: boolean;
  error: unknown;
  onRetry: () => void;
};

/**
 * Courses waiting for a staff decision, oldest submission first. Each row opens
 * the review page where the course is published or sent back with notes.
 */
export function ReviewQueuePanel({
  courses,
  isPending,
  error,
  onRetry,
}: ReviewQueuePanelProps) {
  return (
    <section className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-lg shadow-black/20 sm:p-8">
      <div>
        <h2 className="text-lg font-bold tracking-tight text-white">
          Review queue
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Oldest submissions first. Open one to approve it or send it back.
        </p>
      </div>

      <div className="mt-6">
        {isPending ? (
          <div className="space-y-3" aria-busy="true">
            {[0, 1, 2].map((key) => (
              <div
                key={key}
                className="h-16 animate-pulse rounded-2xl bg-white/[0.04]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5 text-center">
            <p className="text-sm text-slate-300">
              {apiErrorMessage(error, "Could not load the review queue.")}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15"
            >
              <HiOutlineRefresh className="size-4" />
              Try again
            </button>
          </div>
        ) : !courses || courses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-10 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/15 text-violet-300">
              <HiOutlineClipboardCheck className="size-6" />
            </span>
            <p className="mt-3 text-sm font-semibold text-white">
              Nothing waiting for review
            </p>
            <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-slate-400">
              When an instructor submits a course it appears here for a
              decision.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-white/5">
            {courses.map((course) => (
              <li key={course.id}>
                <Link
                  to={`/dashboard/admin/courses/${course.id}`}
                  className="group flex items-center gap-4 rounded-xl px-2 py-4 transition-colors hover:bg-white/5"
                >
                  {course.thumbnailUrl ? (
                    <img
                      src={course.thumbnailUrl}
                      alt=""
                      loading="lazy"
                      className="size-10 shrink-0 rounded-xl bg-white/5 object-cover"
                    />
                  ) : (
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-violet-300">
                      <HiOutlineClipboardCheck className="size-5" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-white">
                      {course.title}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-slate-400">
                      {course.category} ·{" "}
                      {course.level[0].toUpperCase() + course.level.slice(1)} ·{" "}
                      {course.lessonCount}{" "}
                      {course.lessonCount === 1 ? "lesson" : "lessons"}
                    </span>
                  </span>
                  <span className="hidden shrink-0 rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-bold text-slate-300 sm:inline-flex">
                    {coursePriceLabel(course.pricing, course.priceCents)}
                  </span>
                  <span className="hidden shrink-0 text-xs text-slate-500 md:block">
                    {course.submittedAt
                      ? DATE_FORMAT.format(new Date(course.submittedAt))
                      : "—"}
                  </span>
                  <HiOutlineChevronRight className="size-4 shrink-0 text-slate-600 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-300" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
