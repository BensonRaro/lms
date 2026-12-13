import { Link } from "react-router";
import { HiOutlineArrowLeft } from "react-icons/hi";
import { Brand } from "@/components/globals/brand";
import type { LearnerCourse } from "@/lib/api/learning";
import type { LearningTab } from "@/lib/hooks/use-learning-params";
import {
  findFlatLesson,
  preferredLessonId,
} from "@/lib/learning-utils";
import { cn } from "@/lib/utils";
import { CourseProgress } from "./course-progress";
import { CourseCertificate } from "./course-certificate";
import { CourseReviews } from "./course-reviews";
import { CurriculumList } from "./curriculum-list";
import { LessonContent } from "./lesson-content";
import { LessonPlayer } from "./lesson-player";

type LearnWorkspaceProps = {
  course: LearnerCourse;
  requestedLessonId: string | null;
  tab: LearningTab;
  onSelectLesson: (lessonId: string) => void;
  onSelectTab: (tab: LearningTab) => void;
};

/**
 * The enrolled learning view: distraction-free header, player, lesson tabs and
 * a curriculum sidebar that collapses below the player on small screens.
 */
export function LearnWorkspace({
  course,
  requestedLessonId,
  tab,
  onSelectLesson,
  onSelectTab,
}: LearnWorkspaceProps) {
  const selectedId = preferredLessonId(course, requestedLessonId);
  const entry = findFlatLesson(course, selectedId);
  const canTrack = Boolean(course.enrollment);

  if (!entry) {
    return (
      <main className="mx-auto grid min-h-screen max-w-2xl place-items-center px-4">
        <div className="rounded-[26px] border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-semibold text-foreground">
            This course has no lessons yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Check back after the instructor adds the curriculum.
          </p>
          <Link
            to="/courses"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-indigo-600"
          >
            <HiOutlineArrowLeft className="size-4" />
            Browse courses
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-[90rem] flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Brand />
          <span aria-hidden className="hidden h-6 w-px bg-slate-200 sm:block" />
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-semibold text-slate-500 transition-colors hover:text-foreground"
          >
            <HiOutlineArrowLeft className="size-3.5" />
            All courses
          </Link>

          <div className="ml-auto flex min-w-0 items-center gap-3">
            <p className="hidden max-w-64 truncate text-sm font-semibold text-foreground md:block">
              {course.title}
            </p>
            <CourseProgress
              progress={course.progress}
              className="hidden w-44 sm:block"
            />
            <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary sm:hidden">
              {course.progress.percent}%
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-[90rem] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-8 lg:py-8">
        <div className="min-w-0">
          <div className="mb-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
              {entry.sectionTitle || "Course"} · Lesson {entry.index + 1} of{" "}
              {course.lessonCount}
            </p>
            <h1 className="mt-1 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              {entry.lesson.title || "Untitled lesson"}
            </h1>
          </div>

          <LessonPlayer
            key={entry.lesson.id}
            courseId={course.id}
            course={course}
            entry={entry}
            canTrack={canTrack}
            onSelectLesson={onSelectLesson}
          />

          <CourseCertificate course={course} />

          <div className="mt-6 overflow-hidden rounded-[26px] border border-white bg-white shadow-soft-3d">
            <div
              role="tablist"
              aria-label="Lesson and course information"
              className="flex items-center gap-1 border-b border-slate-100 p-2"
            >
              <TabButton
                selected={tab === "overview"}
                onClick={() => onSelectTab("overview")}
                controls="lesson-overview-panel"
              >
                Overview
              </TabButton>
              <TabButton
                selected={tab === "reviews"}
                onClick={() => onSelectTab("reviews")}
                controls="lesson-reviews-panel"
              >
                Reviews
              </TabButton>
            </div>

            <div className="p-5 sm:p-7">
              {tab === "overview" ? (
                <div
                  id="lesson-overview-panel"
                  role="tabpanel"
                  aria-label="Lesson overview"
                >
                  <LessonContent lesson={entry.lesson} />
                  {!canTrack ? (
                    <p className="mt-6 rounded-2xl bg-slate-50 px-4 py-3 text-xs text-slate-500">
                      You&apos;re viewing this course as its author or staff.
                      Progress is saved for enrolled learners only.
                    </p>
                  ) : null}
                </div>
              ) : (
                <div
                  id="lesson-reviews-panel"
                  role="tabpanel"
                  aria-label="Course reviews"
                >
                  <CourseReviews
                    courseId={course.id}
                    canReview={canTrack}
                    signedIn
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-[88px] lg:self-start">
          <CurriculumList
            course={course}
            currentLessonId={entry.lesson.id}
            onSelectLesson={onSelectLesson}
          />
        </aside>
      </main>
    </div>
  );
}

function TabButton({
  selected,
  onClick,
  controls,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  controls: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls={controls}
      onClick={onClick}
      className={cn(
        "inline-flex items-center rounded-full px-3.5 py-2 text-sm font-semibold transition-colors",
        selected
          ? "bg-primary-soft text-primary"
          : "text-slate-500 hover:bg-slate-50 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
