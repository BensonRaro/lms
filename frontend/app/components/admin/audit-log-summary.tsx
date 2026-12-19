import {
  HiOutlineBookOpen,
  HiOutlineCurrencyDollar,
  HiOutlineDocumentText,
  HiOutlineUsers,
} from "react-icons/hi";
import type { AdminAuditLogSummary } from "@/lib/api/admin";

/**
 * Event totals at the top of the audit log page. Counts are unfiltered so the
 * cards always describe the whole trail while the list below narrows.
 */
export function AuditLogSummary({
  summary,
  isPending,
}: {
  summary?: AdminAuditLogSummary;
  isPending: boolean;
}) {
  const cards = [
    {
      label: "Total events",
      hint: "All recorded changes",
      value: summary?.total,
      icon: HiOutlineDocumentText,
    },
    {
      label: "Course activity",
      hint: "Review decisions and edits",
      value: summary?.courses,
      icon: HiOutlineBookOpen,
    },
    {
      label: "Account activity",
      hint: "Onboarding and profiles",
      value: summary?.accounts,
      icon: HiOutlineUsers,
    },
    {
      label: "Purchases",
      hint: "Completed course payments",
      value: summary?.purchases,
      icon: HiOutlineCurrencyDollar,
    },
  ];

  return (
    <dl
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      aria-busy={isPending}
    >
      {cards.map((card) => (
        <div
          key={card.label}
          className="flex items-center gap-4 rounded-[24px] border border-white/10 bg-white/[0.04] p-5 shadow-lg shadow-black/20"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/15 text-violet-300">
            <card.icon aria-hidden className="size-5" />
          </span>
          <div className="min-w-0">
            {isPending || card.value === undefined ? (
              <span
                aria-hidden
                className="block h-7 w-12 animate-pulse rounded-lg bg-white/10"
              />
            ) : (
              <dd className="text-2xl font-extrabold tracking-tight text-white">
                {card.value}
              </dd>
            )}
            <dt className="text-xs font-medium text-slate-400">{card.label}</dt>
            <p className="mt-0.5 truncate text-[11px] text-slate-500">
              {card.hint}
            </p>
          </div>
        </div>
      ))}
    </dl>
  );
}
