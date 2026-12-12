import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  addCourseComment,
  fetchCourseReviews,
  saveCourseRating,
} from "@/lib/api/reviews";
import { courseKeys, reviewKeys } from "@/lib/query/keys";

/** Comments load ten at a time; the backend caps the page size at fifty. */
export const REVIEW_PAGE_SIZE = 10;

/**
 * All review data for a course. Pages accumulate so "Load more" appends without
 * dropping what the learner already read.
 */
export function useCourseReviews(courseId: string) {
  return useInfiniteQuery({
    queryKey: reviewKeys.course(courseId),
    queryFn: ({ pageParam, signal }) =>
      fetchCourseReviews(courseId, pageParam, REVIEW_PAGE_SIZE, signal),
    initialPageParam: 1,
    getNextPageParam: (last) => {
      const loaded = last.comments.page * last.comments.pageSize;
      return loaded < last.comments.total
        ? last.comments.page + 1
        : undefined;
    },
    enabled: courseId.length > 0,
    staleTime: 30_000,
  });
}

/** Saves the learner's single rating, then refreshes the summary. */
export function useRateCourse(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (value: number) => saveCourseRating(courseId, value),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: reviewKeys.course(courseId),
      });
      // The home page's top-rated shelf is derived from the same stars.
      void queryClient.invalidateQueries({ queryKey: courseKeys.all });
    },
  });
}

/** Posts one comment; learners may post as many as they want. */
export function useAddComment(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: string) => addCourseComment(courseId, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: reviewKeys.course(courseId),
      });
    },
  });
}
