import type { Route } from "./+types/admin-people";
import {
  AdminErrorState,
  AdminSkeleton,
} from "@/components/admin/admin-states";
import { PeopleFilters } from "@/components/admin/people-filters";
import { PeopleList } from "@/components/admin/people-list";
import { PeopleSummary } from "@/components/admin/people-summary";
import { Pagination } from "@/components/globals/pagination";
import type { AdminPeopleQuery } from "@/lib/api/admin";
import { apiErrorMessage } from "@/lib/api/client";
import { useAdminPeople } from "@/lib/hooks/use-admin";
import { usePeopleParams } from "@/lib/hooks/use-people-params";
import { useSessionUser } from "@/lib/session";

const PAGE_SIZE = 10;

export function meta({}: Route.MetaArgs) {
  return [
    { title: "People · Lumina" },
    {
      name: "description",
      content:
        "Browse every learner, instructor and staff account on the platform.",
    },
  ];
}

/**
 * Admin people directory: unfiltered role totals above a paged, searchable
 * list of accounts. The layout already gated the staff role and the backend
 * scopes every query to staff sessions.
 */
export default function AdminPeoplePage() {
  const { user } = useSessionUser();
  const list = usePeopleParams();
  const query: AdminPeopleQuery = {
    q: list.q || undefined,
    role: list.role,
    page: list.page,
    pageSize: PAGE_SIZE,
  };
  const peopleQuery = useAdminPeople({
    query,
    enabled: Boolean(user?.id),
  });

  if (!user) {
    return <AdminSkeleton />;
  }

  const data = peopleQuery.data;

  if (peopleQuery.error && !data) {
    return (
      <AdminErrorState
        title="We couldn't load people"
        message={apiErrorMessage(
          peopleQuery.error,
          "Please try again in a moment.",
        )}
        onRetry={() => void peopleQuery.refetch()}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-violet-300">
          Directory
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
          People
        </h1>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-400">
          Every account on the platform. Search by name or email, filter by
          role, or ban an account with a documented reason.
        </p>
        {data ? (
          <p className="mt-2 text-xs text-slate-500">
            {data.total} {data.total === 1 ? "person" : "people"} match these
            filters.
          </p>
        ) : null}
      </header>

      <PeopleSummary
        summary={data?.summary}
        isPending={peopleQuery.isPending}
      />

      <PeopleFilters
        search={list.search}
        role={list.role}
        onSearchChange={list.setSearch}
        onRoleChange={list.setRole}
        onClear={list.clearFilters}
        hasFilters={list.hasFilters}
        isFetching={peopleQuery.isFetching && !peopleQuery.isPending}
      />

      <section className="rounded-[28px] border border-white/10 bg-white/[0.04] p-4 shadow-lg shadow-black/20 sm:p-6">
        <PeopleList
          people={data?.items}
          currentUserId={user.id}
          isPending={peopleQuery.isPending}
          error={peopleQuery.error}
          onRetry={() => void peopleQuery.refetch()}
          emptyTitle={
            list.hasFilters ? "No people match these filters" : "No accounts yet"
          }
          emptyHint={
            list.hasFilters
              ? "Try a different search, or clear the filters to see everyone."
              : "New accounts appear here as soon as someone signs up."
          }
        />

        {data && !peopleQuery.error ? (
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
