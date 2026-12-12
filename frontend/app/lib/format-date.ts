/**
 * Absolute comment date. Reviews render after client-side fetch, so there is no
 * server/client locale mismatch to hydrate.
 */
export function formatCommentDate(iso: string) {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}
