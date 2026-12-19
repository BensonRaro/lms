import type { AdminAuditLogQuery } from "../validators/admin.validator.js";
import { AUDIT_ACTION_GROUPS } from "./audit-log-dto.js";

/** The only narrowing the audit log query ever applies: a fixed action list. */
export type AuditLogFilter = { action?: { $in: string[] } };

/**
 * Native query for the audit log. Category values arrive from the validated
 * enum and select a fixed action list, never raw client input.
 */
export function auditLogFilter(
  category: AdminAuditLogQuery["category"],
): AuditLogFilter {
  if (category === "all") return {};
  return { action: { $in: [...AUDIT_ACTION_GROUPS[category]] } };
}
