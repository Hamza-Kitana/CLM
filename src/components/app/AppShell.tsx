import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  FileText,
  ClipboardCheck,
  Radar,
  LogOut,
  Menu,
  FileSignature,
  X,
  SlidersHorizontal,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { LanguageToggle } from "@/components/LanguageToggle";
import { NotificationBell } from "@/components/app/NotificationBell";
import { Button } from "@/components/ui/button";
import { useCLM } from "@/lib/clm-store";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type NavTo =
  "/app" | "/app/clients" | "/app/contracts" | "/app/review" | "/app/tracking" | "/app/settings";

export function AppShell({
  children,
  title,
  actions,
}: {
  children: ReactNode;
  title: string;
  actions?: ReactNode;
}) {
  const { logout, user, contracts } = useCLM();
  const { t } = useI18n();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const pendingReview = contracts.filter(
    (c) => c.status === "review" || c.status === "approval",
  ).length;

  const nav: Array<{
    to: NavTo;
    label: string;
    icon: typeof LayoutDashboard;
    exact?: boolean;
    mobile?: boolean;
  }> = [
    { to: "/app", label: t("nav.overview"), icon: LayoutDashboard, exact: true, mobile: true },
    { to: "/app/clients", label: t("nav.clients"), icon: Users, mobile: true },
    { to: "/app/contracts", label: t("nav.contracts"), icon: FileText, mobile: true },
    { to: "/app/review", label: t("nav.review"), icon: ClipboardCheck, mobile: true },
    { to: "/app/tracking", label: t("nav.tracking"), icon: Radar, mobile: true },
    { to: "/app/settings", label: t("nav.settings"), icon: SlidersHorizontal },
  ];

  const isActive = (item: (typeof nav)[number]) =>
    item.exact ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`);

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <aside
      className={cn(
        "flex h-full w-[min(18rem,88vw)] flex-col bg-sidebar text-sidebar-foreground",
        mobile
          ? "border-e border-sidebar-border"
          : "fixed inset-y-0 start-0 z-40 hidden lg:flex w-72",
      )}
    >
      <div className="flex items-center gap-3 border-b border-sidebar-border px-4 py-4 sm:px-5 sm:py-5">
        <span className="bg-gold flex size-10 shrink-0 items-center justify-center rounded-xl text-accent-foreground">
          <FileSignature className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-display text-base font-bold">{t("brand.name")}</p>
          <p className="truncate text-xs text-sidebar-foreground/60">{t("brand.tagline")}</p>
        </div>
        {mobile && (
          <Button
            variant="ghost"
            size="icon"
            className="ms-auto shrink-0 text-sidebar-foreground hover:bg-sidebar-accent"
            onClick={() => setOpen(false)}
          >
            <X className="size-5" />
          </Button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {nav.map((item) => {
          const active = isActive(item);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className="flex-1 truncate">{item.label}</span>
              {item.to === "/app/review" && pendingReview > 0 && (
                <span className="rounded-full bg-sidebar-primary px-2 py-0.5 text-[10px] font-bold text-sidebar-primary-foreground">
                  {pendingReview}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <p className="mb-3 truncate text-xs text-sidebar-foreground/55">
          {t("nav.loggedAs")} {user}
        </p>
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 text-sidebar-foreground hover:bg-sidebar-accent"
          onClick={() => {
            logout();
            toast.message(t("login.out"));
            navigate({ to: "/login" });
          }}
        >
          <LogOut className="size-4" />
          {t("nav.logout")}
        </Button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-dvh bg-background lg:ps-72">
      <Sidebar />
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/45"
            aria-label="close"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 start-0 animate-rise shadow-lift">
            <Sidebar mobile />
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-3 sm:gap-3 sm:px-6 sm:py-4">
          <Button
            variant="outline"
            size="icon"
            className="shrink-0 lg:hidden"
            onClick={() => setOpen(true)}
          >
            <Menu className="size-5" />
          </Button>
          <h1 className="min-w-0 flex-1 truncate font-display text-lg font-bold sm:text-2xl">
            {title}
          </h1>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <NotificationBell />
            <LanguageToggle />
            {actions ? <div className="hidden items-center gap-2 sm:flex">{actions}</div> : null}
          </div>
        </div>
        {actions ? (
          <div className="border-t border-border/50 px-3 py-2.5 sm:hidden">{actions}</div>
        ) : null}
      </header>

      <main className="mx-auto max-w-7xl px-3 py-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-8 lg:pb-8">
        {children}
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
        aria-label="Mobile"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-0.5 px-1 pt-1.5">
          {nav
            .filter((item) => item.mobile)
            .map((item) => {
              const active = isActive(item);
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "relative flex flex-col items-center gap-0.5 rounded-xl px-1 py-2 text-[10px] font-medium transition-colors",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-9 items-center justify-center rounded-xl",
                      active && "bg-primary/10 text-primary",
                    )}
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className="max-w-full truncate">{item.label}</span>
                  {item.to === "/app/review" && pendingReview > 0 && (
                    <span className="absolute end-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-bold text-destructive-foreground">
                      {pendingReview}
                    </span>
                  )}
                </Link>
              );
            })}
        </div>
      </nav>
    </div>
  );
}
