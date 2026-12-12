import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  approveReviewCourse,
  fetchAdminCourses,
  fetchAdminOverview,
  fetchReviewCourse,
  fetchReviewQueue,
  rejectReviewCourse,
} from "@/lib/api/admin";
import type { CourseListQuery } from "@/lib/api/courses";
import { adminKeys } from "@/lib/query/keys";

/** Platform-wide course counts for the admin console. */
export function useAdminOverview({ enabled }: { enabled: boolean }) {
  return useQuery({
    queryKey: adminKeys.overview(),
    queryFn: fetchAdminOverview,
    enabled,
  });
}

/** Courses submitted for review, oldest first. */
export function useReviewQueue({ enabled }: { enabled: boolean }) {
  return useQuery({
    queryKey: adminKeys.reviewQueue(),
    queryFn: fetchReviewQueue,
    enabled,
  });
}

/** A filtered page of every course on the platform. */
export function useAdminCourses({
  query,
  enabled,
}: {
  query: CourseListQuery;
  enabled: boolean;
}) {
  return useQuery({
    queryKey: adminKeys.courses(query),
    queryFn: () => fetchAdminCourses(query),
    enabled,
    // Keep the current page visible while the next one loads.
    placeholderData: keepPreviousData,
  });
}

/** One course opened for review. */
export function useReviewCourse({
  courseId,
  enabled,
}: {
  courseId: string;
  enabled: boolean;
}) {
  return useQuery({
    queryKey: adminKeys.course(courseId),
    queryFn: () => fetchReviewCourse(courseId),
    enabled: enabled && Boolean(courseId),
  });
}

/** Publishes a submission and refreshes the queue and dashboard counts. */
export function useApproveCourse(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => approveReviewCourse(courseId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.all });
      queryClient.removeQueries({ queryKey: adminKeys.course(courseId) });
    },
  });
}

/** Sends a submission back with the instructor-facing reason. */
export function useRejectCourse(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reason: string) => rejectReviewCourse(courseId, reason),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.all });
      queryClient.removeQueries({ queryKey: adminKeys.course(courseId) });
    },
  });
}
