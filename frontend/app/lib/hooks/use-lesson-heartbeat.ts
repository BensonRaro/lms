import { useCallback, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/client";
import { saveLessonProgress, type LearnerCourse } from "@/lib/api/learning";
import { applyLessonProgress } from "@/lib/learning-utils";
import { learningKeys } from "@/lib/query/keys";

const HEARTBEAT_MS = 15_000;

type Snapshot = { positionMs: number; durationMs: number };

/**
 * Sends playback position while a lesson is playing (every 15s, plus pause,
 * page hide and unmount). `beat` starts from the server's stored value so an
 * older tab's late request can never rewind the learner. Failures stay silent:
 * losing a heartbeat only costs a few seconds of resume accuracy.
 */
export function useLessonHeartbeat({
  courseId,
  lessonId,
  initialBeat,
  enabled,
}: {
  courseId: string;
  lessonId: string;
  initialBeat: number;
  enabled: boolean;
}) {
  const queryClient = useQueryClient();
  const beatRef = useRef(initialBeat);
  const snapshotRef = useRef<Snapshot>({ positionMs: 0, durationMs: 0 });
  const playingRef = useRef(false);
  const inFlightRef = useRef(false);
  const blockedRef = useRef(false);
  const enabledRef = useRef(enabled);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    beatRef.current = Math.max(beatRef.current, initialBeat);
  }, [initialBeat]);

  const report = useCallback((snapshot: Snapshot) => {
    snapshotRef.current = snapshot;
  }, []);

  const flush = useCallback(() => {
    if (!enabledRef.current || blockedRef.current || inFlightRef.current) {
      return;
    }

    const { positionMs, durationMs } = snapshotRef.current;

    // A position of zero means metadata hasn't loaded yet (or the learner is
    // at the very start). Saving it would erase a real resume point.
    if (positionMs <= 0) return;

    const beat = beatRef.current + 1;
    beatRef.current = beat;
    inFlightRef.current = true;

    void saveLessonProgress(courseId, lessonId, {
      positionMs,
      durationMs,
      beat,
    })
      .then((result) => {
        beatRef.current = Math.max(beatRef.current, result.beat);

        const before = queryClient.getQueryData<LearnerCourse>(
          learningKeys.course(courseId),
        );

        queryClient.setQueryData<LearnerCourse>(
          learningKeys.course(courseId),
          (course) => (course ? applyLessonProgress(course, result) : course),
        );

        const wasComplete =
          before !== undefined &&
          before.progress.totalLessons > 0 &&
          before.progress.completedLessons >= before.progress.totalLessons;
        const isComplete =
          result.progress.totalLessons > 0 &&
          result.progress.completedLessons >= result.progress.totalLessons;

        // Refresh once when progress first reaches 100% so the course receives
        // the certificate the server just issued.
        if (!wasComplete && isComplete && !before?.certificate) {
          void queryClient.invalidateQueries({
            queryKey: learningKeys.course(courseId),
          });
        }
      })
      .catch((error: unknown) => {
        // A revoked session or enrollment should stop the loop entirely.
        if (
          error instanceof ApiError &&
          (error.status === 401 || error.status === 403)
        ) {
          blockedRef.current = true;
        }
      })
      .finally(() => {
        inFlightRef.current = false;
      });
  }, [courseId, lessonId, queryClient]);

  // Pausing saves immediately, so a learner who stops watching keeps an
  // accurate resume point even if they never come back to this tab.
  const setPlaying = useCallback(
    (playing: boolean) => {
      const wasPlaying = playingRef.current;
      playingRef.current = playing;
      if (wasPlaying && !playing) flush();
    },
    [flush],
  );

  useEffect(() => {
    if (!enabled) return;

    const timer = window.setInterval(() => {
      if (playingRef.current) flush();
    }, HEARTBEAT_MS);

    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    const onPageHide = () => flush();

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      flush();
    };
  }, [enabled, flush]);

  return { report, setPlaying, flush };
}
