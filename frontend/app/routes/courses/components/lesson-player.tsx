import { useEffect, useState } from "react";
import {
  HiOutlineCheck,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from "react-icons/hi";
import type { LearnerCourse } from "@/lib/api/learning";
import { useCompleteLesson } from "@/lib/hooks/use-learning";
import { useLessonHeartbeat } from "@/lib/hooks/use-lesson-heartbeat";
import { adjacentLessons, type FlatLesson } from "@/lib/learning-utils";
import { cn } from "@/lib/utils";
import { LessonVideo } from "./lesson-video";

const AUTO_ADVANCE_SECONDS = 8;

type LessonPlayerProps = {
  courseId: string;
  course: LearnerCourse;
  entry: FlatLesson;
  /** Owners and staff can watch but never write progress. */
  canTrack: boolean;
  onSelectLesson: (lessonId: string) => void;
};

/**
 * The enrolled lesson player: video, heartbeat, manual completion and the
 * cancellable next-lesson countdown that starts when the video ends.
 */
export function LessonPlayer({
  courseId,
  course,
  entry,
  canTrack,
  onSelectLesson,
}: LessonPlayerProps) {
  const { lesson } = entry;
  const { previous, next } = adjacentLessons(course, lesson.id);
  const heartbeat = useLessonHeartbeat({
    courseId,
    lessonId: lesson.id,
    initialBeat: lesson.beat,
    enabled: canTrack && lesson.hasVideo,
  });
  const complete = useCompleteLesson(courseId, lesson.id);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [finishedCourse, setFinishedCourse] = useState(false);
  const nextId = next?.lesson.id ?? null;

  useEffect(() => {
    if (countdown === null) return;

    if (countdown <= 0) {
      if (nextId) onSelectLesson(nextId);
      setCountdown(null);
      return;
    }

    const timer = window.setTimeout(
      () => setCountdown((value) => (value === null ? null : value - 1)),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [countdown, nextId, onSelectLesson]);

  const markComplete = () => {
    if (!canTrack || lesson.completed || complete.isPending) return;
    heartbeat.flush();
    complete.mutate(undefined, {
      onSuccess: () => {
        if (!next) setFinishedCourse(true);
      },
    });
  };

  const handleEnded = () => {
    heartbeat.flush();

    if (canTrack && !lesson.completed) complete.mutate();

    if (next) {
      setFinishedCourse(false);
      setCountdown(AUTO_ADVANCE_SECONDS);
    } else if (canTrack) {
      setFinishedCourse(true);
    }
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-[26px] border border-white bg-black shadow-soft-3d">
        <LessonVideo
          courseId={courseId}
          lesson={lesson}
          initialTimeMs={lesson.completed ? 0 : lesson.lastPositionMs}
          onProgress={heartbeat.report}
          onPlayingChange={heartbeat.setPlaying}
          onEnded={handleEnded}
        />
      </div>

      {countdown !== null && next ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[26px] border border-primary/15 bg-primary-soft/70 px-5 py-4"
        >
          <p className="text-sm text-foreground">
            Up next in{" "}
            <span className="font-bold tabular-nums">{countdown}s</span>:{" "}
            <span className="font-semibold">{next.lesson.title}</span>
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCountdown(null);
                onSelectLesson(next.lesson.id);
              }}
              className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-indigo-600"
            >
              Play next
            </button>
            <button
              type="button"
              onClick={() => setCountdown(null)}
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:text-foreground"
            >
              Stay here
            </button>
          </div>
        </div>
      ) : null}

      {canTrack && (finishedCourse || (!next && lesson.completed)) ? (
        <div className="rounded-[26px] border border-emerald-100 bg-emerald-50/70 px-5 py-4">
          <p className="text-sm font-bold text-emerald-800">
            You&apos;ve completed this course
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-emerald-700">
            Every lesson is marked complete. Revisit any lesson from the
            curriculum whenever you want a refresher.
          </p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[26px] border border-white bg-white px-4 py-3 shadow-soft-3d">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => previous && onSelectLesson(previous.lesson.id)}
            disabled={!previous}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <HiOutlineChevronLeft className="size-4" />
            Previous
          </button>
          <button
            type="button"
            onClick={() => next && onSelectLesson(next.lesson.id)}
            disabled={!next}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <HiOutlineChevronRight className="size-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          {!canTrack ? (
            <span className="text-xs text-slate-400">
              Preview mode · progress isn&apos;t saved
            </span>
          ) : null}
          <button
            type="button"
            onClick={markComplete}
            disabled={!canTrack || lesson.completed || complete.isPending}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors",
              lesson.completed
                ? "bg-emerald-50 text-emerald-700"
                : "bg-primary text-primary-foreground hover:bg-indigo-600 disabled:opacity-50",
            )}
          >
            {lesson.completed ? (
              <>
                <HiOutlineCheck className="size-4" />
                Completed
              </>
            ) : complete.isPending ? (
              "Saving…"
            ) : (
              "Mark complete"
            )}
          </button>
        </div>
      </div>

      {complete.error ? (
        <p role="alert" className="text-xs text-red-600">
          We couldn&apos;t save that. Please try again.
        </p>
      ) : null}
    </div>
  );
}
