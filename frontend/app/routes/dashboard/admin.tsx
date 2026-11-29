import type { Route } from "./+types/admin";
import { AdminBreakdown } from "@/components/admin/admin-breakdown";
import {
  AdminErrorState,
  AdminSkeleton,
} from "@/components/admin/admin-states";
import { AdminStats } from "@/components/admin/admin-stats";
import { ReviewQueuePanel } from "@/components/admin/review-queue-panel";
import { ReviewStandardsCard } from "@/components/admin/review-standards";
import { apiErrorMessage } from "@/lib/api/client";
import { useAdminOverview, useReviewQueue } from "@/lib/hooks/use-admin";
import { useSessionUser } from "@/lib/session";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Admin console · Lumina" },
    {
      name: "description",
      content: "Review course submissions and keep the catalog healthy.",
    },
  ];
}

export default function AdminDashboardPage() {
  const { user } = useSessionUser();
  const enabled = Boolean(user?.id);
  const overviewQuery = useAdminOverview({ enabled });
  const queueQuery = useReviewQueue({ enabled });

  if (!user) {
    return <AdminSkeleton />;
  }

  const firstName = (user.name || "there").split(" ")[0];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.04] p-6 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur-sm sm:p-9">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-primary/20 blur-3xl"
        />
        <div className="relative">
          <span className="inline-flex rounded-full bg-primary/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-300">
            Admin
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Welcome, {firstName}
          </h1>
          <p className="mt-2 max-w-xl text-base leading-relaxed text-slate-400">
            Review what instructors submit, keep course quality high, and watch
            the catalog grow.
          </p>
        </div>
      </section>

      {overviewQuery.error ? (
        <AdminErrorState
          title="We couldn't load platform counts"
          message={apiErrorMessage(
            overviewQuery.error,
            "Please try again in a moment.",
          )}
          onRetry={() => void overviewQuery.refetch()}
        />
      ) : (
        <AdminStats
          overview={overviewQuery.data}
          isPending={overviewQuery.isPending}
        />
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1.55fr_1fr]">
        <ReviewQueuePanel
          courses={queueQuery.data}
          isPending={queueQuery.isPending}
          error={queueQuery.error}
          onRetry={() => void queueQuery.refetch()}
        />

        <aside className="space-y-6">
          <ReviewStandardsCard />
          <AdminBreakdown
            overview={overviewQuery.data}
            isPending={overviewQuery.isPending}
          />
        </aside>
      </div>
    </div>
  );
}
