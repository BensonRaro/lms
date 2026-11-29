import { authClient } from "./auth-client";

export type UserRole = "student" | "instructor" | "admin" | "superadmin";

type SessionData = NonNullable<
  Awaited<ReturnType<typeof authClient.getSession>>["data"]
>;

/** Session user plus the platform role added by the backend auth config. */
export type AppUser = SessionData["user"] & { role?: UserRole };

/**
 * Reads the better-auth session with a typed `role`. Treat a missing role as
 * `student` so accounts created before roles existed behave correctly.
 */
export function useSessionUser() {
  const session = authClient.useSession();
  const user = session.data?.user as AppUser | undefined;
  const role: UserRole | undefined = user
    ? (user.role ?? "student")
    : undefined;

  return { ...session, user, role };
}

export function isAdmin(role?: UserRole) {
  return role === "admin" || role === "superadmin";
}

export function isInstructor(role?: UserRole) {
  return role === "instructor";
}

/** Accounts with a dashboard of their own: instructors and staff. */
export function hasDashboard(role?: UserRole) {
  return isInstructor(role) || isAdmin(role);
}

/**
 * Landing page for a dashboard account. Staff always go to the admin console;
 * admins are deliberately kept out of the instructor workspace.
 */
export function dashboardPath(role?: UserRole) {
  return isAdmin(role) ? "/dashboard/admin" : "/dashboard/instructor";
}
