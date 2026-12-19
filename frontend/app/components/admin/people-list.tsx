import { HiOutlineRefresh, HiOutlineUsers } from "react-icons/hi";
import type { AdminUser } from "@/lib/api/admin";
import { apiErrorMessage } from "@/lib/api/client";
import { PeopleRow } from "./people-row";

/**
 * The admin people directory list. Owns loading, error and empty states so the
 * route stays thin; each row shows the account, its role and ban controls.
 */
export function PeopleList({
  people,
  currentUserId,
  isPending,
  error,
  onRetry,
  emptyTitle,
  emptyHint,
}: {
  people: AdminUser[] | undefined;
  currentUserId: string;
  isPending: boolean;
  error: unknown;
  onRetry: () => void;
  emptyTitle: string;
  emptyHint: string;
}) {
  if (isPending) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Loading people">
        {[0, 1, 2, 3].map((key) => (
          <div
            key={key}
            className="h-16 animate-pulse rounded-2xl bg-white/[0.04]"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5 text-center">
        <p className="text-sm text-slate-300">
          {apiErrorMessage(error, "Could not load people.")}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/15"
        >
          <HiOutlineRefresh className="size-4" />
          Try again
        </button>
      </div>
    );
  }

  if (!people || people.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-10 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/15 text-violet-300">
          <HiOutlineUsers aria-hidden className="size-6" />
        </span>
        <p className="mt-3 text-sm font-semibold text-white">{emptyTitle}</p>
        <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-slate-400">
          {emptyHint}
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-white/5">
      {people.map((person) => (
        <PeopleRow
          key={person.id}
          person={person}
          currentUserId={currentUserId}
        />
      ))}
    </ul>
  );
}
