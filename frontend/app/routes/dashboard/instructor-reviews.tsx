import { useCallback } from "react";
import { useSearchParams } from "react-router";
import type { Route } from "./+types/instructor-reviews";
import {
  DashboardErrorState,
  DashboardSkeleton,
} from "@/components/instructor/dashboard-states";
import { ReviewsList } from "@/components/instructor/reviews-list";
import { ReviewsSummary } from "@/components/instructor/reviews-summary";
import { apiErrorMessage } from "@/lib/api/client";
import {
  INSTRUCTOR_REVIEW_KINDS,
  type InstructorReviewKind,
} from "@/lib/api/instructor-reviews";
import {
  INSTRUCTOR_REVIEW_PAGE_SIZE,
  useInstructorReviews,
} from "@/lib/hooks/use-instructor-reviews";
import { useSessionUser } from "@/lib/session";

function kindFrom(value: string | null): InstructorReviewKind {
  return INSTRUCTOR_REVIEW_KINDS.find((kind) => kind === value) ?? "all";
}

function pageFrom(value: string | null) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Ratings & reviews · Lumina" },
    {
      name: "description",
      content:
        "See how learners rate your courses and read their feedback in one place.",
    },
  ];
}

/**
 * Instructor feedback workspace: aggregate totals plus a paged, filterable
 * feed of every star rating and written comment across the caller's own
 * courses. Filters live in the URL so tabs and pages survive a refresh.
 */
export default function InstructorReviewsPage() {
  const { user } = useSessionUser();
  const [params, setParams] = useSearchParams();
  const kind = kindFrom(params.get("kind"));
  const page = pageFrom(params.get("page"));

  const reviewsQuery = useInstructorReviews({
    userId: user?.id,
    query: { kind, page, pageSize: INSTRUCTOR_REVIEW_PAGE_SIZE },
    enabled: Boolean(user?.id),
  });

  const setKind = useCallback(
    (next: InstructorReviewKind) => {
      setParams(
        (current) => {
          const updated = new URLSearchParams(current);
          if (next === "all") updated.delete("kind");
          else updated.set("kind", next);
          updated.delete("page");
          return updated;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const setPage = useCallback(
    (next: number) => {
      setParams(
        (current) => {
          const updated = new URLSearchParams(current);
          if (next <= 1) updated.delete("page");
          else updated.set("page", String(next));
          return updated;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  if (!user || (reviewsQuery.isPending && !reviewsQuery.data)) {
    return <DashboardSkeleton />;
  }

  if (reviewsQuery.error && !reviewsQuery.data) {
    return (
      <DashboardErrorState
        title="We couldn't load your feedback"
        message={apiErrorMessage(
          reviewsQuery.error,
          "Please try again in a moment.",
        )}
        onRetry={() => void reviewsQuery.refetch()}
      />
    );
  }

  const data = reviewsQuery.data;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">
          Teaching
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">
          Ratings &amp; reviews
        </h1>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-500">
          Every star rating and written comment learners have left on your
          courses. Ratings are anonymous; comments show the learner&apos;s
          display name.
        </p>
      </header>

      {data ? <ReviewsSummary summary={data.summary} /> : null}

      <ReviewsList
        data={data}
        isPending={reviewsQuery.isPending}
        isFetching={reviewsQuery.isFetching}
        error={reviewsQuery.error}
        kind={kind}
        onKindChange={setKind}
        onPageChange={setPage}
        onRetry={() => void reviewsQuery.refetch()}
      />
    </div>
  );
}
