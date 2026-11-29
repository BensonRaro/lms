import type { AdminOverview } from "@/lib/api/admin";

/**
 * Secondary course counts for the admin console sidebar: what is not waiting
 * in the queue or published yet.
 */
export function AdminBreakdown({
  overview,
  isPending,
}: {
  overview: AdminOverview | undefined;
  isPending: boolean;
}) {
  const rows = [
    { label: "Drafts", value: overview?.courses.draft },
    { label: "Rejected", value: overview?.courses.rejected },
    { label: "Total courses", value: overview?.courses.total },
  ];

  return (
    <section className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-lg shadow-black/20">
      <h2 className="text-sm font-bold text-white">At a glance</h2>
      <dl className="mt-4 space-y-3 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between">
            <dt className="text-slate-400">{row.label}</dt>
            <dd className="font-semibold text-white">
              {isPending || row.value === undefined ? "—" : row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
