import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  HiOutlineBan,
  HiOutlineLockOpen,
  HiOutlineX,
} from "react-icons/hi";
import { toast } from "sonner";
import {
  BAN_REASON_MAX,
  BAN_REASON_MIN,
  type AdminUser,
} from "@/lib/api/admin";
import { apiErrorMessage } from "@/lib/api/client";
import {
  useBanAdminUser,
  useUnbanAdminUser,
} from "@/lib/hooks/use-admin";
import { cn } from "@/lib/utils";

/**
 * Native modal for suspending or restoring one account. Banning requires a
 * staff reason and signs the account out everywhere once confirmed.
 */
export function PeopleBanDialog({
  person,
  onClose,
}: {
  person: AdminUser;
  onClose: () => void;
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const ban = useBanAdminUser();
  const unban = useUnbanAdminUser();
  const isBanned = person.banned;
  const pending = ban.isPending || unban.isPending;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const closeDialog = () => {
    if (!pending) onClose();
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = reason.trim();

    if (!isBanned) {
      if (trimmed.length < BAN_REASON_MIN) {
        setError(
          `Give a reason for banning this account (at least ${BAN_REASON_MIN} characters).`,
        );
        return;
      }
      if (trimmed.length > BAN_REASON_MAX) {
        setError(`Keep the reason under ${BAN_REASON_MAX} characters.`);
        return;
      }
    }

    setError("");
    try {
      if (isBanned) {
        await unban.mutateAsync(person.id);
        toast.success(`${person.name} can sign in again.`);
      } else {
        await ban.mutateAsync({ userId: person.id, reason: trimmed });
        toast.success(`${person.name} has been banned.`);
      }
      onClose();
    } catch (caught) {
      setError(apiErrorMessage(caught, "Could not update this account."));
    }
  };

  const reasonId = `ban-reason-${person.id}`;

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        closeDialog();
      }}
      aria-labelledby={`ban-title-${person.id}`}
      className="m-auto w-[min(92vw,32rem)] rounded-[28px] border border-white/10 bg-slate-900 p-0 text-slate-100 shadow-2xl backdrop:bg-slate-950/80 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={(event) => void handleSubmit(event)} className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id={`ban-title-${person.id}`}
              className="text-lg font-bold tracking-tight text-white"
            >
              {isBanned ? "Unban account" : "Ban account"}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-400">
              {isBanned
                ? `Restore sign-in and privileges for ${person.name}.`
                : `This signs ${person.name} out everywhere and blocks every sign-in method until unbanned.`}
            </p>
          </div>
          <button
            type="button"
            onClick={closeDialog}
            disabled={pending}
            aria-label="Close dialog"
            className="grid size-8 shrink-0 place-items-center rounded-full text-slate-400 transition-colors hover:bg-white/5 hover:text-white disabled:opacity-50"
          >
            <HiOutlineX className="size-4" />
          </button>
        </div>

        {!isBanned ? (
          <div className="mt-5 space-y-2">
            <label
              htmlFor={reasonId}
              className="block text-sm font-semibold text-slate-300"
            >
              Reason for banning
            </label>
            <textarea
              id={reasonId}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={BAN_REASON_MAX}
              rows={4}
              required
              aria-describedby={error ? `${reasonId}-error` : undefined}
              placeholder="Explain why this account is being suspended."
              className="w-full resize-y rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm leading-relaxed text-white outline-none transition placeholder:text-slate-500 focus-visible:border-primary/60 focus-visible:ring-4 focus-visible:ring-primary/20"
            />
            <p className="text-right text-[11px] text-slate-500">
              {reason.trim().length}/{BAN_REASON_MAX}
            </p>
          </div>
        ) : person.banReason ? (
          <p className="mt-5 rounded-2xl bg-white/[0.04] px-4 py-3 text-xs leading-relaxed text-slate-400">
            <span className="font-semibold text-slate-300">
              Previous reason:{" "}
            </span>
            {person.banReason}
          </p>
        ) : null}

        {error ? (
          <p
            id={`${reasonId}-error`}
            role="alert"
            className="mt-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={closeDialog}
            disabled={pending}
            className="inline-flex h-10 items-center justify-center rounded-full border border-white/10 px-4 text-sm font-semibold text-slate-300 transition-colors hover:bg-white/5 hover:text-white disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending}
            className={cn(
              "inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-white transition-colors disabled:opacity-50",
              isBanned
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-rose-600 hover:bg-rose-700",
            )}
          >
            {isBanned ? (
              <HiOutlineLockOpen aria-hidden className="size-4" />
            ) : (
              <HiOutlineBan aria-hidden className="size-4" />
            )}
            {pending
              ? isBanned
                ? "Unbanning…"
                : "Banning…"
              : isBanned
                ? "Unban account"
                : "Ban account"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
