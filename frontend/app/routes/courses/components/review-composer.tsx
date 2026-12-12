import { useState, type FormEvent } from "react";
import { HiOutlineStar, HiStar } from "react-icons/hi";
import { apiErrorMessage } from "@/lib/api/client";
import { COMMENT_MAX_LENGTH } from "@/lib/reviews-const";
import { useAddComment, useRateCourse } from "@/lib/hooks/use-reviews";
import { cn } from "@/lib/utils";

/**
 * Rating selector plus comment form for enrolled learners. The rating is one
 * value per learner (clicking another star replaces it); comments are appended
 * and can be posted as often as the learner likes.
 */
export function ReviewComposer({
  courseId,
  myRating,
}: {
  courseId: string;
  myRating: number | null;
}) {
  const rate = useRateCourse(courseId);
  const comment = useAddComment(courseId);
  const [body, setBody] = useState("");
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? myRating ?? 0;
  const trimmed = body.trim();
  const canPost = trimmed.length > 0 && !comment.isPending;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canPost) return;
    comment.mutate(trimmed, { onSuccess: () => setBody("") });
  };

  return (
    <div className="rounded-[22px] border border-slate-100 bg-slate-50/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-foreground">Your rating</p>
          <p className="mt-0.5 text-xs text-slate-500">
            {myRating
              ? `You rated this course ${myRating} out of 5.`
              : "Pick a star to rate this course."}
          </p>
        </div>

        <div role="group" aria-label="Rate this course" className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              aria-label={`${star} out of 5 stars`}
              aria-pressed={myRating === star}
              disabled={rate.isPending}
              onClick={() => rate.mutate(star)}
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(star)}
              onBlur={() => setHover(null)}
              className="rounded-full p-1 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-wait"
            >
              {star <= shown ? (
                <HiStar className="size-6 text-amber-400" />
              ) : (
                <HiOutlineStar className="size-6 text-amber-300" />
              )}
            </button>
          ))}
        </div>
      </div>

      {rate.error ? (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {apiErrorMessage(rate.error, "We couldn't save your rating.")}
        </p>
      ) : null}

      <form onSubmit={submit} className="mt-5 border-t border-slate-200/70 pt-4">
        <label
          htmlFor="course-comment"
          className="text-sm font-bold text-foreground"
        >
          Add a comment
        </label>
        <textarea
          id="course-comment"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={3}
          maxLength={COMMENT_MAX_LENGTH}
          placeholder="What helped you most? What should other learners know?"
          className="mt-2 w-full resize-y rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-foreground placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] tabular-nums text-slate-400">
            {body.length}/{COMMENT_MAX_LENGTH}
          </span>
          <button
            type="submit"
            disabled={!canPost}
            className={cn(
              "inline-flex items-center rounded-full px-4 py-2 text-xs font-semibold transition-colors",
              canPost
                ? "bg-primary text-primary-foreground hover:bg-indigo-600"
                : "cursor-not-allowed bg-slate-200 text-slate-500",
            )}
          >
            {comment.isPending ? "Posting…" : "Post comment"}
          </button>
        </div>

        {comment.error ? (
          <p role="alert" className="mt-2 text-xs text-red-600">
            {apiErrorMessage(comment.error, "We couldn't post your comment.")}
          </p>
        ) : null}
      </form>
    </div>
  );
}
