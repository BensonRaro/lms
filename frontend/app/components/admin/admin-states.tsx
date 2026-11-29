import { HiOutlineRefresh } from "react-icons/hi";

/** Dark loading placeholder matching the admin console layout. */
export function AdminSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl animate-pulse space-y-6">
      <div className="h-48 rounded-[32px] border border-white/10 bg-white/[0.04]" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((key) => (
          <div
            key={key}
            className="h-24 rounded-[24px] border border-white/10 bg-white/[0.03]"
          />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <div className="h-72 rounded-[28px] border border-white/10 bg-white/[0.03]" />
        <div className="h-72 rounded-[28px] border border-white/10 bg-white/[0.03]" />
      </div>
    </div>
  );
}

/** Recoverable failure state for an admin fetch, styled for the dark shell. */
export function AdminErrorState({
  title = "We couldn't load the console",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-[28px] border border-red-500/20 bg-red-500/5 p-8 text-center">
      <h2 className="text-lg font-bold text-white">{title}</h2>
      <p className="mt-2 text-sm text-slate-400">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-indigo-600"
      >
        <HiOutlineRefresh className="size-4" />
        Try again
      </button>
    </div>
  );
}
