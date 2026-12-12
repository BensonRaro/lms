import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  HiOutlineCheckCircle,
  HiOutlinePaperAirplane,
} from "react-icons/hi";
import { toast } from "sonner";
import { MAX_REJECTION_REASON, MIN_REJECTION_REASON } from "@/lib/api/admin";
import { apiErrorMessage } from "@/lib/api/client";
import type { Course } from "@/lib/api/courses";
import { CourseStatusBadge } from "@/components/instructor/course-status-badge";
import { useApproveCourse, useRejectCourse } from "@/lib/hooks/use-admin";

/**
 * Approve or send back a submission. Publishing asks for confirmation; a
 * rejection requires a note because the instructor sees it before resubmitting.
 */
export function ReviewDecisionPanel({ course }: { course: Course }) {
  const navigate = useNavigate();
  const approve = useApproveCourse(course.id);
  const reject = useRejectCourse(course.id);
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const busy = approve.isPending || reject.isPending;
  const trimmedReason = reason.trim();
  const canReject = trimmedReason.length >= MIN_REJECTION_REASON && !busy;

  const finish = () => navigate("/dashboard/admin");

  const handleApprove = () => {
    setError(null);
    approve.mutate(undefined, {
      onSuccess: () => {
        toast.success(`"${course.title}" is published.`);
        finish();
      },
      onError: (cause) =>
        setError(apiErrorMessage(cause, "Could not publish this course.")),
    });
  };

  const handleReject = () => {
    setError(null);

    if (trimmedReason.length < MIN_REJECTION_REASON) {
      setError(
        `Add at least ${MIN_REJECTION_REASON} characters so the instructor knows what to change.`,
      );
      return;
    }

    reject.mutate(trimmedReason, {
      onSuccess: () => {
        toast.success("Sent back to the instructor.");
        finish();
      },
      onError: (cause) =>
        setError(apiErrorMessage(cause, "Could not send this course back.")),
    });
  };

  if (course.status !== "in_review") {
    return (
      <section className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-lg shadow-black/20">
        <h2 className="text-lg font-bold tracking-tight text-white">
          Decision
        </h2>
        <div className="mt-3 flex items-center gap-2 text-sm text-slate-400">
          <span>This course is not waiting for review.</span>
          <CourseStatusBadge status={course.status} tone="dark" />
        </div>
        {course.rejectionReason ? (
          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Last note
            </p>
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {course.rejectionReason}
            </p>
          </div>
        ) : null}
        <Link
          to="/dashboard/admin"
          className="mt-5 inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/15"
        >
          Back to the queue
        </Link>
      </section>
    );
  }

  return (
    <section className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-lg shadow-black/20">
      <h2 className="text-lg font-bold tracking-tight text-white">Decision</h2>
      <p className="mt-1 text-sm text-slate-400">
        Publish it, or send it back with notes the instructor can act on.
      </p>

      {error ? (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300"
        >
          {error}
        </div>
      ) : null}

      <div className="mt-5">
        {confirming ? (
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
            <p className="text-sm font-semibold text-white">
              Publish this course?
            </p>
            <p className="mt-1 text-xs text-slate-400">
              It becomes visible in the catalog right away.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleApprove}
                disabled={busy}
                className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {approve.isPending ? "Publishing…" : "Yes, publish it"}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={busy}
                className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/15 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <HiOutlineCheckCircle className="size-4" />
            Approve and publish
          </button>
        )}
      </div>

      <div className="my-5 h-px bg-white/10" />

      <label
        htmlFor="rejection-reason"
        className="text-sm font-semibold text-white"
      >
        Send back with notes
      </label>
      <p className="mt-1 text-xs text-slate-400">
        Required. The instructor sees this in the editor before resubmitting.
      </p>
      <textarea
        id="rejection-reason"
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        maxLength={MAX_REJECTION_REASON}
        rows={4}
        disabled={busy}
        placeholder="e.g. Section 2 needs written notes beneath both videos, and the description should name the final project."
        className="mt-2 w-full resize-y rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-primary/60 focus:outline-none focus:ring-4 focus:ring-primary/20 disabled:opacity-60"
      />
      <p className="mt-1 text-[11px] text-slate-500">
        {trimmedReason.length}/{MAX_REJECTION_REASON} · at least{" "}
        {MIN_REJECTION_REASON}
      </p>

      <button
        type="button"
        onClick={handleReject}
        disabled={!canReject}
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-red-500/90 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <HiOutlinePaperAirplane className="size-4 -rotate-45" />
        {reject.isPending ? "Sending back…" : "Send back to instructor"}
      </button>
    </section>
  );
}
