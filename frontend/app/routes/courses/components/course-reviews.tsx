import { HiOutlineChatAlt2, HiOutlineRefresh } from "react-icons/hi";
import { apiErrorMessage } from "@/lib/api/client";
import { useCourseReviews } from "@/lib/hooks/use-reviews";
import { ReviewStars } from "@/components/globals/review-stars";
import { ReviewCommentItem } from "./review-comment-item";
import { ReviewComposer } from "./review-composer";

type CourseReviewsProps = {
  courseId: string;
  /** Enrolled learners can rate once and comment without limit. */
  canReview: boolean;
  signedIn: boolean;
};

/**
 * The review section shown on the course landing page and in the player's
 * Reviews tab: aggregate stars, the learner's own rating, and paginated
 * comments. Ratings and comments load independently of the course data.
 */
export function CourseReviews({
  courseId,
  canReview,
  signedIn,
}: CourseReviewsProps) {
  const reviews = useCourseReviews(courseId);

  if (reviews.isPending) {
    return <ReviewsSkeleton />;
  }

  if (reviews.isError || !reviews.data) {
    return (
      <div role="alert" className="rounded-2xl border border-red-100 bg-red-50/70 px-5 py-6 text-center">
        <p className="text-sm font-semibold text-red-800">
          {apiErrorMessage(reviews.error, "We couldn't load the reviews.")}
        </p>
        <button
          type="button"
          onClick={() => void reviews.refetch()}
          className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
        >
          <HiOutlineRefresh className="size-4" />
          Try again
        </button>
      </div>
    );
  }

  const first = reviews.data.pages[0];
  const summary = first?.summary ?? { average: 0, count: 0 };
  const myRating = first?.myRating ?? null;
  const comments = reviews.data.pages.flatMap((page) => page.comments.items);
  const total = first?.comments.total ?? 0;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="course-reviews-heading"
          className="text-lg font-extrabold tracking-tight text-foreground"
        >
          Learner reviews
        </h2>
        <span className="text-xs font-medium text-slate-500">
          {total} {total === 1 ? "comment" : "comments"}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-4 rounded-[22px] border border-amber-100 bg-amber-50/60 px-5 py-4">
        <div className="shrink-0">
          <p className="text-3xl font-extrabold tracking-tight text-foreground">
            {summary.count === 0 ? "—" : summary.average.toFixed(1)}
          </p>
          <ReviewStars value={summary.average} className="mt-0.5" />
        </div>
        <div className="min-w-0 text-sm">
          <p className="font-semibold text-foreground">
            {summary.count === 0
              ? "No ratings yet"
              : `${summary.count} ${summary.count === 1 ? "rating" : "ratings"}`}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
            Star ratings are private per learner and can be changed at any
            time.
          </p>
        </div>
      </div>

      {canReview ? (
        <div className="mt-4">
          <ReviewComposer courseId={courseId} myRating={myRating} />
        </div>
      ) : (
        <p className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-500">
          {signedIn
            ? "Enroll in this course to rate it and join the conversation."
            : "Log in and enroll to rate this course and join the conversation."}
        </p>
      )}

      {comments.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-200 px-5 py-10 text-center">
          <HiOutlineChatAlt2
            aria-hidden
            className="mx-auto size-6 text-slate-400"
          />
          <p className="mt-2 text-sm font-semibold text-foreground">
            No comments yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {canReview
              ? "Share what helped you most and be the first to post."
              : "Learners who enroll can start the conversation."}
          </p>
        </div>
      ) : (
        <ul className="mt-2 divide-y divide-slate-100">
          {comments.map((comment) => (
            <ReviewCommentItem key={comment.id} comment={comment} />
          ))}
        </ul>
      )}

      {reviews.hasNextPage ? (
        <button
          type="button"
          onClick={() => void reviews.fetchNextPage()}
          disabled={reviews.isFetchingNextPage}
          className="mt-4 inline-flex w-full items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-wait disabled:opacity-60"
        >
          {reviews.isFetchingNextPage ? "Loading…" : "Load more comments"}
        </button>
      ) : null}
    </div>
  );
}

function ReviewsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading reviews" className="space-y-4">
      <div className="h-6 w-40 animate-pulse rounded-full bg-slate-200/70" />
      <div className="h-24 animate-pulse rounded-[22px] bg-slate-200/50" />
      <div className="h-24 animate-pulse rounded-[22px] bg-slate-200/40" />
      <div className="h-32 animate-pulse rounded-[22px] bg-slate-200/40" />
    </div>
  );
}
