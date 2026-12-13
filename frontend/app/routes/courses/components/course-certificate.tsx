import { Link } from "react-router";
import {
  HiOutlineAcademicCap,
  HiOutlineBadgeCheck,
} from "react-icons/hi";
import { apiErrorMessage } from "@/lib/api/client";
import type { LearnerCourse } from "@/lib/api/learning";
import { formatCommentDate } from "@/lib/format-date";
import { useGenerateCertificate } from "@/lib/hooks/use-certificates";

/**
 * Course-completion card shown under the player. It surfaces an automatically
 * issued certificate, and offers the manual fallback when issuance did not run.
 */
export function CourseCertificate({ course }: { course: LearnerCourse }) {
  const generate = useGenerateCertificate(course.id);
  const certificate = course.certificate;
  const eligible =
    Boolean(course.enrollment) &&
    course.progress.totalLessons > 0 &&
    course.progress.completedLessons >= course.progress.totalLessons;

  if (!certificate && !eligible) return null;

  return (
    <section
      aria-labelledby="course-certificate-heading"
      className="mt-4 overflow-hidden rounded-[26px] border border-emerald-100 bg-gradient-to-br from-emerald-50/90 via-white to-primary-soft/40 px-5 py-4 shadow-soft-3d"
    >
      <div className="flex flex-wrap items-start gap-4">
        <span
          aria-hidden
          className="grid size-11 shrink-0 place-items-center rounded-2xl bg-emerald-600 text-white"
        >
          {certificate ? (
            <HiOutlineBadgeCheck className="size-6" />
          ) : (
            <HiOutlineAcademicCap className="size-6" />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <h2
            id="course-certificate-heading"
            className="text-sm font-bold text-foreground"
          >
            {certificate
              ? "Your certificate is ready"
              : "You've completed every lesson"}
          </h2>

          {certificate ? (
            <>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                Issued {formatCommentDate(certificate.issuedAt)} ·{" "}
                {certificate.lessonCount}{" "}
                {certificate.lessonCount === 1 ? "lesson" : "lessons"}
              </p>
              <p className="mt-2 inline-flex rounded-lg border border-emerald-200 bg-white/80 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide text-emerald-800">
                No. {certificate.certificateNumber}
              </p>
            </>
          ) : (
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              Generate your certificate of completion. It is issued once and
              stays yours to keep.
            </p>
          )}

          {generate.error ? (
            <p role="alert" className="mt-2 text-xs text-red-600">
              {apiErrorMessage(
                generate.error,
                "We couldn't generate your certificate. Please try again.",
              )}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center">
          {certificate ? (
            <Link
              to={`/certificates/${certificate.certificateNumber}`}
              className="button-3d inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-indigo-600"
            >
              View certificate
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => generate.mutate()}
              disabled={generate.isPending}
              className="button-3d inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-indigo-600 disabled:opacity-60"
            >
              {generate.isPending ? "Generating…" : "Generate certificate"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
