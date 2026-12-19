import { useQuery } from "@tanstack/react-query";
import { fetchInstructorAnalytics } from "@/lib/api/instructor-analytics";
import { analyticsKeys } from "@/lib/query/keys";

/**
 * Aggregated analytics for the signed-in instructor's own courses. Keyed by
 * user id so one account never reads another account's cached metrics, and
 * `enabled` keeps it quiet until the session resolves.
 */
export function useInstructorAnalytics({
  userId,
  enabled,
}: {
  userId: string | undefined;
  enabled: boolean;
}) {
  return useQuery({
    queryKey: analyticsKeys.instructor(userId ?? "anonymous"),
    queryFn: ({ signal }) => fetchInstructorAnalytics(signal),
    enabled,
  });
}
