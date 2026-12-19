import {
  HiOutlineBookOpen,
  HiOutlineCurrencyDollar,
  HiOutlineDocumentText,
  HiOutlineRefresh,
  HiOutlineUsers,
} from "react-icons/hi";
import type {
  AdminAuditLogEntry,
  AuditLogCategory,
} from "@/lib/api/admin";
import { apiErrorMessage } from "@/lib/api/client";
import { cn } from "@/lib/utils";

const TIMESTAMP_FORMAT = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const CATEGORY_META: Record<
  AuditLogCategory,
  { icon: typeof HiOutlineBookOpen; tone: string }
> = {
  courses: {
    icon: HiOutlineBookOpen,
    tone: "bg-primary/15 text-violet-200",
  },
  accounts: {
    icon: HiOutlineUsers,
    tone: "bg-sky-500/10 text-sky-300",
  },
  purchases: {
    icon: HiOutlineCurrencyDollar,
    tone: "bg-emerald-500/10 text-emerald-300",
  },
  other: {
    icon: HiOutlineDocumentText,
    tone: "bg-white/5 text-slate-300",
  },
};

function timestampLabel(createdAt: string | null) {
  if (!createdAt) return "—";
  const date = new Date(createdAt);
  return Number.isNaN(date.getTime()) ? "—" : TIMESTAMP_FORMAT.format(date);
}

function humanizeTargetType(targetType: string) {
  const words = targetType.replace(/[_-]+/g, " ").trim().toLowerCase();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : "Record";
}

function actorText(actor: AdminAuditLogEntry["actor"]) {
  const name = actor.name ?? "Unknown account";
  return actor.email ? `${name} (${actor.email})` : name;
}

function targetText(entry: AdminAuditLogEntry) {
  if (entry.targetLabel) return entry.targetLabel;
  const type = humanizeTargetType(entry.targetType);
  const shortId = entry.targetId.slice(0, 8);
  return shortId ? `${type} ${shortId}` : type;
}

/**
 * The admin audit log list. Owns loading, error and empty states; each row
 * shows what happened, who did it, what it touched and a safe detail line.
 */
export function AuditLogList({
  entries,
  isPending,
  error,
  onRetry,
  emptyTitle,
  emptyHint,
}: {
  entries: AdminAuditLogEntry[] | undefined;
  isPending: boolean;
  error: unknown;
  onRetry: () => void;
  emptyTitle: string;
  emptyHint: string;
}) {
  if (isPending) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Loading audit log">
        {[0, 1, 2, 3].map((key) => (
          <div
            key={key}
            className="h-20 animate-pulse rounded-2xl bg-white/[0.04]"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5 text-center">
        <p className="text-sm text-slate-300">
          {apiErrorMessage(error, "Could not load the audit log.")}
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

  if (!entries || entries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-10 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/15 text-violet-300">
          <HiOutlineDocumentText aria-hidden className="size-6" />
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
      {entries.map((entry) => {
        const meta = CATEGORY_META[entry.category];
        const Icon = meta.icon;

        return (
          <li
            key={entry.id}
            className="flex items-start gap-3 px-2 py-4 sm:gap-4"
          >
            <span
              className={cn(
                "mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl",
                meta.tone,
              )}
            >
              <Icon aria-hidden className="size-4" />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <p className="text-sm font-semibold text-white">
                  {entry.actionLabel}
                </p>
                <time
                  dateTime={entry.createdAt ?? undefined}
                  className="text-xs text-slate-500"
                >
                  {timestampLabel(entry.createdAt)}
                </time>
              </div>

              <p className="mt-0.5 break-words text-xs leading-relaxed text-slate-400">
                <span className="text-slate-300">{actorText(entry.actor)}</span>
                {" · "}
                {targetText(entry)}
              </p>

              {entry.detail ? (
                <p className="mt-1.5 break-words rounded-xl bg-white/[0.03] px-3 py-2 text-xs leading-relaxed text-slate-300">
                  {entry.detail}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
