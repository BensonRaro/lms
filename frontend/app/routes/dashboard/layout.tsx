import { Navigate, Outlet, useLocation } from "react-router";
import { PageLoader } from "@/components/globals/page-loader";
import { useSessionUser } from "@/lib/session";

/**
 * Authentication boundary for every dashboard. It renders no chrome: the
 * instructor and admin layouts own their shells and role checks, so a staff
 * account can never land inside the instructor workspace (and vice versa).
 */
export default function DashboardLayout() {
  const location = useLocation();
  const { user, isPending } = useSessionUser();

  if (isPending) {
    return <PageLoader />;
  }

  if (!user) {
    const next = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />;
  }

  return <Outlet />;
}
