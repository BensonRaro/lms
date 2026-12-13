import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  enrollInCourse,
  fetchLearnerCourse,
  fetchLearnerLessonVideo,
  markLessonComplete,
  startCourseCheckout,
  type LearnerCourse,
} from "@/lib/api/learning";
import { applyLessonProgress } from "@/lib/learning-utils";
import { learningKeys } from "@/lib/query/keys";

/** Course page state: landing for guests, progress for enrolled learners. */
export function useLearnerCourse(courseId: string) {
  return useQuery({
    queryKey: learningKeys.course(courseId),
    queryFn: ({ signal }) => fetchLearnerCourse(courseId, signal),
    enabled: courseId.length > 0,
  });
}

/** Enrolls in a free course, then swaps the page into the player. */
export function useEnrollInCourse(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => enrollInCourse(courseId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: learningKeys.course(courseId),
      });
    },
  });
}

/**
 * Starts Stripe Checkout for a paid course and hands the browser to the hosted
 * payment page. Access unlocks only after the signed webhook confirms payment.
 */
export function useStartCheckout(courseId: string) {
  return useMutation({
    mutationFn: () => startCourseCheckout(courseId),
    onSuccess: ({ url }) => {
      window.location.assign(url);
    },
  });
}

/** Signed playback URL for one lesson; re-signed when the cache goes stale. */
export function useLearnerLessonVideo(courseId: string, lessonId: string) {
  return useQuery({
    queryKey: learningKeys.lessonVideo(courseId, lessonId),
    queryFn: ({ signal }) =>
      fetchLearnerLessonVideo(courseId, lessonId, signal),
    enabled: courseId.length > 0 && lessonId.length > 0,
    staleTime: 10 * 60 * 1000,
  });
}

/** Manual "mark complete"; merges the server's progress into the cached course. */
export function useCompleteLesson(courseId: string, lessonId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => markLessonComplete(courseId, lessonId),
    onSuccess: (result) => {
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

      // The final completion is when the server issues the certificate; refresh
      // once so the completion card can show it without a manual action.
      if (!wasComplete && isComplete && !before?.certificate) {
        void queryClient.invalidateQueries({
          queryKey: learningKeys.course(courseId),
        });
      }
    },
  });
}
