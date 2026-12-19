import { Navigate, useLocation } from "react-router";
import { HiOutlineBan } from "react-icons/hi";
import type { Route } from "./+types/index";
import { PageLoader } from "@/components/globals/page-loader";
import { banReasonFromSearch } from "@/lib/ban-notice";
import { isAdmin, isInstructor, useSessionUser } from "@/lib/session";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Account banned · Lumina" },
    {
      name: "description",
      content: "This account has been suspended by an administrator.",
    },
  ];
}

/**
 * Bare suspension card for banned accounts. It deliberately renders no site
 * chrome or dashboard navigation: the reason is the only thing shown.
 */
function BannedAccountCard({ reason }: { reason: string }) {
  return (
    <main className="grid min-h-screen place-items-center bg-background p-4 sm:p-8">
      <section
        role="alert"
        className="w-full max-w-md rounded-[32px] border border-slate-100 bg-white p-8 text-center shadow-soft-3d"
      >
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-red-50 text-red-600">
          <HiOutlineBan aria-hidden className="size-7" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-foreground">
          Account banned
        </h1>
        <div className="mt-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-left">
          <p className="text-[11px] font-bold uppercase tracking-wider text-red-500">
            Reason
          </p>
          <p className="mt-1 text-sm leading-relaxed text-red-800">{reason}</p>
        </div>
      </section>
    </main>
  );
}

/** Sends signed-in accounts to their role workspace and guests to login. */
function DashboardRedirect() {
  const { user, role, isPending } = useSessionUser();

  if (isPending) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (isAdmin(role)) return <Navigate to="/dashboard/admin" replace />;
  if (isInstructor(role)) return <Navigate to="/dashboard/instructor" replace />;
  return <Navigate to="/" replace />;
}

/**
 * Generic `/dashboard` entry point. A banned sign-in attempt lands here with
 * the suspension reason; everyone else is routed to their own workspace.
 */
export default function DashboardIndexPage() {
  const location = useLocation();
  const reason = banReasonFromSearch(location.search);

  if (reason) return <BannedAccountCard reason={reason} />;
  return <DashboardRedirect />;
}
