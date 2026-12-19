import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  approveReviewCourse,
  banAdminUser,
  fetchAdminAuditLogs,
  fetchAdminCourses,
  fetchAdminOverview,
  fetchAdminPeople,
  fetchReviewCourse,
  fetchReviewQueue,
  rejectReviewCourse,
  unbanAdminUser,
} from "@/lib/api/admin";
import type {
  AdminAuditLogQuery,
  AdminPeopleQuery,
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

/** A filtered page of accounts in the staff people directory. */
export function useAdminPeople({
  query,
  enabled,
}: {
  query: AdminPeopleQuery;
  enabled: boolean;
}) {
  return useQuery({
    queryKey: adminKeys.people(query),
    queryFn: () => fetchAdminPeople(query),
    enabled,
    // Keep the current rows visible while the next page or filter loads.
    placeholderData: keepPreviousData,
  });
}

/** Suspends an account and refreshes the directory and audit trail. */
export function useBanAdminUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      reason,
    }: {
      userId: string;
      reason: string;
    }) => banAdminUser(userId, reason),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

/** Restores a suspended account and refreshes the directory and audit trail. */
export function useUnbanAdminUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => unbanAdminUser(userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

/** A filtered page of the append-only audit trail, newest first. */
export function useAdminAuditLogs({
  query,
  enabled,
}: {
  query: AdminAuditLogQuery;
  enabled: boolean;
}) {
  return useQuery({
    queryKey: adminKeys.auditLogs(query),
    queryFn: () => fetchAdminAuditLogs(query),
    enabled,
    placeholderData: keepPreviousData,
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
