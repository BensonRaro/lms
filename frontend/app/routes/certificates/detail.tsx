import type { Route } from "./+types/detail";
import { Link, useParams } from "react-router";
import {
  HiOutlineArrowLeft,
  HiOutlinePrinter,
  HiOutlineRefresh,
} from "react-icons/hi";
import { SiteHeader } from "@/components/globals/site-header";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { formatCommentDate } from "@/lib/format-date";
import { useCertificate } from "@/lib/hooks/use-certificates";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Certificate · Lumina" },
    {
      name: "description",
      content: "Your Lumina certificate of course completion.",
    },
  ];
}

export default function CertificatePage() {
  const { certificateNumber = "" } = useParams();
  const certificate = useCertificate(certificateNumber);

  if (certificate.isPending) {
    return <CertificateSkeleton />;
  }

  if (certificate.error) {
    const status =
      certificate.error instanceof ApiError ? certificate.error.status : 0;
    const notFound = status === 404;
    const signedOut = status === 401;

    return (
      <div className="min-h-screen bg-background">
        <div className="print:hidden">
          <SiteHeader />
        </div>
        <main className="mx-auto grid min-h-[60vh] w-full max-w-2xl place-items-center px-4 py-16">
          <div className="w-full rounded-[32px] border border-white bg-white/90 p-8 text-center shadow-soft-3d">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              {notFound
                ? "Certificate not found"
                : signedOut
                  ? "Sign in to view this certificate"
                  : "We couldn't open this certificate"}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {notFound
                ? "The certificate number may be mistyped, or the certificate belongs to another learner."
                : signedOut
                  ? "Certificates are private to the learner who earned them."
                  : apiErrorMessage(
                      certificate.error,
                      "Please try again in a moment.",
                    )}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {signedOut ? (
                <Link
                  to={`/login?next=${encodeURIComponent(`/certificates/${certificateNumber}`)}`}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-indigo-600"
                >
                  Sign in
                </Link>
              ) : null}
              {!notFound && !signedOut ? (
                <button
                  type="button"
                  onClick={() => void certificate.refetch()}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-foreground"
                >
                  <HiOutlineRefresh className="size-4" />
                  Try again
                </button>
              ) : null}
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-foreground"
              >
                Browse courses
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const data = certificate.data;

  return (
    <div className="min-h-screen bg-background">
      <div className="print:hidden">
        <SiteHeader />
      </div>

      <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            to={`/courses/${data.courseId}`}
            className="inline-flex items-center gap-1.5 rounded-full px-1 py-2 text-xs font-semibold text-slate-500 transition-colors hover:text-foreground"
          >
            <HiOutlineArrowLeft className="size-3.5" />
            Back to course
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:text-foreground"
          >
            <HiOutlinePrinter className="size-4" />
            Print or save as PDF
          </button>
        </div>

        <article className="relative overflow-hidden rounded-[32px] border border-primary/10 bg-white p-7 shadow-soft-3d sm:p-12 lg:p-16 print:rounded-none print:border-0 print:shadow-none">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-primary via-secondary to-primary print:hidden"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-primary/10 blur-3xl print:hidden"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -left-24 size-64 rounded-full bg-secondary/10 blur-3xl print:hidden"
          />

          <div className="relative text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.4em] text-primary">
              Lumina
            </p>
            <h1 className="mt-5 font-display text-3xl leading-tight text-foreground sm:text-4xl lg:text-5xl">
              Certificate of Completion
            </h1>

            <p className="mt-9 text-sm text-slate-500">
              This certifies that
            </p>
            <p className="mx-auto mt-2 max-w-3xl break-words font-display text-4xl leading-tight text-foreground sm:text-5xl">
              {data.learnerName}
            </p>

            <p className="mt-7 text-sm text-slate-500">
              has successfully completed
            </p>
            <h2 className="mx-auto mt-2 max-w-2xl text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              {data.courseTitle}
            </h2>
            <p className="mt-3 text-sm text-slate-500">
              {data.lessonCount}{" "}
              {data.lessonCount === 1 ? "lesson" : "lessons"} completed
            </p>

            <div
              aria-hidden
              className="mx-auto my-9 h-px max-w-md bg-gradient-to-r from-transparent via-primary/30 to-transparent"
            />

            <div className="mx-auto flex max-w-2xl flex-wrap items-end justify-between gap-6 text-left">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Issued
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {formatCommentDate(data.issuedAt)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Certificate number
                </p>
                <p className="mt-1 font-mono text-sm font-semibold tracking-wide text-foreground">
                  {data.certificateNumber}
                </p>
              </div>
            </div>
          </div>
        </article>

        <p className="mt-4 text-center text-xs text-slate-400 print:hidden">
          This certificate is private to your Lumina account. Its number is
          unique and identifies this single issuance.
        </p>
      </main>
    </div>
  );
}

function CertificateSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="print:hidden">
        <SiteHeader />
      </div>
      <main
        aria-busy="true"
        className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8"
      >
        <div className="mb-5 h-8 w-40 animate-pulse rounded-full bg-slate-200/70" />
        <div className="h-[520px] animate-pulse rounded-[32px] bg-white/70 shadow-soft-3d" />
      </main>
    </div>
  );
}
