import { api } from "./client";

/** Category facets for the audit log; matches the backend validator. */
export const AUDIT_LOG_CATEGORIES = [
  "all",
  "courses",
  "accounts",
  "purchases",
] as const;

export type AuditLogCategoryFilter = (typeof AUDIT_LOG_CATEGORIES)[number];
export type AuditLogCategory = Exclude<AuditLogCategoryFilter, "all"> | "other";

/** One row in the staff audit log; raw metadata never reaches the client. */
export type AdminAuditLogEntry = {
  id: string;
  action: string;
  actionLabel: string;
  category: AuditLogCategory;
  actor: { id: string; name: string | null; email: string | null };
  targetType: string;
  targetId: string;
  targetLabel: string | null;
  detail: string | null;
  createdAt: string | null;
};

/** Unfiltered totals for the audit log summary cards. */
export type AdminAuditLogSummary = {
  total: number;
  courses: number;
  accounts: number;
  purchases: number;
};

/** One page of the append-only audit trail. */
export type AdminAuditLogPage = {
  items: AdminAuditLogEntry[];
  total: number;
  page: number;
  pageSize: number;
  summary: AdminAuditLogSummary;
};

export type AdminAuditLogQuery = {
  category: AuditLogCategoryFilter;
  page: number;
  pageSize: number;
};

/** GET /api/admin/audit-logs — append-only trail, newest first. */
export async function fetchAdminAuditLogs(query: AdminAuditLogQuery) {
  const response = await api.get<{ data: AdminAuditLogPage }>(
    "/api/admin/audit-logs",
    {
      params: {
        category: query.category,
        page: query.page,
        pageSize: query.pageSize,
      },
    },
  );
  return response.data.data;
}
