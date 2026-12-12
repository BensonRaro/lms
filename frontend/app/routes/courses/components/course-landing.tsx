import { Link } from "react-router";
import { HiOutlineArrowLeft } from "react-icons/hi";
import { SiteHeader } from "@/components/globals/site-header";
import type { LearnerCourse } from "@/lib/api/learning";
import { findFlatLesson, flattenLessons } from "@/lib/learning-utils";
import { CourseLandingHero } from "./course-landing-hero";
import { CourseReviews } from "./course-reviews";
import { CurriculumList } from "./curriculum-list";
import { LessonContent } from "./lesson-content";

type CourseLandingProps = {
  course: LearnerCourse;
  requestedLessonId: string | null;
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
 * The public course page: syllabus, author description, free-preview player and
 * the enrollment or checkout call to action.
 */
export function CourseLanding({
  course,
  requestedLessonId,
  onSelectLesson,
  onEnroll,
  enrollPending,
  enrollError,
  onCheckout,
  checkoutPending,
  checkoutError,
  signedIn,
  sessionPending,
}: CourseLandingProps) {
  const requested = findFlatLesson(course, requestedLessonId);
  const preview = requested && !requested.lesson.locked ? requested : null;
  const firstPreview =
    flattenLessons(course)
      .map((entry) => entry.lesson)
      .find((lesson) => lesson.isPreview && !lesson.locked) ?? null;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[480px] overflow-hidden bg-gradient-to-b from-accent via-accent/60 to-background"
      >
        <div className="absolute inset-0 bg-grid-soft [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="absolute -left-24 top-10 size-72 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <SiteHeader />

      <main className="relative mx-auto w-full max-w-[90rem] px-4 pb-20 pt-2 sm:px-6 lg:px-8">
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 rounded-full px-1 py-2 text-xs font-semibold text-slate-500 transition-colors hover:text-foreground"
        >
          <HiOutlineArrowLeft className="size-3.5" />
          Back to all courses
        </Link>

        <CourseLandingHero
          course={course}
          preview={preview}
          firstPreview={firstPreview}
          onSelectLesson={onSelectLesson}
          onEnroll={onEnroll}
          enrollPending={enrollPending}
          enrollError={enrollError}
          onCheckout={onCheckout}
          checkoutPending={checkoutPending}
          checkoutError={checkoutError}
          signedIn={signedIn}
          sessionPending={sessionPending}
        />

        {preview ? (
          <section className="mt-6 rounded-[26px] border border-white bg-white p-6 shadow-soft-3d sm:p-8">
            <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
              Previewing this lesson
            </p>
            <div className="mt-3">
              <LessonContent lesson={preview.lesson} />
            </div>
          </section>
        ) : null}

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 space-y-6">
            <section className="rounded-[26px] border border-white bg-white p-6 shadow-soft-3d sm:p-8">
              <h2 className="text-lg font-extrabold tracking-tight text-foreground">
                About this course
              </h2>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-7 text-slate-700">
                {course.description ||
                  "The instructor is still writing this description."}
              </p>
            </section>

            <section className="rounded-[26px] border border-white bg-white p-6 shadow-soft-3d sm:p-8">
              <CourseReviews
                courseId={course.id}
                canReview={false}
                signedIn={signedIn}
              />
            </section>
          </div>

          <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <CurriculumList
              course={course}
              currentLessonId={preview?.lesson.id ?? null}
              onSelectLesson={onSelectLesson}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}
