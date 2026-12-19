/** Shared ban state helpers for sessions, middleware and admin DTOs. */

export const ACCOUNT_BANNED_CODE = "ACCOUNT_BANNED";
export const BANNED_USER_CODE = "BANNED_USER";

type BanFields = {
  banned?: unknown;
  banReason?: unknown;
};

function banFieldsOf(user: unknown): BanFields | null {
  return typeof user === "object" && user !== null
    ? (user as BanFields)
    : null;
}

/** A stored `true` is the only banned state; legacy accounts are active. */
export function isAccountBanned(user: unknown) {
  return banFieldsOf(user)?.banned === true;
}

export function banReasonOf(user: unknown) {
  const reason = banFieldsOf(user)?.banReason;
  return typeof reason === "string" && reason.trim() ? reason.trim() : null;
}

/**
 * Message shown to a suspended account. The reason is written by staff for the
 * account holder, so it is safe to repeat back on sign-in.
 */
export function bannedAccountMessage(reason: string | null) {
  return reason
    ? `Your account has been suspended. Reason: ${reason}`
    : "Your account has been suspended. Contact support if you believe this is a mistake.";
}
