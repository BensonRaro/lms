import {
  HiOutlineBadgeCheck,
  HiOutlineBookOpen,
  HiOutlineCreditCard,
  HiOutlineCurrencyDollar,
  HiOutlineStar,
  HiOutlineUsers,
} from "react-icons/hi";
import type { InstructorAnalyticsSummary } from "@/lib/api/instructor-analytics";
import { formatUsd } from "@/lib/api/courses";

/**
 * Headline metric cards at the top of the instructor analytics page: learners,
 * enrollments, completion, ratings, earnings and non-free courses across all
 * owned courses.
 */
export function AnalyticsSummary({
  summary,
}: {
  summary: InstructorAnalyticsSummary;
}) {
  const cards = [
    {
      label: "Learners",
      value: String(summary.learnerCount),
      hint: `${summary.courseCount} ${
        summary.courseCount === 1 ? "course" : "courses"
      } · ${summary.publishedCourseCount} published`,
      icon: HiOutlineUsers,
      tone: "bg-primary-soft text-primary",
    },
    {
      label: "Enrollments",
      value: String(summary.enrollmentCount),
      hint: "Across all your courses",
      icon: HiOutlineBookOpen,
      tone: "bg-primary-soft text-primary",
    },
    {
      label: "Completion rate",
      value: `${summary.completionRate}%`,
      hint: `${summary.completionCount} ${
        summary.completionCount === 1 ? "completion" : "completions"
      }`,
      icon: HiOutlineBadgeCheck,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Average rating",
      value:
        summary.ratingCount === 0
          ? "—"
          : summary.averageRating.toFixed(1),
      hint:
        summary.ratingCount === 0
          ? "No ratings yet"
          : `${summary.ratingCount} ${
              summary.ratingCount === 1 ? "rating" : "ratings"
            } · ${summary.commentCount} ${
              summary.commentCount === 1 ? "comment" : "comments"
            }`,
      icon: HiOutlineStar,
      tone: "bg-amber-50 text-amber-500",
    },
    {
      label: "Earnings",
      value: formatUsd(summary.earningsCents),
      hint: `${summary.purchaseCount} paid ${
        summary.purchaseCount === 1 ? "enrollment" : "enrollments"
      }`,
      icon: HiOutlineCurrencyDollar,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Paid courses",
      value: String(summary.paidCourseCount),
      hint:
        summary.paidCourseCount === 0
          ? "No non-free courses yet"
          : `Out of ${summary.courseCount} ${
              summary.courseCount === 1 ? "course" : "courses"
            }`,
      icon: HiOutlineCreditCard,
      tone: "bg-primary-soft text-primary",
    },
  ];

  return (
    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="flex items-center gap-4 rounded-[24px] border border-slate-100 bg-white p-5 shadow-sm"
        >
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-2xl ${card.tone}`}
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
