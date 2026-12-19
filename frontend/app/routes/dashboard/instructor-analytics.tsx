import type { Route } from "./+types/instructor-analytics";
import { AnalyticsSummary } from "@/components/instructor/analytics-summary";
import { CourseAnalyticsList } from "@/components/instructor/course-analytics-list";
import {
  DashboardErrorState,
  DashboardSkeleton,
} from "@/components/instructor/dashboard-states";
import { EarningsChart } from "@/components/instructor/earnings-chart";
import { apiErrorMessage } from "@/lib/api/client";
import { useInstructorAnalytics } from "@/lib/hooks/use-instructor-analytics";
import { useSessionUser } from "@/lib/session";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Analytics · Lumina" },
    {
      name: "description",
      content:
        "Track enrollments, completions, earnings and learner ratings across your courses.",
    },
  ];
}

/**
 * Instructor analytics: aggregate learning and feedback metrics for the
 * caller's own courses, plus a per-course performance breakdown. The dashboard
 * layout already gated the instructor role; the backend scopes every query to
 * the signed-in instructor.
 */
export default function InstructorAnalyticsPage() {
  const { user } = useSessionUser();
  const analyticsQuery = useInstructorAnalytics({
    userId: user?.id,
    enabled: Boolean(user?.id),
  });

  if (!user || (analyticsQuery.isPending && !analyticsQuery.data)) {
    return <DashboardSkeleton />;
  }

  if (analyticsQuery.error && !analyticsQuery.data) {
    return (
      <DashboardErrorState
        title="We couldn't load your analytics"
        message={apiErrorMessage(
          analyticsQuery.error,
          "Please try again in a moment.",
        )}
        onRetry={() => void analyticsQuery.refetch()}
      />
    );
  }

  const data = analyticsQuery.data;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">
          Teaching
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">
          Analytics
        </h1>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-500">
          How learners are engaging with your courses: enrollments, completion,
          feedback and earnings from paid courses, scoped to the courses you
          teach.
        </p>
      </header>

      {data ? (
        <>
          <AnalyticsSummary summary={data.summary} />
          <EarningsChart points={data.earningsTrend ?? []} />
        </>
      ) : null}

      <CourseAnalyticsList
        data={data}
        isPending={analyticsQuery.isPending}
        error={analyticsQuery.error}
        onRetry={() => void analyticsQuery.refetch()}
      />
    </div>
  );
}
