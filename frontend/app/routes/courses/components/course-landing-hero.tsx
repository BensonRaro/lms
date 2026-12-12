import { Link } from "react-router";
import { HiOutlineLockClosed } from "react-icons/hi";
import { coursePriceLabel } from "@/lib/api/courses";
import type { LearnerCourse, LearnerLesson } from "@/lib/api/learning";
import type { FlatLesson } from "@/lib/learning-utils";
import { LessonVideo } from "./lesson-video";

type CourseLandingHeroProps = {
  course: LearnerCourse;
  preview: FlatLesson | null;
  firstPreview: LearnerLesson | null;
  onSelectLesson: (lessonId: string) => void;
  onEnroll: () => void;
  enrollPending: boolean;
  enrollError: string | null;
  onCheckout: () => void;
  checkoutPending: boolean;
  checkoutError: string | null;
  signedIn: boolean;
  sessionPending: boolean;
};

/**
 * Landing hero: course facts, the enrollment call to action, and either the
 * free-preview player or the course thumbnail.
 */
export function CourseLandingHero({
  course,
  preview,
  firstPreview,
  onSelectLesson,
  onEnroll,
  enrollPending,
  enrollError,
  onCheckout,
  checkoutPending,
  checkoutError,
  signedIn,
  sessionPending,
}: CourseLandingHeroProps) {
  const loginHref = `/login?next=${encodeURIComponent(`/courses/${course.id}`)}`;
  const paid = course.access === "checkout_required";
  const actionError = checkoutError ?? enrollError;

  return (
    <section className="mt-2 grid gap-7 rounded-[32px] border border-white bg-white/80 p-6 shadow-soft-3d backdrop-blur-sm sm:p-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:p-10">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-primary-soft px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
            {course.category}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold capitalize text-slate-600">
            {course.level}
          </span>
          {paid ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-700">
              <HiOutlineLockClosed className="size-3" />
              Paid course
            </span>
          ) : null}
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {course.title}
        </h1>
        {course.subtitle ? (
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            {course.subtitle}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
          <span>
            {course.lessonCount}{" "}
            {course.lessonCount === 1 ? "lesson" : "lessons"}
          </span>
          <span aria-hidden className="size-1 rounded-full bg-slate-300" />
          <span className="font-semibold text-foreground">
            {coursePriceLabel(course.pricing, course.priceCents)}
          </span>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          {sessionPending ? (
            <span
              aria-hidden
              className="inline-block h-11 w-40 animate-pulse rounded-full bg-slate-200/70"
            />
          ) : !signedIn ? (
            <Link
              to={loginHref}
              className="button-3d inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-indigo-600"
            >
              Log in to enroll
            </Link>
          ) : paid ? (
            <button
              type="button"
              onClick={onCheckout}
              disabled={checkoutPending}
              className="button-3d inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-indigo-600 disabled:opacity-60"
            >
              <HiOutlineLockClosed className="size-4" />
              {checkoutPending
                ? "Opening checkout…"
                : `Buy for ${coursePriceLabel(course.pricing, course.priceCents)}`}
            </button>
          ) : (
            <button
              type="button"
              onClick={onEnroll}
              disabled={enrollPending}
              className="button-3d inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-indigo-600 disabled:opacity-60"
            >
              {enrollPending ? "Enrolling…" : "Enroll for free"}
            </button>
          )}

          {firstPreview ? (
            <button
              type="button"
              onClick={() => onSelectLesson(firstPreview.id)}
              className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition-colors hover:text-foreground"
            >
              Preview a free lesson
            </button>
          ) : null}
        </div>

        {paid ? (
          <p className="mt-3 max-w-xl text-xs leading-relaxed text-slate-500">
            One-time payment. Every lesson unlocks as soon as Stripe confirms
            it.
          </p>
        ) : null}

        {actionError ? (
          <p
            role="alert"
            className="mt-3 rounded-2xl border border-red-100 bg-red-50/70 px-4 py-3 text-xs text-red-700"
          >
            {actionError}
          </p>
        ) : null}
      </div>

      <div className="min-w-0">
        {preview ? (
          <div className="space-y-2">
            <LessonVideo
              key={preview.lesson.id}
              courseId={course.id}
              lesson={preview.lesson}
              className="rounded-2xl"
            />
            <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
              Free preview · {preview.lesson.title}
            </p>
          </div>
        ) : course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt=""
            className="aspect-[16/10] w-full rounded-2xl object-cover shadow-soft-3d"
          />
        ) : (
          <div className="grid aspect-[16/10] place-items-center rounded-2xl bg-gradient-to-br from-primary/20 via-accent to-secondary/15">
            <span className="text-6xl" aria-hidden>
              📚
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
