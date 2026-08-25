import { Link, createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Mail,
  Phone,
  RefreshCw,
  Sparkles,
  Timer,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { AppShell } from "@/components/app/AppShell";
import { ClientAvatar } from "@/components/app/ClientAvatar";
import { StatusBadge } from "@/components/app/StatusBadge";
import { daysLeft, money, useCLM, type Contract } from "@/lib/clm-store";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/tracking")({
  head: () => ({
    meta: [{ title: "Contract tracking | Sijil" }],
  }),
  component: TrackingPage,
});

type Filter = "urgent" | "soon" | "renew" | "obligations" | "new";

function urgency(left: number): "critical" | "warn" | "ok" {
  if (left < 0 || left <= 7) return "critical";
  if (left <= 30) return "warn";
  return "ok";
}

function TrackingPage() {
  const { contracts, clientOf } = useCLM();
  const { t } = useI18n();
  const [filter, setFilter] = useState<Filter>("urgent");

  const data = useMemo(() => {
    const activeLike = contracts.filter((c) => c.status === "active" || c.status === "expired");
    const byLeft = [...activeLike].sort((a, b) => daysLeft(a.endDate) - daysLeft(b.endDate));

    const critical = byLeft.filter((c) => {
      const left = daysLeft(c.endDate);
      return c.status === "expired" || left < 0 || left <= 7;
    });
    const soon = byLeft.filter((c) => {
      const left = daysLeft(c.endDate);
      return c.status === "active" && left > 7 && left <= 45;
    });
    const renew = contracts.filter(
      (c) =>
        c.autoRenew &&
        c.status === "active" &&
        daysLeft(c.endDate) <= 30 &&
        daysLeft(c.endDate) >= 0,
    );
    const overdueObligations = contracts.flatMap((c) =>
      c.obligations
        .filter((o) => !o.done && daysLeft(o.dueDate) < 0)
        .map((o) => ({ contract: c, obligation: o, late: Math.abs(daysLeft(o.dueDate)) })),
    );
    const newest = [...contracts]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 10);

    return { critical, soon, renew, overdueObligations, newest, byLeft };
  }, [contracts]);

  const tabs: { key: Filter; label: string; count: number; tone?: "danger" | "warn" | "info" }[] = [
    { key: "urgent", label: t("tracking.tabUrgent"), count: data.critical.length, tone: "danger" },
    { key: "soon", label: t("tracking.tabSoon"), count: data.soon.length, tone: "warn" },
    { key: "renew", label: t("tracking.tabRenew"), count: data.renew.length, tone: "info" },
    {
      key: "obligations",
      label: t("tracking.tabObligations"),
      count: data.overdueObligations.length,
      tone: "danger",
    },
    { key: "new", label: t("tracking.tabNew"), count: data.newest.length },
  ];

  return (
    <AppShell title={t("tracking.title")}>
      <div className="animate-rise space-y-6">
        <section className="bg-hero overflow-hidden rounded-3xl p-4 text-primary-foreground shadow-lift sm:p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-accent uppercase">
                {t("tracking.kicker")}
              </p>
              <h2 className="mt-2 font-display text-xl font-black sm:text-2xl md:text-3xl">
                {t("tracking.heroTitle")}
              </h2>
              <p className="mt-3 text-sm leading-7 text-primary-foreground/75">
                {t("tracking.heroLead")}
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
              <p className="text-xs text-primary-foreground/65">{t("tracking.watchCount")}</p>
              <p className="mt-1 font-display text-3xl font-bold">
                {data.critical.length + data.soon.length}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
            <HeroStat
              icon={AlertTriangle}
              label={t("tracking.statCritical")}
              value={data.critical.length}
              hot
            />
            <HeroStat icon={Timer} label={t("tracking.statSoon")} value={data.soon.length} />
            <HeroStat icon={RefreshCw} label={t("tracking.statRenew")} value={data.renew.length} />
            <HeroStat
              icon={Clock3}
              label={t("tracking.statObligations")}
              value={data.overdueObligations.length}
              hot={data.overdueObligations.length > 0}
            />
          </div>
        </section>

        <div className="-mx-3 overflow-x-auto px-3 pb-1 sm:mx-0 sm:overflow-visible sm:px-0">
          <div className="flex w-max min-w-full gap-2 sm:flex-wrap sm:w-auto">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors sm:px-4",
                  filter === tab.key
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-secondary",
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-bold",
                    filter === tab.key
                      ? "bg-white/20 text-primary-foreground"
                      : tab.tone === "danger"
                        ? "bg-destructive/15 text-destructive"
                        : tab.tone === "warn"
                          ? "bg-warning/15 text-warning"
                          : tab.tone === "info"
                            ? "bg-accent/20 text-accent-foreground"
                            : "bg-secondary text-foreground",
                  )}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {filter === "urgent" && (
          <TrackSection
            title={t("tracking.urgentTitle")}
            subtitle={t("tracking.urgentSub")}
            empty={t("tracking.urgentEmpty")}
            emptyIcon={CheckCircle2}
          >
            {data.critical.map((c) => (
              <ContractTrackCard key={c.id} contract={c} />
            ))}
          </TrackSection>
        )}

        {filter === "soon" && (
          <TrackSection
            title={t("tracking.soonTitle")}
            subtitle={t("tracking.soonSub")}
            empty={t("tracking.noAlerts")}
          >
            {data.soon.map((c) => (
              <ContractTrackCard key={c.id} contract={c} />
            ))}
          </TrackSection>
        )}

        {filter === "renew" && (
          <TrackSection
            title={t("tracking.autoRenew")}
            subtitle={t("tracking.renewSub")}
            empty={t("tracking.renewEmpty")}
          >
            {data.renew.map((c) => (
              <ContractTrackCard key={c.id} contract={c} renew />
            ))}
          </TrackSection>
        )}

        {filter === "obligations" && (
          <TrackSection
            title={t("tracking.overdueTitle")}
            subtitle={t("tracking.obligationsSub")}
            empty={t("tracking.obligationsEmpty")}
          >
            {data.overdueObligations.map(({ contract, obligation, late }) => {
              const client = clientOf(contract.clientId);
              return (
                <Link
                  key={obligation.id}
                  to="/app/contracts/$id"
                  params={{ id: contract.id }}
                  className="hover-lift block rounded-2xl border border-destructive/25 bg-destructive/5 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-base font-bold">{obligation.title}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {contract.title} · {client?.name ?? t("common.dash")}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {t("tracking.due")} {obligation.dueDate}
                      </p>
                    </div>
                    <span className="rounded-full bg-destructive px-3 py-1 text-xs font-bold text-destructive-foreground">
                      {t("tracking.late")} {late} {t("tracking.day")}
                    </span>
                  </div>
                </Link>
              );
            })}
          </TrackSection>
        )}

        {filter === "new" && (
          <TrackSection
            title={t("tracking.newestTitle")}
            subtitle={t("tracking.newSub")}
            empty={t("tracking.noAlerts")}
          >
            {data.newest.map((c) => (
              <ContractTrackCard key={c.id} contract={c} showCreated />
            ))}
          </TrackSection>
        )}

        <section className="rounded-3xl border border-border bg-card p-5 shadow-soft md:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="rounded-xl bg-secondary p-2.5 text-primary">
              <CalendarClock className="size-5" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold">{t("tracking.timelineTitle")}</h3>
              <p className="text-xs text-muted-foreground">{t("tracking.timelineSub")}</p>
            </div>
          </div>
          <div className="space-y-3">
            {data.byLeft.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                {t("tracking.noAlerts")}
              </p>
            ) : (
              data.byLeft.slice(0, 12).map((c) => {
                const left = daysLeft(c.endDate);
                const level = urgency(left);
                const term = Math.max(
                  1,
                  Math.ceil(
                    (new Date(c.endDate).getTime() - new Date(c.startDate).getTime()) / 86400000,
                  ),
                );
                const elapsed = Math.min(
                  100,
                  Math.max(0, ((term - Math.max(left, 0)) / term) * 100),
                );
                return (
                  <Link
                    key={c.id}
                    to="/app/contracts/$id"
                    params={{ id: c.id }}
                    className="block rounded-2xl border border-border/80 bg-secondary/20 px-4 py-3 transition-colors hover:bg-secondary/40"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{c.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {clientOf(c.clientId)?.name} · {c.endDate}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-bold",
                          level === "critical" && "bg-destructive/15 text-destructive",
                          level === "warn" && "bg-warning/15 text-warning",
                          level === "ok" && "bg-success/15 text-success",
                        )}
                      >
                        {left < 0
                          ? `${t("tracking.late")} ${Math.abs(left)} ${t("tracking.day")}`
                          : `${left} ${t("tracking.left")}`}
                      </span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          level === "critical" && "bg-destructive",
                          level === "warn" && "bg-warning",
                          level === "ok" && "bg-success",
                        )}
                        style={{ width: `${elapsed}%` }}
                      />
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function ContractTrackCard({
  contract,
  renew,
  showCreated,
}: {
  contract: Contract;
  renew?: boolean;
  showCreated?: boolean;
}) {
  const { clientOf } = useCLM();
  const { t } = useI18n();
  const client = clientOf(contract.clientId);
  const left = daysLeft(contract.endDate);
  const level = urgency(left);

  return (
    <Link
      to="/app/contracts/$id"
      params={{ id: contract.id }}
      className={cn(
        "hover-lift block rounded-2xl border bg-card p-4 shadow-soft",
        level === "critical" && "border-destructive/30",
        level === "warn" && "border-warning/35",
        level === "ok" && "border-border",
      )}
    >
      <div className="flex items-start gap-3">
        <ClientAvatar
          name={client?.name ?? contract.title}
          photo={client?.photo || ""}
          className="size-11 shrink-0 rounded-2xl sm:size-12"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold leading-snug">{contract.title}</h3>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <StatusBadge status={contract.status} />
                {renew && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent/20 px-2.5 py-0.5 text-[11px] font-semibold text-accent-foreground">
                    <RefreshCw className="size-3" /> {t("contracts.autoRenew")}
                  </span>
                )}
              </div>
            </div>
            <div className="shrink-0 text-end">
              <p
                className={cn(
                  "rounded-xl px-2.5 py-1.5 text-sm font-black sm:rounded-2xl sm:px-3 sm:py-2",
                  level === "critical" && "bg-destructive text-destructive-foreground",
                  level === "warn" && "bg-warning/20 text-warning",
                  level === "ok" && "bg-success/15 text-success",
                )}
              >
                {left < 0
                  ? `${t("tracking.late")} ${Math.abs(left)}`
                  : left === 0
                    ? t("tracking.today")
                    : `${left}`}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {left < 0 ? t("tracking.day") : left === 0 ? "" : t("tracking.left")}
              </p>
            </div>
          </div>
          <p className="mt-2 truncate text-sm text-muted-foreground">
            {client?.name ?? t("common.dash")} · {contract.code} ·{" "}
            {money(contract.value, contract.currency)}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="size-3.5" /> {contract.startDate} → {contract.endDate}
            </span>
            {showCreated && (
              <span className="inline-flex items-center gap-1">
                <Sparkles className="size-3.5" /> {t("tracking.createdAt")} {contract.createdAt}
              </span>
            )}
            {client?.email && (
              <span className="inline-flex max-w-full items-center gap-1 truncate">
                <Mail className="size-3.5 shrink-0" /> {client.email}
              </span>
            )}
            {client?.phone && (
              <span className="inline-flex items-center gap-1">
                <Phone className="size-3.5" /> {client.phone}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

function TrackSection({
  title,
  subtitle,
  empty,
  emptyIcon: EmptyIcon,
  children,
}: {
  title: string;
  subtitle: string;
  empty: string;
  emptyIcon?: typeof CheckCircle2;
  children: ReactNode;
}) {
  const count = Array.isArray(children) ? children.length : children ? 1 : 0;

  return (
    <section className="rounded-3xl border border-border bg-card p-5 shadow-soft md:p-6">
      <div className="mb-4">
        <h2 className="font-display text-lg font-bold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      {count === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-secondary/20 px-4 py-12 text-center">
          {EmptyIcon ? <EmptyIcon className="size-8 text-success" /> : null}
          <p className="text-sm text-muted-foreground">{empty}</p>
        </div>
      ) : (
        <div className="space-y-3">{children}</div>
      )}
    </section>
  );
}

function HeroStat({
  icon: Icon,
  label,
  value,
  hot,
}: {
  icon: typeof AlertTriangle;
  label: string;
  value: number;
  hot?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/15 bg-white/10 px-4 py-3",
        hot && value > 0 && "ring-1 ring-accent",
      )}
    >
      <div className="flex items-center gap-2 text-primary-foreground/70">
        <Icon className="size-4" />
        <span className="text-xs">{label}</span>
      </div>
      <p className="mt-1 font-display text-2xl font-bold">{value}</p>
    </div>
  );
}
