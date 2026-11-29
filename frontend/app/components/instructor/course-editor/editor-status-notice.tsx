import {
  HiOutlineCheckCircle,
  HiOutlineExclamationCircle,
  HiOutlineLockClosed,
} from "react-icons/hi";
import type { CourseStatus } from "@/lib/api/courses";

/**
 * Explains why a course is or isn't editable. Review locks editing; a
 * rejected course reopens and shows the reviewer's note so the instructor can
 * address it before resubmitting.
 */
export function EditorStatusNotice({
  status,
  rejectionReason,
}: {
  status: CourseStatus;
  rejectionReason: string | null;
}) {
  if (status === "draft") return null;

  if (status === "in_review") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50/70 p-4 text-sm text-amber-700">
        <HiOutlineLockClosed className="mt-0.5 size-5 shrink-0" />
        <p>
          <span className="font-semibold">In review.</span> Editing is locked
          until an admin responds. You can keep this page open to review what
          you submitted.
        </p>
      </div>
    );
  }

  if (status === "published") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 text-sm text-emerald-700">
        <HiOutlineCheckCircle className="mt-0.5 size-5 shrink-0" />
        <p>
          <span className="font-semibold">Published.</span> This course is live
          and can no longer be edited.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-red-100 bg-red-50/70 p-4 text-sm text-red-700">
      <div className="flex items-start gap-3">
        <HiOutlineExclamationCircle className="mt-0.5 size-5 shrink-0" />
        <p>
          <span className="font-semibold">Changes requested.</span> Update the
          course and submit it again for review.
        </p>
      </div>

      {rejectionReason ? (
        <div className="mt-3 rounded-xl border border-red-100 bg-white/70 p-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-red-500">
            Reviewer note
          </p>
          <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-red-700">
            {rejectionReason}
          </p>
        </div>
      ) : null}
    </div>
  );
}
