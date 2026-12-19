import { NavLink } from "react-router";
import type { IconType } from "react-icons";
import {
  HiOutlineBookOpen,
  HiOutlineChartBar,
  HiOutlineDocumentText,
  HiOutlineGlobeAlt,
  HiOutlineStar,
  HiOutlineUserCircle,
  HiOutlineUsers,
  HiOutlineViewGrid,
} from "react-icons/hi";
import { cn } from "@/lib/utils";
import type { DashboardVariant } from "./variant";

type NavItem = {
  label: string;
  icon: IconType;
  to?: string;
  /** Exact-match the path (used for the section roots). */
  end?: boolean;
  /** Destinations that aren't built yet render as non-interactive. */
  soon?: boolean;
};

const SECTIONS: Record<DashboardVariant, { label: string; items: NavItem[] }[]> =
  {
    instructor: [
      {
        label: "Teaching",
        items: [
          {
            label: "Overview",
            to: "/dashboard/instructor",
            end: true,
            icon: HiOutlineViewGrid,
          },
          {
            label: "Courses",
            to: "/dashboard/instructor/courses",
            icon: HiOutlineBookOpen,
          },
          {
            label: "Reviews",
            to: "/dashboard/instructor/reviews",
            icon: HiOutlineStar,
          },
          {
            label: "Analytics",
            to: "/dashboard/instructor/analytics",
            icon: HiOutlineChartBar,
          },
        ],
      },
      {
        label: "Account",
        items: [
          {
            label: "Profile",
            to: "/dashboard/instructor/profile",
            icon: HiOutlineUserCircle,
          },
          {
            label: "Browse courses",
            to: "/",
            end: true,
            icon: HiOutlineGlobeAlt,
          },
        ],
      },
    ],
    admin: [
      {
        label: "Moderation",
        items: [
          {
            label: "Overview",
            to: "/dashboard/admin",
            end: true,
            icon: HiOutlineViewGrid,
          },
          {
            label: "All courses",
            to: "/dashboard/admin/courses",
            icon: HiOutlineBookOpen,
          },
          {
            label: "People",
            to: "/dashboard/admin/people",
            icon: HiOutlineUsers,
          },
        ],
      },
      {
        label: "Account",
        items: [
          {
            label: "Audit log",
            to: "/dashboard/admin/audit-log",
            icon: HiOutlineDocumentText,
          },
          {
            label: "Browse courses",
            to: "/",
            end: true,
            icon: HiOutlineGlobeAlt,
          },
        ],
      },
    ],
  };

const TONE: Record<
  DashboardVariant,
  {
    label: string;
    active: string;
    idle: string;
    soon: string;
    soonBadge: string;
  }
> = {
  instructor: {
    label: "text-slate-400",
    active: "bg-primary-soft text-primary",
    idle: "text-slate-600 hover:bg-slate-100/80 hover:text-foreground",
    soon: "text-slate-400",
    soonBadge: "bg-slate-100 text-slate-400",
  },
  admin: {
    label: "text-slate-500",
    active: "bg-primary/20 text-violet-200",
    idle: "text-slate-400 hover:bg-white/5 hover:text-white",
    soon: "text-slate-600",
    soonBadge: "bg-white/5 text-slate-500",
  },
};

/**
 * Dashboard navigation for the sidebar and its mobile drawer. Each variant
 * gets its own sections and palette; unbuilt destinations show a "Soon" badge
 * instead of dead links.
 */
export function SidebarNav({
  variant,
  onNavigate,
}: {
  variant: DashboardVariant;
  onNavigate?: () => void;
}) {
  const tone = TONE[variant];

  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-6">
      {SECTIONS[variant].map((section) => (
        <div key={section.label}>
          <p
            className={cn(
              "px-3 text-[11px] font-bold uppercase tracking-wider",
              tone.label,
            )}
          >
            {section.label}
          </p>
          <ul className="mt-2 space-y-1">
            {section.items.map((item) => (
              <li key={item.label}>
                {item.to ? (
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive ? tone.active : tone.idle,
                      )
                    }
                  >
                    <item.icon className="size-[18px] shrink-0" />
                    {item.label}
                  </NavLink>
                ) : (
                  <span
                    aria-disabled="true"
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
                      tone.soon,
                    )}
                  >
                    <item.icon className="size-[18px] shrink-0" />
                    {item.label}
                    <span
                      className={cn(
                        "ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                        tone.soonBadge,
                      )}
                    >
                      Soon
                    </span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
