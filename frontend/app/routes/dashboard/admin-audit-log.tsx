import type { Route } from "./+types/admin-audit-log";
import {
  AdminErrorState,
  AdminSkeleton,
} from "@/components/admin/admin-states";
import { AuditLogFilters } from "@/components/admin/audit-log-filters";
import { AuditLogList } from "@/components/admin/audit-log-list";
import { AuditLogSummary } from "@/components/admin/audit-log-summary";
import { Pagination } from "@/components/globals/pagination";
import type { AdminAuditLogQuery } from "@/lib/api/admin";
import { apiErrorMessage } from "@/lib/api/client";
import { useAdminAuditLogs } from "@/lib/hooks/use-admin";
import { useAuditLogParams } from "@/lib/hooks/use-audit-log-params";
import { useSessionUser } from "@/lib/session";

const PAGE_SIZE = 10;

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Audit log · Lumina" },
    {
      name: "description",
      content:
        "Review the append-only trail of sensitive changes across the platform.",
    },
  ];
}

/**
 * Admin audit log: unfiltered event totals above a paged, category-filtered
 * trail of sensitive changes. The layout gates the staff role and the backend
 * scopes every query to staff sessions.
 */
export default function AdminAuditLogPage() {
  const { user } = useSessionUser();
  const list = useAuditLogParams();
  const query: AdminAuditLogQuery = {
    category: list.category,
    page: list.page,
    pageSize: PAGE_SIZE,
  };
  const auditQuery = useAdminAuditLogs({
    query,
    enabled: Boolean(user?.id),
  });

  if (!user) {
    return <AdminSkeleton />;
  }

  const data = auditQuery.data;

  if (auditQuery.error && !data) {
    return (
      <AdminErrorState
        title="We couldn't load the audit log"
        message={apiErrorMessage(
          auditQuery.error,
          "Please try again in a moment.",
        )}
        onRetry={() => void auditQuery.refetch()}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-violet-300">
          Oversight
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
          Audit log
        </h1>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-400">
          An append-only record of sensitive changes across the platform:
          course reviews, instructor profiles and purchases.
        </p>
        {data ? (
          <p className="mt-2 text-xs text-slate-500">
            {data.total} {data.total === 1 ? "entry" : "entries"} match these
            filters.
          </p>
        ) : null}
      </header>

      <AuditLogSummary
        summary={data?.summary}
        isPending={auditQuery.isPending}
      />

      <AuditLogFilters
        category={list.category}
        onCategoryChange={list.setCategory}
        isFetching={auditQuery.isFetching && !auditQuery.isPending}
      />

      <section className="rounded-[28px] border border-white/10 bg-white/[0.04] p-4 shadow-lg shadow-black/20 sm:p-6">
        <AuditLogList
          entries={data?.items}
          isPending={auditQuery.isPending}
          error={auditQuery.error}
          onRetry={() => void auditQuery.refetch()}
          emptyTitle={
            list.category === "all"
              ? "No audit events yet"
              : "No events in this category yet"
          }
          emptyHint={
            list.category === "all"
              ? "Course reviews, profile updates and purchases will be recorded here."
              : "Switch back to all events to see the rest of the trail."
          }
        />

        {data && !auditQuery.error ? (
          <Pagination
            tone="dark"
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            onPageChange={list.setPage}
          />
        ) : null}
      </section>
    </div>
  );
}
