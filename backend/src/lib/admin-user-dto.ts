import type { Role } from "../middlewares/auth.js";

/** Every platform role a stored account can hold. */
export const USER_ROLES = [
  "student",
  "instructor",
  "admin",
  "superadmin",
] as const satisfies readonly Role[];

export type AdminUserRole = (typeof USER_ROLES)[number];

/** One account row in the admin people directory; auth internals omitted. */
export type AdminUserDTO = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: AdminUserRole;
  banned: boolean;
  banReason: string | null;
  bannedAt: string | null;
  createdAt: string | null;
};

/** Role totals for the people page cards, independent of active filters. */
export type AdminPeopleSummaryDTO = {
  total: number;
  students: number;
  instructors: number;
  admins: number;
  superadmins: number;
};

/** One page of the account directory plus the unfiltered role totals. */
export type AdminPeoplePageDTO = {
  items: AdminUserDTO[];
  total: number;
  page: number;
  pageSize: number;
  summary: AdminPeopleSummaryDTO;
};

/** Lean shape of a better-auth `user` document; no Mongoose model owns it. */
export type AuthUserRecord = {
  _id: unknown;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
  banned?: boolean | null;
  banReason?: string | null;
  bannedAt?: Date | string | null;
  createdAt?: Date | string | null;
};

/** Legacy accounts without a stored role behave as learners, same as sessions. */
export function normalizeUserRole(role: unknown): AdminUserRole {
  return typeof role === "string" &&
    (USER_ROLES as readonly string[]).includes(role)
    ? (role as AdminUserRole)
    : "student";
}

/** Explicit mapper so password/account fields can never reach the client. */
export function toAdminUserDTO(doc: AuthUserRecord): AdminUserDTO {
  const email = doc.email?.trim() ?? "";
  const name = doc.name?.trim() || email || "Unnamed account";
  const created = doc.createdAt ? new Date(doc.createdAt) : null;
  const validCreated = created && !Number.isNaN(created.getTime());
  const banned = doc.banned === true;
  const bannedAt = doc.bannedAt ? new Date(doc.bannedAt) : null;
  const reason =
    typeof doc.banReason === "string" && doc.banReason.trim()
      ? doc.banReason.trim()
      : null;

  return {
    id: String(doc._id ?? ""),
    name,
    email,
    image: doc.image ?? null,
    role: normalizeUserRole(doc.role),
    banned,
    banReason: banned ? reason : null,
    bannedAt:
      banned && bannedAt && !Number.isNaN(bannedAt.getTime())
        ? bannedAt.toISOString()
        : null,
    createdAt: validCreated ? created.toISOString() : null,
  };
}

/** Sums grouped role rows for the directory cards. */
export function summarizeUserRoles(
  rows: { _id: string | null; count: number }[],
): AdminPeopleSummaryDTO {
  const summary: AdminPeopleSummaryDTO = {
    total: 0,
    students: 0,
    instructors: 0,
    admins: 0,
    superadmins: 0,
  };

  for (const row of rows) {
    summary.total += row.count;
    switch (normalizeUserRole(row._id)) {
      case "instructor":
        summary.instructors += row.count;
        break;
      case "admin":
        summary.admins += row.count;
        break;
      case "superadmin":
        summary.superadmins += row.count;
        break;
      default:
        summary.students += row.count;
    }
  }

  return summary;
}
