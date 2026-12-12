/**
 * The checks every staff review should make. Shared by the admin overview and
 * the per-course review page so the guidance can't drift.
 */
export function ReviewStandardsCard() {
  return (
    <section className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-lg shadow-black/20">
      <h2 className="font-bold text-white">What to check</h2>
      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-400">
        {[
          "Every lesson has a video attached and written material beneath it.",
          "Outcomes match the description and the level.",
          "The first lesson is a real preview of the course.",
          "Pricing and category are accurate.",
        ].map((standard) => (
          <li key={standard} className="flex gap-2">
            <span aria-hidden className="text-primary">
              •
            </span>
            {standard}
          </li>
        ))}
      </ul>
    </section>
  );
}
