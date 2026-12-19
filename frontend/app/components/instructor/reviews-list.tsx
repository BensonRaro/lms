import { HiOutlineChatAlt2, HiOutlineRefresh } from "react-icons/hi";
import { Pagination } from "@/components/globals/pagination";
import { apiErrorMessage } from "@/lib/api/client";
import type {
  InstructorReviewKind,
  InstructorReviews,
} from "@/lib/api/instructor-reviews";
import { cn } from "@/lib/utils";
import { ReviewFeedItem } from "./review-feed-item";

const TABS: { value: InstructorReviewKind; label: string }[] = [
  { value: "all", label: "All feedback" },
  { value: "rating", label: "Ratings" },
  { value: "comment", label: "Comments" },
];

const EMPTY_COPY: Record<
  InstructorReviewKind,
  { title: string; hint: string }
> = {
  all: {
    title: "No feedback yet",
    hint: "When learners rate or review your courses, it will show up here.",
  },
  rating: {
    title: "No ratings yet",
    hint: "Star ratings from learners on your published courses appear here.",
  },
  comment: {
    title: "No comments yet",
    hint: "Written reviews from learners on your published courses appear here.",
  },
};

type ReviewsListProps = {
  data: InstructorReviews | undefined;
  isPending: boolean;
  isFetching: boolean;
  error: unknown;
  kind: InstructorReviewKind;
  onKindChange: (kind: InstructorReviewKind) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
};

/**
 * Instructor feedback panel: type tabs, the merged ratings/comments feed, and
 * loading, error, empty and pagination states. Ratings are anonymous; comments
 * show the public display name captured when they were posted.
 */
export function ReviewsList({
  data,
  isPending,
  isFetching,
  error,
  kind,
  onKindChange,
  onPageChange,
  onRetry,
}: ReviewsListProps) {
  const counts: Record<InstructorReviewKind, number | null> = {
    all: data ? data.summary.ratingCount + data.summary.commentCount : null,
    rating: data ? data.summary.ratingCount : null,
    comment: data ? data.summary.commentCount : null,
  };
  const items = data?.items ?? [];
  const empty = EMPTY_COPY[kind];

  return (
    <section className="rounded-[28px] border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            Learner feedback
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {data
              ? `${data.total} ${data.total === 1 ? "entry" : "entries"} for this view.`
              : "Loading feedback…"}
          </p>
        </div>
        {isFetching && !isPending ? (
          <span role="status" className="text-xs font-medium text-slate-400">
            Updating…
          </span>
        ) : null}
      </div>

      <div
        role="group"
        aria-label="Filter feedback"
        className="mt-5 flex flex-wrap gap-1 rounded-2xl bg-slate-50 p-1.5"
      >
        {TABS.map((tab) => {
          const active = tab.value === kind;
          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={active}
              onClick={() => onKindChange(tab.value)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
                active
                  ? "bg-white text-primary shadow-sm"
                  : "text-slate-500 hover:bg-white/60 hover:text-foreground",
              )}
            >
              {tab.label}
              {counts[tab.value] !== null ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                    active
                      ? "bg-primary-soft text-primary"
                      : "bg-slate-200/70 text-slate-500",
                  )}
                >
                  {counts[tab.value]}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {isPending ? (
        <div
          aria-busy="true"
          aria-label="Loading feedback"
          className="mt-6 space-y-4"
        >
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="flex items-start gap-3">
              <span className="size-9 shrink-0 animate-pulse rounded-full bg-slate-200/70" />
              <div className="flex-1 space-y-2">
                <span className="block h-3.5 w-32 animate-pulse rounded bg-slate-200/70" />
                <span className="block h-3 w-full max-w-md animate-pulse rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : error && !data ? (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-100 bg-red-50/70 px-5 py-8 text-center"
        >
          <p className="text-sm font-semibold text-red-800">
            {apiErrorMessage(error, "We couldn't load your feedback.")}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
          >
            <HiOutlineRefresh className="size-4" />
            Try again
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-200 px-5 py-10 text-center">
          <HiOutlineChatAlt2
            aria-hidden
            className="mx-auto size-6 text-slate-400"
          />
          <p className="mt-2 text-sm font-semibold text-foreground">
            {data && data.total > 0 ? "No entries on this page" : empty.title}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {data && data.total > 0
              ? "Use the page controls below to return to the list."
              : empty.hint}
          </p>
        </div>
      ) : (
        <ul className="mt-2 divide-y divide-slate-100">
          {items.map((item) => (
            <ReviewFeedItem key={`${item.kind}-${item.id}`} item={item} />
          ))}
        </ul>
      )}

      {data ? (
        <Pagination
          page={data.page}
          pageSize={data.pageSize}
          total={data.total}
          onPageChange={onPageChange}
        />
      ) : null}
    </section>
  );
}
