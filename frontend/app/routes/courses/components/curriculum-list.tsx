import {
  HiOutlineCheckCircle,
  HiOutlineLockClosed,
  HiOutlinePlay,
} from "react-icons/hi";
import type { LearnerCourse } from "@/lib/api/learning";
import { lessonStatusLabel } from "@/lib/learning-utils";
import { cn } from "@/lib/utils";
import { CourseProgress } from "./course-progress";

type CurriculumListProps = {
  course: LearnerCourse;
  currentLessonId: string | null;
  onSelectLesson: (lessonId: string) => void;
};

/**
 * Sections and lessons for the landing page and the player sidebar. Locked
 * lessons stay visible (the syllabus is part of the sales pitch) but cannot be
 * opened until enrollment.
 */
export function CurriculumList({
  course,
  currentLessonId,
  onSelectLesson,
}: CurriculumListProps) {
  return (
    <section
      aria-label="Course curriculum"
      className="overflow-hidden rounded-[26px] border border-white bg-white shadow-soft-3d"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="text-sm font-bold text-foreground">Course curriculum</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {course.sections.length}{" "}
            {course.sections.length === 1 ? "section" : "sections"} ·{" "}
            {course.lessonCount}{" "}
            {course.lessonCount === 1 ? "lesson" : "lessons"}
          </p>
        </div>
        {course.enrollment ? (
          <CourseProgress progress={course.progress} className="w-40" />
        ) : null}
      </div>

      <ol className="max-h-[68vh] overflow-y-auto">
        {course.sections.map((section, sectionIndex) => (
          <li key={section.id}>
            <div className="border-y border-slate-100 bg-slate-50/70 px-5 py-2.5 first:border-t-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Section {sectionIndex + 1}
              </p>
              <p className="text-sm font-semibold text-foreground">
                {section.title || "Untitled section"}
              </p>
            </div>

            <ul className="divide-y divide-slate-50">
              {section.lessons.map((lesson, lessonIndex) => {
                const active = lesson.id === currentLessonId;
                const locked = lesson.locked;

                return (
                  <li key={lesson.id}>
                    <button
                      type="button"
                      onClick={() => onSelectLesson(lesson.id)}
                      disabled={locked}
                      aria-current={active ? "step" : undefined}
                      className={cn(
                        "flex w-full items-start gap-3 px-5 py-3 text-left transition-colors",
                        locked
                          ? "cursor-not-allowed opacity-60"
                          : "hover:bg-slate-50",
                        active && "bg-primary-soft/60 hover:bg-primary-soft/60",
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "mt-0.5 grid size-7 shrink-0 place-items-center rounded-full",
                          locked
                            ? "bg-slate-100 text-slate-400"
                            : lesson.completed
                              ? "bg-emerald-50 text-emerald-600"
                              : active
                                ? "bg-primary text-primary-foreground"
                                : "bg-primary-soft text-primary",
                        )}
                      >
                        {locked ? (
                          <HiOutlineLockClosed className="size-3.5" />
                        ) : lesson.completed ? (
                          <HiOutlineCheckCircle className="size-4" />
                        ) : (
                          <HiOutlinePlay className="size-3.5" />
                        )}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block text-sm font-medium",
                            active ? "text-primary" : "text-foreground",
                          )}
                        >
                          {lessonIndex + 1}. {lesson.title || "Untitled lesson"}
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                          {lesson.isPreview ? (
                            <span className="font-semibold text-primary">
                              Free preview
                            </span>
                          ) : null}
                          <span>{lessonStatusLabel(lesson)}</span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>

      {course.access !== "full" ? (
        <p className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs text-slate-500">
          {course.access === "checkout_required"
            ? "Checkout is coming soon. Free-preview lessons are open now."
            : "Enroll to unlock every lesson and save your progress."}
        </p>
      ) : null}
    </section>
  );
}
