import { Link, useRouterState } from "@tanstack/react-router";
import { BarChart3, BookOpen, CalendarDays, LayoutDashboard, Menu, Settings, Sparkles, Trophy, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { PageSkeleton } from "./ui-bits";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/subjects", label: "My Subjects", icon: BookOpen },
  { to: "/planner", label: "Study Planner", icon: CalendarDays },
  { to: "/progress", label: "Progress", icon: BarChart3 },
  { to: "/assistant", label: "AI Assistant", icon: Sparkles },
  { to: "/goals", label: "Goals", icon: Trophy },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 rounded-lg">
      <img src="/favicon.svg" alt="" className="size-8" />
      <span className="font-display text-lg font-semibold tracking-tight">Study<span className="text-primary">Path</span></span>
    </Link>
  );
}
function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon }) => {
        const active = to === "/" ? path === "/" : path.startsWith(to);
        return (
          <Link key={to} to={to} onClick={onNavigate} aria-current={active ? "page" : undefined}
            className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground")}>
            <Icon className={cn("size-4", active && "text-primary")} aria-hidden />
            {label}
            {to === "/assistant" && <span className="ml-auto rounded bg-gold/15 px-1.5 text-[10px] font-semibold text-gold">AI</span>}
          </Link>
        );
      })}
    </nav>
  );
}
export function AppShell({ children }: { children: ReactNode }) {
  const { data, ready, storageError } = useStore();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  const initials = data.settings.displayName.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-sidebar-border bg-sidebar p-5 lg:flex">
        <Logo />
        <div className="mt-8 flex-1"><NavList /></div>
        <Link to="/settings" className="flex items-center gap-3 rounded-lg p-2 hover:bg-sidebar-accent">
          <span className="grid size-9 place-items-center rounded-full bg-gradient-primary text-xs font-semibold text-primary-foreground">{initials || "S"}</span>
          <span className="min-w-0"><span className="block truncate text-sm font-medium">{data.settings.displayName}</span><span className="text-xs text-muted-foreground">Profile & settings</span></span>
        </Link>
      </aside>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur lg:hidden">
        <Logo />
        <button onClick={() => setOpen(true)} aria-label="Open navigation" aria-expanded={open} className="grid size-10 place-items-center rounded-lg hover:bg-accent"><Menu className="size-5" /></button>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-background/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col bg-sidebar p-5 shadow-2xl animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between"><Logo /><button onClick={() => setOpen(false)} aria-label="Close navigation" className="grid size-9 place-items-center rounded-lg hover:bg-sidebar-accent"><X className="size-5" /></button></div>
            <div className="mt-8"><NavList onNavigate={() => setOpen(false)} /></div>
          </div>
        </div>
      )}
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        {storageError && <div role="alert" className="mb-4 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm">{storageError}</div>}
        {ready ? children : <PageSkeleton />}
      </main>
    </div>
  );
}
