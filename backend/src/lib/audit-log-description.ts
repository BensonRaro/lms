/**
 * Turns raw audit metadata into a short, safe description for staff. Only
 * explicitly known fields are read, so payment session ids, full metadata
 * blobs or future internal fields can never leak into the log view.
 */

type Meta = Record<string, unknown>;

function asRecord(value: unknown): Meta {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Meta)
    : {};
}

function stringValue(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function numberValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function plural(count: number, one: string, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`;
}

/** `in_review` -> `in review`; keeps stored tokens human-readable. */
export function humanizeAuditToken(value: string) {
  return value.replace(/[_-]+/g, " ").trim().toLowerCase();
}

function fieldLabel(key: string) {
  const known: Record<string, string> = {
    headline: "Headline",
    bio: "Bio",
    expertise: "Expertise",
    experienceYears: "Experience",
  };
  if (known[key]) return known[key];

  const words = key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : key;
}

function formatValue(value: unknown): string {
  if (Array.isArray(value)) {
    const parts = value
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);
    return parts.length > 0 ? parts.join(", ") : "none";
  }
  if (typeof value === "string") return value.trim() || "empty";
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return "updated";
}

function describeChanges(value: unknown): string | null {
  const changes = asRecord(value);
  const keys = Object.keys(changes);
  if (keys.length === 0) return null;

  const parts = keys.map((key) => {
    const label = fieldLabel(key);
    const change = asRecord(changes[key]);

    // A bio is free text up to 1000 characters; note the edit without dumping it.
    if (key === "bio") return `${label} updated`;
    if (!("from" in change) && !("to" in change)) return `${label} updated`;
    return `${label}: ${formatValue(change.from)} → ${formatValue(change.to)}`;
  });

  return parts.join(" · ");
}

function describeAccountSetup(meta: Meta): string | null {
  const parts: string[] = [];
  const expertise = Array.isArray(meta.expertise)
    ? meta.expertise.filter((item): item is string => typeof item === "string")
    : [];
  if (expertise.length > 0) parts.push(`Expertise: ${expertise.join(", ")}`);

  const years = numberValue(meta.experienceYears);
  if (years !== null) parts.push(`${plural(years, "year")} experience`);

  const previousRole = stringValue(meta.previousRole);
  if (previousRole && previousRole !== "instructor") {
    parts.push(`Role: ${previousRole} → instructor`);
  }

  return parts.length > 0 ? parts.join(" · ") : null;
}

/** Known metadata field safe to show as the target's display name. */
export function auditTargetTitle(metadata: unknown): string | null {
  const meta = asRecord(metadata);
  return stringValue(meta.title) ?? stringValue(meta.name);
}

export function describeAuditEntry(
  action: string,
  metadata: unknown,
): string | null {
  const meta = asRecord(metadata);

  switch (action) {
    case "course.submitted": {
      const parts: string[] = [];
      const sections = numberValue(meta.sectionCount);
      const lessons = numberValue(meta.lessonCount);
      if (sections !== null) parts.push(plural(sections, "section"));
      if (lessons !== null) parts.push(plural(lessons, "lesson"));
      return parts.length > 0 ? parts.join(" · ") : null;
    }
    case "course.rejected":
      return stringValue(meta.reason);
    case "course.deleted": {
      const parts: string[] = [];
      const lessons = numberValue(meta.lessonCount);
      const status = stringValue(meta.status);
      if (lessons !== null) parts.push(plural(lessons, "lesson"));
      if (status) parts.push(`Status was ${humanizeAuditToken(status)}`);
      return parts.length > 0 ? parts.join(" · ") : null;
    }
    case "course.purchased": {
      const amount = numberValue(meta.amountCents);
      if (amount === null) return null;
      const currency = stringValue(meta.currency);
      const money = `${(amount / 100).toFixed(2)}${
        currency ? ` ${currency.toUpperCase()}` : ""
      }`;
      return `Paid ${money}`;
    }
    case "instructor.onboarded":
      return describeAccountSetup(meta);
    case "instructor.profile_created": {
      const headline = stringValue(meta.headline);
      return headline ? `Headline: ${headline}` : null;
    }
    case "instructor.profile_updated": {
      const changes = describeChanges(meta.changes);
      return changes ?? describeAccountSetup(meta);
    }
    case "user.banned": {
      const parts: string[] = [];
      const role = stringValue(meta.role);
      const reason = stringValue(meta.reason);
      if (role) parts.push(`Role: ${role}`);
      if (reason) parts.push(`Reason: ${reason}`);
      return parts.length > 0 ? parts.join(" · ") : null;
    }
    case "user.unbanned": {
      const previousReason = stringValue(meta.previousReason);
      return previousReason
        ? `Previous reason: ${previousReason}`
        : "Privileges restored";
    }
    default:
      return null;
  }
}
