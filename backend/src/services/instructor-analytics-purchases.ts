import type { Types } from "mongoose";
import type { EarningsTrendRow } from "../lib/earnings-trend.js";
import { CoursePurchase } from "../models/course-purchase.model.js";

export type PurchaseSummaryRow = {
  _id: Types.ObjectId;
  earningsCents: number;
  purchaseCount: number;
};

export type PurchaseStats = {
  byCourse: PurchaseSummaryRow[];
  byMonth: EarningsTrendRow[];
};

/**
 * Completed purchases for the owned course ids, grouped both per course (for
 * the course rows) and per UTC month (for the earnings chart).
 */
export async function loadPurchaseStats(
  courseIds: Types.ObjectId[],
): Promise<PurchaseStats> {
  const [stats] = await CoursePurchase.aggregate<PurchaseStats>([
    { $match: { courseId: { $in: courseIds } } },
    {
      $facet: {
        byCourse: [
          {
            $group: {
              _id: "$courseId",
              earningsCents: { $sum: "$amountCents" },
              purchaseCount: { $sum: 1 },
            },
          },
        ],
        byMonth: [
          {
            $group: {
              _id: { $dateToString: { format: "%Y-%m", date: "$paidAt" } },
              earningsCents: { $sum: "$amountCents" },
              purchaseCount: { $sum: 1 },
            },
          },
          {
            $project: {
              _id: 0,
              month: "$_id",
              earningsCents: 1,
              purchaseCount: 1,
            },
          },
        ],
      },
    },
  ]);

  return stats ?? { byCourse: [], byMonth: [] };
}
