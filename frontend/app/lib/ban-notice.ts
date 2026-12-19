/**
 * Shared ban-notice plumbing for auth failures. The backend's Better-auth
 * session hook rejects banned accounts with `BANNED_USER`; the login screen
 * and OAuth error callbacks send those users to the dashboard notice instead
 * of the backend error page.
 */
export const BANNED_USER_CODE = "BANNED_USER";

const SUSPENDED_PREFIX = "Your account has been suspended. Reason: ";
const FALLBACK_REASON =
  "Contact support if you believe this is a mistake.";

/** Builds the dashboard URL that renders the suspension notice. */
export function bannedDashboardPath(message?: string | null) {
  const params = new URLSearchParams({
    error: BANNED_USER_CODE,
    error_description: message?.trim() || "Your account has been suspended.",
  });
  return `/dashboard?${params.toString()}`;
}

/**
 * Extracts the ban reason from the dashboard query string, returning null
 * when the visit is not a banned-account notice.
 */
export function banReasonFromSearch(search: string) {
  const params = new URLSearchParams(search);
  if (params.get("error") !== BANNED_USER_CODE) return null;

  const description = params.get("error_description")?.trim() ?? "";
  if (!description) return FALLBACK_REASON;

  if (description.startsWith(SUSPENDED_PREFIX)) {
    const reason = description.slice(SUSPENDED_PREFIX.length).trim();
    return reason || FALLBACK_REASON;
  }

  return description;
}
