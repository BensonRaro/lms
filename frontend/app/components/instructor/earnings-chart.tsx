import {
  HiOutlineCurrencyDollar,
  HiOutlineTrendingUp,
} from "react-icons/hi";
import type { InstructorEarningsPoint } from "@/lib/api/instructor-analytics";
import { formatUsd } from "@/lib/api/courses";

const MONTH_LABEL = new Intl.DateTimeFormat("en", {
  month: "short",
  timeZone: "UTC",
});

const MONTH_TITLE = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function monthDate(month: string) {
  return new Date(`${month}-01T00:00:00Z`);
}

function monthLabel(month: string) {
  const date = monthDate(month);
  return Number.isNaN(date.getTime()) ? month : MONTH_LABEL.format(date);
}

function monthTitle(month: string) {
  const date = monthDate(month);
  return Number.isNaN(date.getTime()) ? month : MONTH_TITLE.format(date);
}

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`;
}

/**
 * Monthly paid-course revenue for the instructor analytics page. Hand-built
 * bar chart: every bar keeps its amount and month visible, and zero months are
 * marked with an em dash rather than relying on color alone.
 */
export function EarningsChart({
  points = [],
}: {
  points?: InstructorEarningsPoint[];
}) {
  const totalCents = points.reduce(
    (total, point) => total + point.earningsCents,
    0,
  );
  const maxCents = Math.max(
    0,
    ...points.map((point) => point.earningsCents),
  );
  const hasEarnings = points.some((point) => point.earningsCents > 0);
  const monthCount = points.length || 6;

  return (
    <section className="rounded-[28px] border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            Earnings
          </h2>
          <p className="mt-1 max-w-xl text-sm text-slate-500">
            Monthly revenue from paid course enrollments over the last{" "}
            {monthCount} months.
          </p>
        </div>
        <div className="rounded-2xl bg-slate-50 px-4 py-2 text-right">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Last {monthCount} months
          </p>
          <p className="text-lg font-extrabold tracking-tight text-foreground">
            {formatUsd(totalCents)}
          </p>
        </div>
      </div>

      {hasEarnings ? (
        <ul
          aria-label={`Monthly earnings for the last ${monthCount} months`}
          className="mt-6 flex h-56 items-end gap-2 sm:gap-4"
        >
          {points.map((point) => {
            const share =
              maxCents === 0
                ? 0
                : Math.round((point.earningsCents / maxCents) * 100);
            const height =
              point.earningsCents === 0 ? 0 : Math.max(share, 4);
            const description = `${monthTitle(point.month)}: ${formatUsd(
              point.earningsCents,
            )} from ${plural(
              point.purchaseCount,
              "paid enrollment",
              "paid enrollments",
            )}`;

            return (
              <li
                key={point.month}
                title={description}
                aria-label={description}
                tabIndex={0}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <span className="max-w-full truncate text-[10px] font-semibold text-slate-500 sm:text-[11px]">
                  {point.earningsCents === 0
                    ? "—"
                    : formatUsd(point.earningsCents)}
                </span>
                <div
                  aria-hidden
                  className="flex w-full flex-1 items-end rounded-xl bg-slate-50 px-1.5 pt-1.5"
                >
                  <div
                    className="w-full rounded-lg bg-primary/85 transition-[height] duration-300"
                    style={{ height: `${height}%` }}
                  />
                </div>
                <span className="text-[11px] font-medium text-slate-500">
                  {monthLabel(point.month)}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-200 px-5 py-10 text-center">
          <HiOutlineCurrencyDollar
            aria-hidden
            className="mx-auto size-6 text-slate-400"
          />
          <p className="mt-2 text-sm font-semibold text-foreground">
            No earnings in the last {monthCount} months
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            When learners enroll in one of your paid courses, monthly revenue
            will appear here.
          </p>
        </div>
      )}

      {hasEarnings ? (
        <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
          <HiOutlineTrendingUp aria-hidden className="size-4" />
          Bars scale to your best month; hover or focus a bar for its exact
          total.
        </p>
      ) : null}
    </section>
  );
}
