import { useState } from "react";
import {
  HiOutlineBan,
  HiOutlineLockOpen,
} from "react-icons/hi";
import type { AdminUser } from "@/lib/api/admin";
import { cn } from "@/lib/utils";
import { PeopleBanDialog } from "./people-ban-dialog";

/**
 * Row button that opens the ban/unban dialog. Hidden for the signed-in admin's
 * own row because the backend also refuses self-bans.
 */
export function PeopleBanControl({
  person,
  currentUserId,
}: {
  person: AdminUser;
  currentUserId: string;
}) {
  const [open, setOpen] = useState(false);

  if (person.id === currentUserId) return null;

  const isBanned = person.banned;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors",
          isBanned
            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/15"
            : "border-rose-500/20 bg-rose-500/10 text-rose-200 hover:bg-rose-500/15",
        )}
      >
        {isBanned ? (
          <HiOutlineLockOpen aria-hidden className="size-3.5" />
        ) : (
          <HiOutlineBan aria-hidden className="size-3.5" />
        )}
        {isBanned ? "Unban" : "Ban"}
      </button>

      {open ? (
        <PeopleBanDialog person={person} onClose={() => setOpen(false)} />
      ) : null}
    </>
  );
}
