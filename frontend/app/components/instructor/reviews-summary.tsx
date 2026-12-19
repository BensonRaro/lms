import {
  HiOutlineChartBar,
  HiOutlineChatAlt2,
  HiOutlineStar,
} from "react-icons/hi";
import type { InstructorReviewSummary } from "@/lib/api/instructor-reviews";

/**
 * Aggregate feedback cards at the top of the instructor reviews page: overall
 * average, total star ratings and total written comments across all courses.
 */
export function ReviewsSummary({
  summary,
}: {
  summary: InstructorReviewSummary;
}) {
  const cards = [
    {
      label: "Average rating",
      value:
        summary.ratingCount === 0 ? "—" : summary.average.toFixed(1),
      hint:
        summary.ratingCount === 0
          ? "No ratings yet"
          : `Across ${summary.ratingCount} ${
              summary.ratingCount === 1 ? "rating" : "ratings"
            }`,
      icon: HiOutlineStar,
      iconTone: "bg-amber-50 text-amber-500",
    },
    {
      label: "Ratings",
      value: String(summary.ratingCount),
      hint: "Star ratings from learners",
      icon: HiOutlineChartBar,
      iconTone: "bg-primary-soft text-primary",
    },
    {
      label: "Comments",
      value: String(summary.commentCount),
      hint: "Written reviews from learners",
      icon: HiOutlineChatAlt2,
      iconTone: "bg-primary-soft text-primary",
    },
  ];

  return (
    <dl className="grid gap-4 sm:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="flex items-center gap-4 rounded-[24px] border border-slate-100 bg-white p-5 shadow-sm"
        >
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-2xl ${card.iconTone}`}
          >
            <card.icon className="size-5" />
          </span>
          <div className="min-w-0">
            <dd className="text-2xl font-extrabold tracking-tight text-foreground">
              {card.value}
            </dd>
            <dt className="text-xs font-medium text-slate-500">
              {card.label}
            </dt>
            <p className="mt-0.5 truncate text-[11px] text-slate-400">
              {card.hint}
            </p>
          </div>
        </div>
      ))}
    </dl>
  );
}
