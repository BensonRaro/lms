import {
  auditTargetTitle,
  describeAuditEntry,
  humanizeAuditToken,
} from "./audit-log-description.js";

/** Every known action grouped by the category its log entry belongs to. */
export const AUDIT_ACTION_GROUPS = {
  courses: [
    "course.submitted",
    "course.approved",
    "course.rejected",
    "course.deleted",
  ],
  accounts: [
    "instructor.onboarded",
    "instructor.profile_created",
    "instructor.profile_updated",
    "user.banned",
    "user.unbanned",
  ],
  purchases: ["course.purchased"],
} as const;

export type AuditLogCategory = "courses" | "accounts" | "purchases" | "other";

const ACTION_LABELS: Record<string, string> = {
  "course.submitted": "Course submitted for review",
  "course.approved": "Course approved",
  "course.rejected": "Course rejected",
  "course.deleted": "Course deleted",
  "course.purchased": "Course purchased",
  "instructor.onboarded": "Instructor onboarded",
  "instructor.profile_created": "Instructor profile created",
  "instructor.profile_updated": "Instructor profile updated",
  "user.banned": "User banned",
  "user.unbanned": "User unbanned",
};

/** Lean append-only audit row; metadata stays opaque and is never returned. */
export type AuditLogRecord = {
  _id: unknown;
  actorId: string;
  action: string;
  targetType: string;
  targetId: string;
  metadata?: unknown;
  createdAt?: Date | string | null;
};

/** Actor identity resolved for display; nulls when the account is gone. */
export type AuditActorDTO = {
  id: string;
  name: string | null;
  email: string | null;
};

export type AdminAuditLogEntryDTO = {
  id: string;
  action: string;
  actionLabel: string;
  category: AuditLogCategory;
  actor: AuditActorDTO;
  targetType: string;
  targetId: string;
  targetLabel: string | null;
  detail: string | null;
  createdAt: string | null;
};

export type AdminAuditLogSummaryDTO = {
  total: number;
  courses: number;
  accounts: number;
  purchases: number;
};

export type AdminAuditLogPageDTO = {
  items: AdminAuditLogEntryDTO[];
  total: number;
  page: number;
  pageSize: number;
  summary: AdminAuditLogSummaryDTO;
};

export function auditCategoryFor(action: string): AuditLogCategory {
  for (const category of Object.keys(AUDIT_ACTION_GROUPS) as Exclude<
    AuditLogCategory,
    "other"
  >[]) {
    if (
      (AUDIT_ACTION_GROUPS[category] as readonly string[]).includes(action)
    ) {
      return category;
    }
  }
  return "other";
}

/** Human label for an action; unknown future actions degrade gracefully. */
export function auditActionLabel(action: string) {
  if (ACTION_LABELS[action]) return ACTION_LABELS[action];

  const words = action.split(".").filter(Boolean).map(humanizeAuditToken);
  if (words.length === 0) return "Activity";
  const phrase = words.join(" ");
  return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}

export function toAdminAuditLogDTO(
  record: AuditLogRecord,
  context: {
    actor: { name: string | null; email: string | null } | null;
    targetLabel: string | null;
  },
): AdminAuditLogEntryDTO {
  const created = record.createdAt ? new Date(record.createdAt) : null;
  const validCreated = created && !Number.isNaN(created.getTime());

  return {
    id: String(record._id ?? ""),
    action: record.action,
    actionLabel: auditActionLabel(record.action),
    category: auditCategoryFor(record.action),
    actor: {
      id: record.actorId,
      name: context.actor?.name ?? null,
      email: context.actor?.email ?? null,
    },
    targetType: record.targetType,
    targetId: record.targetId,
    targetLabel: auditTargetTitle(record.metadata) ?? context.targetLabel,
    detail: describeAuditEntry(record.action, record.metadata),
    createdAt: validCreated ? created.toISOString() : null,
  };
}

/** Totals for the summary cards, aggregated over unfiltered action counts. */
export function summarizeAuditCategories(
  rows: { _id: string; count: number }[],
): AdminAuditLogSummaryDTO {
  const summary: AdminAuditLogSummaryDTO = {
    total: 0,
    courses: 0,
    accounts: 0,
    purchases: 0,
  };

  for (const row of rows) {
    summary.total += row.count;
    switch (auditCategoryFor(row._id)) {
      case "courses":
        summary.courses += row.count;
        break;
      case "accounts":
        summary.accounts += row.count;
        break;
      case "purchases":
        summary.purchases += row.count;
        break;
      default:
        break;
    }
  }

  return summary;
}
