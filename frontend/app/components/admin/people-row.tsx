import { HiOutlineBan } from "react-icons/hi";
import type { AdminUser, AdminUserRole } from "@/lib/api/admin";
import { cn } from "@/lib/utils";
import { PeopleBanControl } from "./people-ban-control";

const JOINED_FORMAT = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const ROLE_META: Record<AdminUserRole, { label: string; className: string }> = {
  student: { label: "Learner", className: "bg-sky-500/10 text-sky-300" },
  instructor: {
    label: "Instructor",
    className: "bg-primary/15 text-violet-200",
  },
  admin: { label: "Admin", className: "bg-amber-500/10 text-amber-300" },
  superadmin: {
    label: "Superadmin",
    className: "bg-rose-500/10 text-rose-300",
  },
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (
    parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

function joinedLabel(createdAt: string | null) {
  if (!createdAt) return "—";
  const date = new Date(createdAt);
  return Number.isNaN(date.getTime()) ? "—" : JOINED_FORMAT.format(date);
}

/** One account in the admin people directory, with its ban control. */
export function PeopleRow({
  person,
  currentUserId,
}: {
  person: AdminUser;
  currentUserId: string;
}) {
  const role = ROLE_META[person.role];

  return (
    <li className="flex flex-col gap-3 rounded-xl px-2 py-4 transition-colors hover:bg-white/[0.03] sm:flex-row sm:items-center sm:gap-4">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        {person.image ? (
          <img
            src={person.image}
            alt=""
            loading="lazy"
            className="size-10 shrink-0 rounded-full bg-white/5 object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-bold text-violet-200"
          >
            {initials(person.name)}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-sm font-semibold text-white">
              {person.name}
            </span>
            {person.banned ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-300">
                <HiOutlineBan aria-hidden className="size-3" />
                Banned
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 truncate text-xs text-slate-400">
            {person.email || "No email on file"}
            <span className="md:hidden">
              {" "}
              · Joined {joinedLabel(person.createdAt)}
            </span>
          </p>
          {person.banned && person.banReason ? (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-rose-200/80">
              Reason: {person.banReason}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-3 pl-14 sm:justify-end sm:pl-0">
        <span className="hidden text-right text-xs text-slate-500 md:block">
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-600">
            Joined
          </span>
          {joinedLabel(person.createdAt)}
        </span>

        <span
          className={cn(
            "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-bold",
            role.className,
          )}
        >
          {role.label}
        </span>

        <PeopleBanControl person={person} currentUserId={currentUserId} />
      </div>
    </li>
  );
}
