import { Link } from "react-router";
import {
  HiOutlineArrowLeft,
  HiOutlineBookOpen,
} from "react-icons/hi";
import type { Course } from "@/lib/api/courses";
import { coursePriceLabel } from "@/lib/api/courses";
import { CourseStatusBadge } from "@/components/instructor/course-status-badge";
import { ReviewStandardsCard } from "../review-standards";
import { ReviewCurriculum } from "./review-curriculum";
import { ReviewDecisionPanel } from "./review-decision-panel";

const DATE_FORMAT = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

/** Dark review workspace: course content on the left, the decision on the right. */
export function CourseReview({ course }: { course: Course }) {
  const lessonCount = course.sections.reduce(
    (total, section) => total + section.lessons.length,
    0,
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <Link
        to="/dashboard/admin"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-400 transition-colors hover:text-white"
      >
        <HiOutlineArrowLeft className="size-4" />
        Review queue
      </Link>

      <header className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur-sm sm:p-8">
        <div className="flex flex-wrap items-start gap-4">
          {course.thumbnailUrl ? (
            <img
              src={course.thumbnailUrl}
              alt=""
              className="aspect-video w-40 shrink-0 rounded-2xl bg-white/5 object-cover"
            />
          ) : (
            <span className="grid aspect-video w-40 shrink-0 place-items-center rounded-2xl bg-primary/15 text-violet-300">
              <HiOutlineBookOpen className="size-7" />
            </span>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                {course.title || "Untitled course"}
              </h1>
              <CourseStatusBadge status={course.status} tone="dark" />
            </div>
            <p className="mt-1 text-sm text-slate-400">
              {course.subtitle || "No subtitle"}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
              <span>{course.category}</span>
              <span aria-hidden>·</span>
              <span>{course.level[0].toUpperCase() + course.level.slice(1)}</span>
              <span aria-hidden>·</span>
              <span>
                {lessonCount} {lessonCount === 1 ? "lesson" : "lessons"}
              </span>
              <span aria-hidden>·</span>
              <span>{coursePriceLabel(course.pricing, course.priceCents)}</span>
              {course.submittedAt ? (
                <>
                  <span aria-hidden>·</span>
                  <span>
                    Submitted{" "}
                    {DATE_FORMAT.format(new Date(course.submittedAt))}
                  </span>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0 space-y-6">
          <section className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-lg shadow-black/20 sm:p-8">
            <h2 className="text-lg font-bold tracking-tight text-white">
              About the course
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {course.description || "No description yet."}
            </p>
          </section>

          <ReviewCurriculum sections={course.sections} />
        </div>

        <aside className="min-w-0 space-y-6">
          {/* Keyed by id so a draft note from another course never leaks in. */}
          <ReviewDecisionPanel key={course.id} course={course} />
          <ReviewStandardsCard />
        </aside>
      </div>
    </div>
  );
}
