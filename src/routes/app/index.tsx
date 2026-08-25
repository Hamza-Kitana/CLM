import { Link, createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, FileText, Users, Wallet } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/app/AppShell";
import { ContractDialog } from "@/components/app/ContractDialog";
import { StatusBadge } from "@/components/app/StatusBadge";
import { Button } from "@/components/ui/button";
import { STATUS_KEYS, daysLeft, money, useCLM } from "@/lib/clm-store";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [{ title: "النظرة العامة | نظام سِجل" }],
  }),
  component: DashboardPage,
});

const PIE_COLORS = [
  "#3b4f8a",
  "#d4a017",
  "#2f9e7a",
  "#c4503a",
  "#4a7fb5",
  "#8b6bb8",
  "#6b7280",
  "#b45309",
];

function DashboardPage() {
  const { contracts, clients, clientOf } = useCLM();
  const { t, statusLabel } = useI18n();

  const active = contracts.filter((c) => c.status === "active").length;
  const expiring = contracts.filter(
    (c) => c.status === "active" && daysLeft(c.endDate) <= 30 && daysLeft(c.endDate) >= 0,
  );
  const pipeline = contracts.filter(
    (c) => !["active", "expired", "terminated"].includes(c.status),
  ).length;
  const totalValue = contracts
    .filter((c) => c.status === "active")
    .reduce((s, c) => s + c.value, 0);

  const byStatus = STATUS_KEYS.map((status) => ({
    name: statusLabel(status),
    value: contracts.filter((c) => c.status === status).length,
    status,
  })).filter((d) => d.value > 0);

  const byMonth = (() => {
    const map = new Map<string, number>();
    for (const c of contracts) {
      const key = c.createdAt.slice(0, 7);
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, count]) => ({ month, count }));
  })();

  const recent = [...contracts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  return (
    <AppShell
      title={t("dash.title")}
      actions={
        <ContractDialog
          trigger={
            <Button className="w-full sm:w-auto">
              <FileText className="size-4" /> {t("dash.newContract")}
            </Button>
          }
        />
      }
    >
      <div className="animate-rise space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={FileText}
            label={t("dash.totalContracts")}
            value={String(contracts.length)}
            hint={`${pipeline} ${t("dash.inPipeline")}`}
          />
          <StatCard
            icon={Wallet}
            label={t("dash.activeValue")}
            value={money(totalValue)}
            hint={`${active} ${t("dash.activeCount")}`}
          />
          <StatCard
            icon={Users}
            label={t("dash.clients")}
            value={String(clients.length)}
            hint={t("dash.clientsHint")}
          />
          <StatCard
            icon={AlertTriangle}
            label={t("dash.expiring")}
            value={String(expiring.length)}
            hint={t("dash.within30")}
            warn={expiring.length > 0}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <h2 className="font-display text-lg font-bold">{t("dash.pieTitle")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("dash.pieSub")}</p>
            <div className="mt-4 h-56 sm:h-72">
              {byStatus.length === 0 ? (
                <EmptyChart />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={byStatus}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={78}
                      paddingAngle={3}
                    >
                      {byStatus.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v: number) => [
                        `${v} ${t("dash.contractsCount")}`,
                        t("chart.count"),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {byStatus.map((d, i) => (
                <span
                  key={d.status}
                  className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
                >
                  <span
                    className="size-2 rounded-full"
                    style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                  />
                  {d.name} ({d.value})
                </span>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <h2 className="font-display text-lg font-bold">{t("dash.barTitle")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("dash.barSub")}</p>
            <div className="mt-4 h-56 sm:h-72">
              {byMonth.length === 0 ? (
                <EmptyChart />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byMonth} margin={{ left: -18, right: 8 }}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="var(--color-border)"
                    />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={28} />
                    <Tooltip formatter={(v: number) => [`${v}`, t("chart.contracts")]} />
                    <Bar dataKey="count" fill="var(--color-chart-1)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </section>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">{t("dash.recent")}</h2>
              <Button asChild variant="ghost" size="sm">
                <Link to="/app/contracts">{t("dash.viewAll")}</Link>
              </Button>
            </div>
            <div className="space-y-3">
              {recent.map((c) => (
                <Link
                  key={c.id}
                  to="/app/contracts/$id"
                  params={{ id: c.id }}
                  className="hover-lift flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-secondary/30 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{c.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {clientOf(c.clientId)?.name ?? t("common.dash")} · {c.code}
                    </p>
                  </div>
                  <StatusBadge status={c.status} />
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">{t("dash.expiringList")}</h2>
              <Button asChild variant="ghost" size="sm">
                <Link to="/app/tracking">{t("dash.tracking")}</Link>
              </Button>
            </div>
            {expiring.length === 0 ? (
              <p className="rounded-xl bg-secondary/50 px-4 py-8 text-center text-sm text-muted-foreground">
                {t("dash.noExpiring")}
              </p>
            ) : (
              <div className="space-y-3">
                {expiring.map((c) => (
                  <Link
                    key={c.id}
                    to="/app/contracts/$id"
                    params={{ id: c.id }}
                    className="flex items-center justify-between gap-3 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{c.title}</p>
                      <p className="text-xs text-muted-foreground">{clientOf(c.clientId)?.name}</p>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-warning">
                      {daysLeft(c.endDate)} {t("dash.days")}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  warn,
}: {
  icon: typeof FileText;
  label: string;
  value: string;
  hint: string;
  warn?: boolean;
}) {
  return (
    <div className={cnCard(warn)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 font-display text-xl font-bold tracking-tight break-words sm:text-2xl">
            {value}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </div>
        <span className="rounded-xl bg-secondary p-2.5 text-primary">
          <Icon className="size-5" />
        </span>
      </div>
    </div>
  );
}

function cnCard(warn?: boolean) {
  return `rounded-2xl border bg-card p-5 shadow-soft ${warn ? "border-warning/40" : "border-border"}`;
}

function EmptyChart() {
  const { t } = useI18n();
  return (
    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
      {t("dash.noChart")}
    </div>
  );
}
