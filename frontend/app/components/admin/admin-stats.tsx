import {
  HiOutlineClipboardCheck,
  HiOutlineGlobeAlt,
  HiOutlineUsers,
} from "react-icons/hi";
import type { AdminOverview } from "@/lib/api/admin";

/**
 * Platform counts shown under the admin welcome banner. Values stay blank
 * while the overview request is in flight instead of flashing zeros.
 */
export function AdminStats({
  overview,
  isPending,
}: {
  overview: AdminOverview | undefined;
  isPending: boolean;
}) {
  const stats = [
    {
      label: "Awaiting review",
      value: overview?.courses.inReview,
      icon: HiOutlineClipboardCheck,
    },
    {
      label: "Published",
      value: overview?.courses.published,
      icon: HiOutlineGlobeAlt,
    },
    {
      label: "Instructors",
      value: overview?.instructors,
      icon: HiOutlineUsers,
    },
  ];

  return (
    <dl
      className="grid gap-4 sm:grid-cols-3"
      aria-busy={isPending}
    >
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex items-center gap-4 rounded-[24px] border border-white/10 bg-white/[0.04] p-5 shadow-lg shadow-black/20"
        >
          <span className="grid size-11 place-items-center rounded-2xl bg-primary/15 text-violet-300">
            <stat.icon className="size-5" />
          </span>
          <div className="min-w-0">
            {isPending || stat.value === undefined ? (
              <span
                aria-hidden
                className="block h-7 w-12 animate-pulse rounded-lg bg-white/10"
              />
            ) : (
              <dd className="text-2xl font-extrabold tracking-tight text-white">
                {stat.value}
              </dd>
            )}
            <dt className="text-xs font-medium text-slate-400">{stat.label}</dt>
          </div>
        </div>
      ))}
    </dl>
  );
}
