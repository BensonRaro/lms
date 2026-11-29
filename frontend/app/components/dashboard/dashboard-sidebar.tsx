import { HiOutlineLogout } from "react-icons/hi";
import { Brand } from "@/components/globals/brand";
import { useSignOut } from "@/lib/hooks/use-sign-out";
import { initialsOf } from "@/lib/initials";
import { useSessionUser } from "@/lib/session";
import { cn } from "@/lib/utils";
import { SidebarNav } from "./sidebar-nav";
import type { DashboardVariant } from "./variant";

const TONE: Record<
  DashboardVariant,
  {
    aside: string;
    divider: string;
    panel: string;
    name: string;
    email: string;
    signOut: string;
    avatar: string;
    skeleton: string;
  }
> = {
  instructor: {
    aside: "border-white bg-white/90 shadow-soft-3d backdrop-blur-xl",
    divider: "border-slate-100",
    panel: "bg-slate-50/80",
    name: "text-foreground",
    email: "text-slate-500",
    signOut: "text-slate-600 hover:bg-white hover:text-red-600",
    avatar: "bg-primary-soft text-primary",
    skeleton: "bg-slate-200/70",
  },
  admin: {
    aside:
      "border-white/10 bg-slate-900/80 shadow-[0_24px_70px_-30px_rgba(0,0,0,0.95)] backdrop-blur-xl",
    divider: "border-white/10",
    panel: "bg-white/[0.04]",
    name: "text-white",
    email: "text-slate-400",
    signOut: "text-slate-300 hover:bg-red-500/10 hover:text-red-300",
    avatar: "bg-primary/20 text-violet-200",
    skeleton: "bg-white/10",
  },
};

function UserAvatar({
  name,
  image,
  variant,
}: {
  name: string;
  image?: string | null;
  variant: DashboardVariant;
}) {
  return image ? (
    <img
      src={image}
      alt=""
      className="size-9 shrink-0 rounded-full object-cover"
    />
  ) : (
    <span
      aria-hidden
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold",
        TONE[variant].avatar,
      )}
    >
      {initialsOf(name) || "?"}
    </span>
  );
}

/** Signed-in identity plus the sign-out action, pinned to the sidebar bottom. */
export function SidebarFooter({
  variant,
  onNavigate,
}: {
  variant: DashboardVariant;
  onNavigate?: () => void;
}) {
  const { user, isPending } = useSessionUser();
  const signOut = useSignOut();
  const tone = TONE[variant];
  const displayName = user?.name || user?.email || "";

  const handleSignOut = async () => {
    onNavigate?.();
    await signOut();
  };

  return (
    <div className={cn("rounded-2xl p-3", tone.panel)}>
      {isPending || !user ? (
        <div aria-hidden className="flex items-center gap-2.5">
          <span
            className={cn(
              "size-9 animate-pulse rounded-full",
              tone.skeleton,
            )}
          />
          <div className="flex-1 space-y-1.5">
            <span
              className={cn(
                "block h-3 w-24 animate-pulse rounded",
                tone.skeleton,
              )}
            />
            <span
              className={cn(
                "block h-2.5 w-32 animate-pulse rounded",
                tone.skeleton,
              )}
            />
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2.5">
          <UserAvatar
            name={displayName}
            image={user.image}
            variant={variant}
          />
          <div className="min-w-0">
            <p className={cn("truncate text-sm font-semibold", tone.name)}>
              {displayName}
            </p>
            <p className={cn("truncate text-xs", tone.email)}>{user.email}</p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleSignOut}
        disabled={isPending || !user}
        className={cn(
          "mt-3 flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors disabled:opacity-50",
          tone.signOut,
        )}
      >
        <HiOutlineLogout className="size-4" />
        Sign out
      </button>
    </div>
  );
}

/** Floating sidebar card shown from `lg` upwards. */
export function DashboardSidebar({
  variant = "instructor",
}: {
  variant?: DashboardVariant;
}) {
  const tone = TONE[variant];

  return (
    <aside
      className={cn(
        "sticky top-4 hidden h-[calc(100svh-2rem)] w-72 shrink-0 flex-col overflow-hidden rounded-[28px] border lg:flex",
        tone.aside,
      )}
    >
      <div className="px-5 pb-5 pt-6">
        <Brand tone={variant === "admin" ? "dark" : "light"} />
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        <SidebarNav variant={variant} />
      </div>
      <div className={cn("border-t p-3", tone.divider)}>
        <SidebarFooter variant={variant} />
      </div>
    </aside>
  );
}
