import { Navigate, Outlet } from "react-router";
import { DashboardMobileBar } from "@/components/dashboard/dashboard-mobile-bar";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { PageLoader } from "@/components/globals/page-loader";
import { isAdmin, isInstructor, useSessionUser } from "@/lib/session";

/**
 * Dark admin console shell: the instructor layout's structure and spacing on
 * a slate-950 surface. Staff only; instructors and learners are redirected to
 * the workspace that matches their role.
 */
export default function AdminDashboardLayout() {
  const { user, role } = useSessionUser();

  if (!user) {
    return <PageLoader />;
  }

  if (!isAdmin(role)) {
    return (
      <Navigate
        to={isInstructor(role) ? "/dashboard/instructor" : "/become-instructor"}
        replace
      />
    );
  }

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] overflow-hidden bg-gradient-to-b from-primary/20 via-slate-950/70 to-slate-950"
      >
        <div className="absolute inset-0 bg-grid-soft opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      </div>

      <DashboardMobileBar variant="admin" />

      <div className="relative mx-auto flex w-full max-w-[110rem] items-start gap-5 px-3 pt-3 sm:px-5 lg:gap-6 lg:px-6 lg:pt-4">
        <DashboardSidebar variant="admin" />

        <main className="min-w-0 flex-1 pb-16 pt-3 lg:pt-0">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
