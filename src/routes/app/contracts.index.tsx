import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app/AppShell";
import { ContractDialog } from "@/components/app/ContractDialog";
import { StatusBadge } from "@/components/app/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { STATUS_KEYS, daysLeft, money, useCLM, type ContractStatus } from "@/lib/clm-store";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/app/contracts/")({
  head: () => ({
    meta: [{ title: "Contracts | Sijil" }],
  }),
  component: ContractsPage,
});

function ContractsPage() {
  const { contracts, clientOf } = useCLM();
  const { t, statusLabel, locale } = useI18n();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("all");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (contracts ?? []).filter((c) => {
      if (status !== "all" && c.status !== status) return false;
      if (!s) return true;
      const client = clientOf(c.clientId)?.name ?? "";
      return (
        (c.title ?? "").toLowerCase().includes(s) ||
        (c.code ?? "").toLowerCase().includes(s) ||
        (c.owner ?? "").toLowerCase().includes(s) ||
        client.toLowerCase().includes(s)
      );
    });
  }, [contracts, q, status, clientOf]);

  const openContract = (id: string) => navigate({ to: "/app/contracts/$id", params: { id } });

  const leftLabel = (status: ContractStatus, left: number) => {
    if (status === "terminated" || status === "expired") return t("common.dash");
    if (left < 0) return <span className="text-destructive">{t("contracts.expired")}</span>;
    if (left <= 30)
      return (
        <span className="font-medium text-warning">
          {left} {t("contracts.day")}
        </span>
      );
    return (
      <span className="text-muted-foreground">
        {left} {t("contracts.day")}
      </span>
    );
  };

  return (
    <AppShell
      title={t("contracts.title")}
      actions={
        <ContractDialog
          trigger={
            <Button className="w-full sm:w-auto">
              <Plus className="size-4" /> {t("dash.newContract")}
            </Button>
          }
        />
      }
    >
      <div className="animate-rise space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("contracts.search")}
              className="pe-10"
            />
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-full sm:w-52">
              <SelectValue placeholder={t("contracts.colStatus")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("contracts.allStatuses")}</SelectItem>
              {STATUS_KEYS.map((k) => (
                <SelectItem key={k} value={k}>
                  {statusLabel(k)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {filtered.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-card px-4 py-16 text-center text-sm text-muted-foreground">
            {t("contracts.empty")}
          </p>
        ) : (
          <>
            {/* Mobile cards */}
            <div className="space-y-3 md:hidden">
              {filtered.map((c) => {
                const left = daysLeft(c.endDate);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => openContract(c.id)}
                    className="w-full rounded-2xl border border-border bg-card p-4 text-start shadow-soft"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-base font-bold">{c.title}</p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {c.code} · {clientOf(c.clientId)?.name ?? t("common.dash")}
                        </p>
                      </div>
                      <StatusBadge status={c.status} />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-medium">{money(c.value, c.currency)}</span>
                      <span className="text-xs">{leftLabel(c.status, left)}</span>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {c.startDate} → {c.endDate}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Desktop table */}
            <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-soft md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-sm">
                  <thead className="bg-secondary/60 text-muted-foreground">
                    <tr className="text-start">
                      <th className="px-4 py-3 font-medium">{t("contracts.colContract")}</th>
                      <th className="px-4 py-3 font-medium">{t("contracts.colClient")}</th>
                      <th className="px-4 py-3 font-medium">{t("contracts.colValue")}</th>
                      <th className="px-4 py-3 font-medium">{t("contracts.colPeriod")}</th>
                      <th className="px-4 py-3 font-medium">{t("contracts.colStatus")}</th>
                      <th className="px-4 py-3 font-medium">{t("contracts.colLeft")}</th>
                      <th className="px-4 py-3 font-medium" />
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((c) => {
                      const left = daysLeft(c.endDate);
                      return (
                        <tr
                          key={c.id}
                          role="link"
                          tabIndex={0}
                          onClick={() => openContract(c.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              openContract(c.id);
                            }
                          }}
                          className="cursor-pointer border-t border-border/70 transition-colors hover:bg-secondary/40"
                        >
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-foreground">{c.title}</p>
                            <p className="text-xs text-muted-foreground">{c.code}</p>
                          </td>
                          <td className="px-4 py-3.5">
                            {clientOf(c.clientId)?.name ?? t("common.dash")}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            {money(c.value, c.currency)}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-xs text-muted-foreground">
                            {c.startDate} → {c.endDate}
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusBadge status={c.status} />
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            {leftLabel(c.status, left)}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                              {t("contracts.open")}
                              <ChevronLeft
                                className={`size-3.5 ${locale === "en" ? "rotate-180" : ""}`}
                              />
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
