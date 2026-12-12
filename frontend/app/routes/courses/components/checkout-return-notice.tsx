import { HiOutlineCheckCircle, HiOutlineRefresh, HiOutlineX } from "react-icons/hi";

type CheckoutReturnNoticeProps = {
  state: "success" | "cancelled";
  waiting: boolean;
  onRefresh: () => void;
  onDismiss: () => void;
};

/**
 * Fixed confirmation after returning from Stripe. The webhook may land a moment
 * after the redirect, so the success state explains the wait instead of showing
 * a locked course with no context.
 */
export function CheckoutReturnNotice({
  state,
  waiting,
  onRefresh,
  onDismiss,
}: CheckoutReturnNoticeProps) {
  const success = state === "success";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex w-auto max-w-md items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft-3d sm:inset-x-auto sm:right-6"
    >
      <span
        aria-hidden
        className={success ? "text-emerald-500" : "text-slate-400"}
      >
        <HiOutlineCheckCircle className="size-5" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">
          {success
            ? waiting
              ? "Payment received — unlocking your course…"
              : "Stripe is still confirming your payment"
            : "Checkout cancelled"}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          {success
            ? waiting
              ? "Stripe is confirming the payment. This page updates by itself."
              : "No access was granted yet. Refresh in a moment, or contact support if the charge appears on your statement."
            : "You haven't been charged. The course is still locked."}
        </p>

        {success && !waiting ? (
          <button
            type="button"
            onClick={onRefresh}
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-indigo-600"
          >
            <HiOutlineRefresh className="size-3.5" />
            Check again
          </button>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss checkout notice"
        className="rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-foreground"
      >
        <HiOutlineX className="size-4" />
      </button>
    </div>
  );
}
