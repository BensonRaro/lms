import { useEffect, useState } from "react";
import { HiOutlineMenuAlt3, HiOutlineX } from "react-icons/hi";
import { Brand } from "@/components/globals/brand";
import { cn } from "@/lib/utils";
import { SidebarFooter } from "./dashboard-sidebar";
import { SidebarNav } from "./sidebar-nav";
import type { DashboardVariant } from "./variant";

const TONE: Record<
  DashboardVariant,
  {
    bar: string;
    button: string;
    backdrop: string;
    drawer: string;
    close: string;
    divider: string;
  }
> = {
  instructor: {
    bar: "border-white bg-white/90 shadow-soft-3d backdrop-blur-xl",
    button:
      "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 focus-visible:ring-primary/20",
    backdrop: "bg-slate-900/30",
    drawer: "border-white bg-white shadow-soft-3d",
    close: "text-slate-500 hover:bg-slate-100 hover:text-foreground",
    divider: "border-slate-100",
  },
  admin: {
    bar: "border-white/10 bg-slate-900/85 shadow-[0_24px_70px_-30px_rgba(0,0,0,0.95)] backdrop-blur-xl",
    button:
      "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 focus-visible:ring-primary/40",
    backdrop: "bg-black/60",
    drawer:
      "border-white/10 bg-slate-900 shadow-[0_30px_90px_-30px_rgba(0,0,0,0.95)]",
    close: "text-slate-400 hover:bg-white/10 hover:text-white",
    divider: "border-white/10",
  },
};

/** Compact top bar and slide-in drawer for phones and tablets. */
export function DashboardMobileBar({
  variant = "instructor",
}: {
  variant?: DashboardVariant;
}) {
  const [open, setOpen] = useState(false);
  const tone = TONE[variant];
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 lg:hidden">
        <div
          className={cn(
            "flex h-16 items-center justify-between rounded-[24px] border px-5",
            tone.bar,
          )}
        >
          <Brand tone={variant === "admin" ? "dark" : "light"} />
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="dashboard-drawer"
            aria-label="Open dashboard menu"
            className={cn(
              "grid size-10 place-items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-4",
              tone.button,
            )}
          >
            <HiOutlineMenuAlt3 className="size-5" />
          </button>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close dashboard menu"
            onClick={close}
            className={cn(
              "absolute inset-0 backdrop-blur-sm",
              tone.backdrop,
            )}
          />
          <div
            id="dashboard-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard menu"
            className={cn(
              "absolute inset-y-3 left-3 flex w-72 max-w-[85vw] flex-col overflow-hidden rounded-[28px] border",
              tone.drawer,
            )}
          >
            <div className="flex items-center justify-between px-4 py-4">
              <Brand tone={variant === "admin" ? "dark" : "light"} />
              <button
                type="button"
                autoFocus
                onClick={close}
                aria-label="Close dashboard menu"
                className={cn(
                  "grid size-9 place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30",
                  tone.close,
                )}
              >
                <HiOutlineX className="size-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 pb-4">
              <SidebarNav variant={variant} onNavigate={close} />
            </div>
            <div className={cn("border-t p-3", tone.divider)}>
              <SidebarFooter variant={variant} onNavigate={close} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
