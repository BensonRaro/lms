import type { CourseComment } from "@/lib/api/reviews";
import { formatCommentDate } from "@/lib/format-date";
import { initialsOf } from "@/lib/initials";

/** One comment: author snapshot, date, and plain-text body. */
export function ReviewCommentItem({ comment }: { comment: CourseComment }) {
  return (
    <li className="flex gap-3 py-4">
      <span
        aria-hidden
        className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-bold text-primary"
      >
        {initialsOf(comment.authorName) || "L"}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <p className="text-sm font-semibold text-foreground">
            {comment.authorName}
          </p>
          {comment.mine ? (
            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              You
            </span>
          ) : null}
          <time
            dateTime={comment.createdAt}
            className="text-[11px] text-slate-400"
          >
            {formatCommentDate(comment.createdAt)}
          </time>
        </div>
        <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
          {comment.body}
        </p>
      </div>
    </li>
  );
}
