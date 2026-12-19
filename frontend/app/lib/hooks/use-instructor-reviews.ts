import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  fetchInstructorReviews,
  type InstructorReviewsQuery,
} from "@/lib/api/instructor-reviews";
import { reviewKeys } from "@/lib/query/keys";

/** Feedback pages match the public review section: ten entries at a time. */
export const INSTRUCTOR_REVIEW_PAGE_SIZE = 10;

/**
 * One page of the signed-in instructor's ratings and comments. The key is
 * user-scoped and includes the filter and page so accounts and tabs never
 * share cached feedback.
 */
export function useInstructorReviews({
  userId,
  query,
  enabled,
}: {
  userId: string | undefined;
  query: InstructorReviewsQuery;
  enabled: boolean;
}) {
  return useQuery({
    queryKey: reviewKeys.instructor(userId ?? "anonymous", query),
    queryFn: ({ signal }) => fetchInstructorReviews(query, signal),
    enabled,
    // Keep the current page readable while the next tab/page loads.
    placeholderData: keepPreviousData,
  });
}
