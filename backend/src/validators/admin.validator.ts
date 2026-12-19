import { z } from "zod";

/**
 * A rejection must explain what needs to change, so the instructor can act on
 * it without a back-and-forth. Kept short enough to read at a glance.
 */
export const rejectCourseSchema = z
  .object({
    reason: z
      .string()
      .trim()
      .min(20, "Explain what needs to change (at least 20 characters).")
      .max(1000, "Keep the note under 1000 characters."),
  })
  .strict();

/** Role facets for the admin people directory; `all` means every account. */
export const ADMIN_PEOPLE_ROLES = [
  "all",
  "student",
  "instructor",
  "admin",
  "superadmin",
] as const;

/**
 * Query string for the staff account directory. Search is free text matched
 * against name and email; paging is capped like every list endpoint.
 */
export const adminPeopleQuerySchema = z
  .object({
    q: z.string().trim().max(100).optional(),
    role: z.enum(ADMIN_PEOPLE_ROLES).default("all"),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(10),
  })
  .strict();

export type AdminPeopleQuery = z.infer<typeof adminPeopleQuerySchema>;

/** A ban must say why so the account holder and audit trail have a reason. */
export const BAN_REASON_MIN = 10;
export const BAN_REASON_MAX = 500;

export const banUserSchema = z
  .object({
    reason: z
      .string()
      .trim()
      .min(
        BAN_REASON_MIN,
        `Give a reason for banning this account (at least ${BAN_REASON_MIN} characters).`,
      )
      .max(BAN_REASON_MAX, `Keep the reason under ${BAN_REASON_MAX} characters.`),
  })
  .strict();

export type BanUserInput = z.infer<typeof banUserSchema>;

/** Category facets for the staff audit log; matches the action groups. */
export const AUDIT_LOG_CATEGORY_FILTERS = [
  "all",
  "courses",
  "accounts",
  "purchases",
] as const;

/** Query string for the append-only audit log, newest-first when returned. */
export const adminAuditLogQuerySchema = z
  .object({
    category: z.enum(AUDIT_LOG_CATEGORY_FILTERS).default("all"),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(10),
  })
  .strict();

export type AdminAuditLogQuery = z.infer<typeof adminAuditLogQuerySchema>;
