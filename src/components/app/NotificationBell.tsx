import { Link } from "@tanstack/react-router";
import { AlertTriangle, Bell, CheckCheck, ClipboardCheck, Clock3, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { daysLeft, useCLM } from "@/lib/clm-store";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const READ_KEY = "clm-notif-read-v1";

type Notif = {
  id: string;
  tone: "danger" | "warn" | "info";
  title: string;
  detail: string;
  to: "/app/tracking" | "/app/review" | "/app/contracts/$id";
  params?: { id: string };
};

function loadRead(): Set<string> {
  try {
    const raw = window.localStorage.getItem(READ_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as string[];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function saveRead(ids: Set<string>) {
  window.localStorage.setItem(READ_KEY, JSON.stringify([...ids]));
}

export function NotificationBell() {
  const { contracts, clientOf } = useCLM();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [read, setRead] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setRead(loadRead());
  }, []);

  const items = useMemo<Notif[]>(() => {
    const list: Notif[] = [];

    for (const c of contracts) {
      if (c.status === "active") {
        const left = daysLeft(c.endDate);
        if (left < 0) {
          list.push({
            id: `expired-${c.id}`,
            tone: "danger",
            title: t("notif.expiredTitle"),
            detail: `${c.title} · ${clientOf(c.clientId)?.name ?? ""} · ${t("tracking.late")} ${Math.abs(left)} ${t("tracking.day")}`,
            to: "/app/contracts/$id",
            params: { id: c.id },
          });
        } else if (left <= 30) {
          list.push({
            id: `expiring-${c.id}`,
            tone: "warn",
            title: t("notif.expiringTitle"),
            detail: `${c.title} · ${left} ${t("dash.days")}`,
            to: "/app/contracts/$id",
            params: { id: c.id },
          });
        }
        if (c.autoRenew && left <= 30 && left >= 0) {
          list.push({
            id: `renew-${c.id}`,
            tone: "info",
            title: t("notif.renewTitle"),
            detail: `${c.title} · ${t("tracking.ends")} ${c.endDate}`,
            to: "/app/contracts/$id",
            params: { id: c.id },
          });
        }
      }

      if (c.status === "review" || c.status === "approval" || c.status === "draft") {
        list.push({
          id: `review-${c.id}`,
          tone: "info",
          title: t("notif.reviewTitle"),
          detail: `${c.title} · ${clientOf(c.clientId)?.name ?? ""}`,
          to: "/app/review",
        });
      }

      for (const o of c.obligations) {
        if (!o.done && daysLeft(o.dueDate) < 0) {
          list.push({
            id: `obl-${c.id}-${o.id}`,
            tone: "danger",
            title: t("notif.obligationTitle"),
            detail: `${o.title} — ${c.title}`,
            to: "/app/contracts/$id",
            params: { id: c.id },
          });
        }
      }
    }

    const rank = { danger: 0, warn: 1, info: 2 };
    return list.sort((a, b) => rank[a.tone] - rank[b.tone]).slice(0, 12);
  }, [contracts, clientOf, t]);

  const unread = items.filter((n) => !read.has(n.id));
  const unreadCount = unread.length;

  const markAllRead = () => {
    const next = new Set(read);
    for (const n of items) next.add(n.id);
    setRead(next);
    saveRead(next);
  };

  const markOne = (id: string) => {
    const next = new Set(read);
    next.add(id);
    setRead(next);
    saveRead(next);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="relative"
          aria-label={t("notif.aria")}
          title={t("notif.aria")}
        >
          <Bell className="size-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -start-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(100vw-2rem,22rem)] p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <p className="text-sm font-bold">{t("notif.title")}</p>
            <p className="text-xs text-muted-foreground">
              {unreadCount > 0
                ? t("notif.unread").replace("{n}", String(unreadCount))
                : t("notif.allCaught")}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 gap-1 text-xs"
              onClick={markAllRead}
            >
              <CheckCheck className="size-3.5" />
              {t("notif.markAll")}
            </Button>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto">
          {items.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              {t("notif.empty")}
            </p>
          ) : (
            items.map((n) => {
              const Icon =
                n.tone === "danger"
                  ? AlertTriangle
                  : n.tone === "warn"
                    ? Clock3
                    : n.id.startsWith("renew-")
                      ? RefreshCw
                      : ClipboardCheck;
              const isUnread = !read.has(n.id);
              return (
                <Link
                  key={n.id}
                  {...(n.params
                    ? { to: "/app/contracts/$id" as const, params: n.params }
                    : { to: n.to as "/app/tracking" | "/app/review" })}
                  onClick={() => {
                    markOne(n.id);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex gap-3 border-b border-border/60 px-4 py-3 transition-colors hover:bg-secondary/60",
                    isUnread && "bg-secondary/35",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                      n.tone === "danger" && "bg-destructive/12 text-destructive",
                      n.tone === "warn" && "bg-warning/15 text-warning",
                      n.tone === "info" && "bg-chart-1/12 text-chart-1",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium">{n.title}</span>
                      {isUnread && (
                        <span className="size-1.5 shrink-0 rounded-full bg-destructive" />
                      )}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {n.detail}
                    </span>
                  </span>
                </Link>
              );
            })
          )}
        </div>

        <div className="border-t border-border p-2">
          <Button
            asChild
            variant="ghost"
            className="w-full justify-center text-xs"
            onClick={() => setOpen(false)}
          >
            <Link to="/app/tracking">{t("notif.viewTracking")}</Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
