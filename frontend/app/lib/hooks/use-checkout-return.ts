import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import type { CourseAccess } from "@/lib/api/learning";

const POLL_INTERVAL_MS = 2_000;
const POLL_LIMIT = 15;

/** The two return URLs our checkout service sets on the Stripe session. */
export type CheckoutReturnState = "success" | "cancelled" | null;

type CheckoutReturn = {
  state: CheckoutReturnState;
  waiting: boolean;
  retry: () => void;
  dismiss: () => void;
};

/**
 * Handles the URL Stripe redirects back to. The webhook can land after the
 * redirect, so this polls the course endpoint until access is granted and then
 * clears the `checkout` query parameter. A cancelled return is just a notice.
 */
export function useCheckoutReturn(
  access: CourseAccess | undefined,
  refetch: () => void,
): CheckoutReturn {
  const [searchParams, setSearchParams] = useSearchParams();
  const [pollAttempts, setPollAttempts] = useState(0);
  const raw = searchParams.get("checkout");
  const state: CheckoutReturnState =
    raw === "success" || raw === "cancelled" ? raw : null;

  const waiting =
    state === "success" &&
    access !== undefined &&
    access !== "full" &&
    pollAttempts < POLL_LIMIT;

  useEffect(() => {
    if (state !== "success" || access === undefined) return;

    if (access === "full") {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          next.delete("checkout");
          return next;
        },
        { replace: true },
      );
      return;
    }

    if (!waiting) return;

    const timer = window.setTimeout(() => {
      setPollAttempts((count) => count + 1);
      refetch();
    }, POLL_INTERVAL_MS);

    return () => window.clearTimeout(timer);
  }, [access, pollAttempts, refetch, setSearchParams, state, waiting]);

  const clear = () => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        next.delete("checkout");
        return next;
      },
      { replace: true },
    );
  };

  return {
    state,
    waiting,
    retry: () => {
      setPollAttempts(0);
      refetch();
    },
    dismiss: () => {
      setPollAttempts(0);
      clear();
    },
  };
}
