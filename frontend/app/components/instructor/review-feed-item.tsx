import { Link } from "react-router";
import { HiOutlineBookOpen, HiOutlineStar } from "react-icons/hi";
import { ReviewStars } from "@/components/globals/review-stars";
import type { InstructorReviewItem } from "@/lib/api/instructor-reviews";
import { formatCommentDate } from "@/lib/format-date";
import { initialsOf } from "@/lib/initials";

function CourseChip({
  courseId,
  courseTitle,
}: {
  courseId: string;
  courseTitle: string;
}) {
  return (
    <Link
      to={`/courses/${courseId}`}
      className="inline-flex max-w-full items-center gap-1 rounded-full bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-500 transition-colors hover:bg-primary-soft hover:text-primary"
    >
      <HiOutlineBookOpen className="size-3 shrink-0" />
      <span className="truncate">{courseTitle}</span>
    </Link>
  );
}

/**
 * One row in the instructor feedback feed: either an anonymous star rating or
 * a written comment with its captured display name. Comment bodies render as
 * plain text, never HTML.
 */
export function ReviewFeedItem({ item }: { item: InstructorReviewItem }) {
  if (item.kind === "rating") {
    return (
      <li className="flex gap-3 py-4">
        <span
          aria-hidden
          className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-amber-50 text-amber-500"
        >
          <HiOutlineStar className="size-[18px]" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <ReviewStars value={item.value} />
            <span className="text-sm font-semibold text-foreground">
              {item.value} out of 5
            </span>
            <time
              dateTime={item.createdAt}
              className="text-[11px] text-slate-400"
            >
              {formatCommentDate(item.createdAt)}
            </time>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500">
              Anonymous learner
            </span>
            <CourseChip
              courseId={item.courseId}
              courseTitle={item.courseTitle}
            />
          </div>
        </div>
      </li>
    );
  }

  return (
    <li className="flex gap-3 py-4">
      <span
        aria-hidden
        className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-bold text-primary"
      >
        {initialsOf(item.authorName) || "L"}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <p className="text-sm font-semibold text-foreground">
            {item.authorName}
          </p>
          <time
            dateTime={item.createdAt}
            className="text-[11px] text-slate-400"
          >
            {formatCommentDate(item.createdAt)}
          </time>
        </div>
        <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
          {item.body}
        </p>
        <div className="mt-2">
          <CourseChip courseId={item.courseId} courseTitle={item.courseTitle} />
        </div>
      </div>
    </li>
  );
}
