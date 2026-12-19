export const EARNINGS_TREND_MONTHS = 6;

/** One month of completed course purchases, keyed as `YYYY-MM`. */
export type EarningsTrendRow = {
  month: string;
  earningsCents: number;
  purchaseCount: number;
};

function monthKey(year: number, monthIndex: number) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
}

/**
 * Oldest-to-newest `YYYY-MM` keys for the trailing month window. UTC is used
 * throughout so the buckets match the stored `paidAt` timestamps.
 */
export function lastMonthKeys(count: number, now: Date = new Date()) {
  const keys: string[] = [];

  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1),
    );
    keys.push(monthKey(date.getUTCFullYear(), date.getUTCMonth()));
  }

  return keys;
}

/**
 * Fills the trailing month window from grouped purchase rows, inserting zero
 * months so the chart always has one bar per month in order.
 */
export function buildEarningsTrend(
  rows: EarningsTrendRow[],
  count: number = EARNINGS_TREND_MONTHS,
  now: Date = new Date(),
): EarningsTrendRow[] {
  const byMonth = new Map(rows.map((row) => [row.month, row]));

  return lastMonthKeys(count, now).map((month) => {
    const row = byMonth.get(month);
    return {
      month,
      earningsCents: row?.earningsCents ?? 0,
      purchaseCount: row?.purchaseCount ?? 0,
    };
  });
}
