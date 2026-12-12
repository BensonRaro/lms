import { Link } from "react-router";
import {
  HiOutlineArrowRight,
  HiOutlineRefresh,
  HiOutlineStar,
} from "react-icons/hi";
import {
  CourseCard,
  CourseCardSkeleton,
} from "@/components/globals/course-card";
import { apiErrorMessage } from "@/lib/api/client";
import { useTopRatedCourses } from "@/lib/hooks/use-courses";

const TOP_RATED_LIMIT = 10;

/**
 * Home page shelf under the hero: the best-rated published courses, highest
 * average first. Guests and learners see the same list; stars come from the
 * public review summary.
 */
export function TopCourses() {
  const topRated = useTopRatedCourses(TOP_RATED_LIMIT);
  const courses = topRated.data ?? [];

  return (
    <section
      aria-labelledby="top-courses"
      className="pb-16 pt-2 sm:pb-20 sm:pt-6"
    >
      <div className="mx-auto w-full max-w-[90rem] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex rounded-full bg-primary-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
              Learner favourites
            </p>
            <h2
              id="top-courses"
              className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
            >
              Most rated courses
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base">
              The courses learners score highest, with their star average and
              how many reviews back it.
            </p>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 rounded-full border-2 border-slate-100 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20"
          >
            Browse all courses
            <HiOutlineArrowRight aria-hidden className="size-4" />
          </Link>
        </div>

        {topRated.isPending ? (
          <div
            aria-busy="true"
            className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
          >
            {Array.from({ length: TOP_RATED_LIMIT }, (_, index) => (
              <CourseCardSkeleton key={index} />
            ))}
          </div>
        ) : topRated.error ? (
          <div className="mt-6 rounded-[26px] border border-red-100 bg-red-50/50 px-6 py-10 text-center">
            <p className="text-sm text-slate-600">
              {apiErrorMessage(
                topRated.error,
                "We couldn't load the top-rated courses. Please try again.",
              )}
            </p>
            <button
              type="button"
              onClick={() => void topRated.refetch()}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm transition-colors hover:text-foreground"
            >
              <HiOutlineRefresh aria-hidden className="size-4" />
              Try again
            </button>
          </div>
        ) : courses.length === 0 ? (
          <div className="mt-6 rounded-[26px] border border-dashed border-slate-200 bg-white/70 px-6 py-12 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-amber-50 text-amber-500">
              <HiOutlineStar aria-hidden className="size-6" />
            </span>
            <p className="mt-3 text-sm font-semibold text-foreground">
              No learner ratings yet
            </p>
            <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-slate-500">
              Courses appear here as soon as learners review them. Browse the
              catalog to find something to start today.
            </p>
            <Link
              to="/courses"
              className="mt-4 inline-flex rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-indigo-600"
            >
              Browse courses
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
