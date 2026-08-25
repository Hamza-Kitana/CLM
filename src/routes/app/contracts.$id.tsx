import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  Ban,
  Building2,
  CalendarRange,
  CheckCircle2,
  Circle,
  FileSignature,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  UserRound,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { ClientAvatar } from "@/components/app/ClientAvatar";
import { StatusBadge } from "@/components/app/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NEXT_STATUS, STAGES, daysLeft, money, useCLM } from "@/lib/clm-store";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/contracts/$id")({
  head: () => ({
    meta: [{ title: "Contract dossier | Sijil" }],
  }),
  component: ContractDetailPage,
});

function ContractDetailPage() {
  const { id } = Route.useParams();
  const { contracts, clientOf, advance, renew, addObligation, toggleObligation, addVersion } =
    useCLM();
  const { t, stageLabel, typeLabel, deptLabel, actionLabel, locale } = useI18n();
  const contract = contracts.find((c) => c.id === id);
  const [note, setNote] = useState("");
  const [oblTitle, setOblTitle] = useState("");
  const [oblDate, setOblDate] = useState(new Date().toISOString().slice(0, 10));
  const [versionNote, setVersionNote] = useState("");

  if (!contract) {
    return (
      <AppShell title={t("contracts.missing")}>
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <p className="text-muted-foreground">{t("contracts.missingText")}</p>
          <Button asChild className="mt-4">
            <Link to="/app/contracts">{t("contracts.backList")}</Link>
          </Button>
        </div>
      </AppShell>
    );
  }

  const client = clientOf(contract.clientId);
  const next = NEXT_STATUS[contract.status];
  const left = daysLeft(contract.endDate);
  const stageIndex = STAGES.findIndex(
    (s) => s.key === (contract.status === "terminated" ? "expired" : contract.status),
  );
  const termDays = Math.max(
    1,
    Math.ceil(
      (new Date(contract.endDate).getTime() - new Date(contract.startDate).getTime()) / 86400000,
    ),
  );
  const progressPct = Math.round(((Math.max(stageIndex, 0) + 1) / STAGES.length) * 100);

  return (
    <AppShell
      title={t("contracts.dossier")}
      actions={
        <Button asChild variant="outline" className="w-full sm:w-auto">
          <Link to="/app/contracts">
            <ArrowRight className={`size-4 ${locale === "en" ? "rotate-180" : ""}`} />{" "}
            {t("common.back")}
          </Link>
        </Button>
      }
    >
      <div className="animate-rise space-y-6">
        {/* Hero */}
        <section className="bg-hero overflow-hidden rounded-3xl p-4 text-primary-foreground shadow-lift sm:p-6 md:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs">
                  {contract.code}
                </span>
                <StatusBadge
                  status={contract.status}
                  className="bg-white/15 text-primary-foreground"
                />
                {contract.autoRenew && (
                  <span className="rounded-full bg-accent/90 px-3 py-1 text-xs font-medium text-accent-foreground">
                    {t("contracts.autoRenew")}
                  </span>
                )}
              </div>
              <h2 className="mt-3 font-display text-xl font-black sm:mt-4 sm:text-2xl md:text-4xl">
                {contract.title}
              </h2>
              <p className="mt-2 text-sm text-primary-foreground/70">
                {client?.name ?? t("common.dash")} · {typeLabel(contract.type)} ·{" "}
                {deptLabel(contract.department)}
              </p>
            </div>
            <div className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur sm:w-auto sm:px-5 sm:py-4 sm:text-end">
              <p className="text-xs text-primary-foreground/65">{t("contracts.colValue")}</p>
              <p className="mt-1 font-display text-2xl font-bold md:text-3xl">
                {money(contract.value, contract.currency)}
              </p>
            </div>
          </div>

          <div className="mt-8">
            <div className="mb-2 flex items-center justify-between text-xs text-primary-foreground/70">
              <span>{t("contracts.progress")}</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gold transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {STAGES.map((stage, i) => {
                const done = stageIndex >= i && contract.status !== "terminated";
                const current =
                  stage.key === contract.status ||
                  (contract.status === "terminated" && stage.key === "expired");
                return (
                  <span
                    key={stage.key}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11px] font-medium",
                      current
                        ? "bg-accent text-accent-foreground"
                        : done
                          ? "bg-white/20 text-primary-foreground"
                          : "bg-white/5 text-primary-foreground/45",
                    )}
                  >
                    {stageLabel(stage.key)}
                  </span>
                );
              })}
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          {/* Document */}
          <section className="rounded-3xl border border-border bg-card shadow-soft">
            <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex items-center gap-3">
                <span className="bg-gold flex size-10 items-center justify-center rounded-xl text-accent-foreground">
                  <FileSignature className="size-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold">{t("contracts.document")}</h3>
                  <p className="text-xs text-muted-foreground">{t("contracts.summary")}</p>
                </div>
              </div>
            </div>

            <div className="space-y-6 p-4 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-border/80 bg-secondary/30 p-4">
                  <p className="text-xs font-medium text-muted-foreground">
                    {t("contracts.partyA")}
                  </p>
                  <p className="mt-2 font-display text-base font-bold">
                    {t("contracts.companyName")}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t("contracts.owner")}: {contract.owner || t("common.dash")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("contracts.department")}: {deptLabel(contract.department)}
                  </p>
                </div>
                <div className="rounded-2xl border border-border/80 bg-secondary/30 p-4">
                  <p className="text-xs font-medium text-muted-foreground">
                    {t("contracts.partyB")}
                  </p>
                  <p className="mt-2 font-display text-base font-bold">
                    {client?.name ?? t("common.dash")}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {client?.contactPerson || t("common.dash")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {client?.country || t("common.dash")}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Meta
                  icon={Wallet}
                  label={t("contracts.colValue")}
                  value={money(contract.value, contract.currency)}
                />
                <Meta
                  icon={CalendarRange}
                  label={t("contracts.start")}
                  value={contract.startDate}
                />
                <Meta icon={CalendarRange} label={t("contracts.end")} value={contract.endDate} />
                <Meta
                  icon={CalendarRange}
                  label={t("contracts.termDays")}
                  value={`${termDays} ${t("contracts.daysUnit")}`}
                />
                <Meta
                  icon={CalendarRange}
                  label={t("contracts.left")}
                  value={
                    contract.status === "terminated" || contract.status === "expired"
                      ? t("common.dash")
                      : left < 0
                        ? t("contracts.expired")
                        : `${left} ${t("contracts.day")}`
                  }
                />
                <Meta
                  icon={Building2}
                  label={t("contracts.type")}
                  value={typeLabel(contract.type)}
                />
                <Meta
                  icon={UserRound}
                  label={t("contracts.payment")}
                  value={contract.paymentTerms || t("common.dash")}
                />
                <Meta icon={FileSignature} label={t("contracts.codeLabel")} value={contract.code} />
                <Meta
                  icon={CalendarRange}
                  label={t("contracts.createdAt")}
                  value={contract.createdAt}
                />
              </div>

              <div className="rounded-2xl border border-dashed border-border bg-background p-5">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {t("contracts.scope")}
                </p>
                <p className="mt-3 text-sm leading-8 text-foreground/90 whitespace-pre-wrap">
                  {contract.scope || t("common.dash")}
                </p>
              </div>
            </div>
          </section>

          {/* Side panels */}
          <div className="space-y-6">
            <section className="rounded-3xl border border-border bg-card p-5 shadow-soft">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold">{t("contracts.clientProfile")}</h3>
                {client && (
                  <Button asChild size="sm" variant="outline">
                    <Link to="/app/clients/$id" params={{ id: client.id }}>
                      {t("contracts.viewClient")}
                    </Link>
                  </Button>
                )}
              </div>
              {client ? (
                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <ClientAvatar
                      name={client.name}
                      photo={client.photo}
                      className="size-14 rounded-2xl"
                      iconClassName="size-6"
                    />
                    <div>
                      <p className="font-display text-xl font-bold">{client.name}</p>
                      <p className="text-sm text-muted-foreground">{client.contactPerson}</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <p className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="size-4" /> {client.email || t("contracts.noEmail")}
                    </p>
                    <p className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="size-4" /> {client.phone || t("contracts.noPhone")}
                    </p>
                    <p className="text-muted-foreground">
                      {client.industry || t("common.dash")} · {client.country || t("common.dash")}
                    </p>
                    <p className="text-xs text-muted-foreground">{client.address}</p>
                    <p className="text-xs text-muted-foreground">{client.taxNumber}</p>
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">{t("common.dash")}</p>
              )}
            </section>

            <section className="rounded-3xl border border-border bg-card p-5 shadow-soft">
              <h3 className="font-display text-lg font-bold">{t("contracts.actions")}</h3>
              <Textarea
                className="mt-4"
                rows={2}
                placeholder={t("contracts.notePh")}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <div className="mt-3 flex flex-col gap-2">
                {next && (
                  <Button
                    onClick={() => {
                      advance(contract.id, next, actionLabel(contract.status), note || undefined);
                      setNote("");
                      toast.success(t("contracts.advanced"));
                    }}
                  >
                    {t("contracts.next")}
                  </Button>
                )}
                {(contract.status === "active" || contract.status === "expired") && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      renew(contract.id, 12);
                      toast.success(t("contracts.renewed"));
                    }}
                  >
                    <RefreshCw className="size-4" /> {t("contracts.renew12")}
                  </Button>
                )}
                {contract.status !== "terminated" && contract.status !== "expired" && (
                  <Button
                    variant="destructive"
                    onClick={() => {
                      advance(contract.id, "terminated", t("action.terminate"), note || undefined);
                      setNote("");
                      toast.message(t("contracts.terminated"));
                    }}
                  >
                    <Ban className="size-4" /> {t("contracts.terminate")}
                  </Button>
                )}
                {contract.status === "active" && left < 0 && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      advance(contract.id, "expired", t("action.expire"), note || undefined);
                      setNote("");
                      toast.message(t("contracts.expiredToast"));
                    }}
                  >
                    {t("contracts.markExpired")}
                  </Button>
                )}
              </div>
            </section>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-border bg-card p-5 shadow-soft">
            <h3 className="font-display text-lg font-bold">{t("contracts.obligations")}</h3>
            <div className="mt-4 space-y-2">
              {contract.obligations.length === 0 && (
                <p className="text-sm text-muted-foreground">{t("contracts.noObligations")}</p>
              )}
              {contract.obligations.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => toggleObligation(contract.id, o.id)}
                  className="flex w-full items-center gap-3 rounded-xl border border-border/70 bg-secondary/30 px-3 py-2.5 text-start"
                >
                  {o.done ? (
                    <CheckCircle2 className="size-4 text-success" />
                  ) : (
                    <Circle className="size-4 text-muted-foreground" />
                  )}
                  <span
                    className={`flex-1 text-sm ${o.done ? "text-muted-foreground line-through" : ""}`}
                  >
                    {o.title}
                  </span>
                  <span className="text-xs text-muted-foreground">{o.dueDate}</span>
                </button>
              ))}
            </div>
            <form
              className="mt-4 flex flex-col gap-2 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (!oblTitle.trim()) return;
                addObligation(contract.id, oblTitle.trim(), oblDate);
                setOblTitle("");
                toast.success(t("contracts.oblAdded"));
              }}
            >
              <Input
                value={oblTitle}
                onChange={(e) => setOblTitle(e.target.value)}
                placeholder={t("contracts.newObligation")}
              />
              <Input
                type="date"
                value={oblDate}
                onChange={(e) => setOblDate(e.target.value)}
                className="sm:w-40"
              />
              <Button type="submit" variant="secondary">
                <Plus className="size-4" />
              </Button>
            </form>
          </section>

          <section className="rounded-3xl border border-border bg-card p-5 shadow-soft">
            <h3 className="font-display text-lg font-bold">{t("contracts.versions")}</h3>
            <div className="mt-4 space-y-2">
              {contract.versions.map((v) => (
                <div
                  key={v.id}
                  className="rounded-xl border border-border/70 bg-secondary/30 px-3 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{v.label}</span>
                    <span className="text-xs text-muted-foreground">{v.at}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {v.author}: {v.change}
                  </p>
                </div>
              ))}
            </div>
            <form
              className="mt-4 flex flex-col gap-2 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (!versionNote.trim()) return;
                addVersion(contract.id, versionNote.trim());
                setVersionNote("");
                toast.success(t("contracts.versionAdded"));
              }}
            >
              <Input
                value={versionNote}
                onChange={(e) => setVersionNote(e.target.value)}
                placeholder={t("contracts.versionPh")}
              />
              <Button type="submit" variant="secondary" className="w-full sm:w-auto">
                {t("contracts.versionBtn")}
              </Button>
            </form>
          </section>
        </div>

        <section className="rounded-3xl border border-border bg-card p-5 shadow-soft">
          <h3 className="font-display text-lg font-bold">{t("contracts.history")}</h3>
          <div className="mt-4 space-y-3">
            {[...contract.history].reverse().map((h, i) => (
              <div key={`${h.at}-${i}`} className="flex gap-3 border-s-2 border-primary/30 ps-4">
                <div>
                  <p className="text-sm font-medium">{h.action}</p>
                  <p className="text-xs text-muted-foreground">
                    {h.actor} · {h.at}
                    {h.note ? ` · ${h.note}` : ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function Meta({ icon: Icon, label, value }: { icon: typeof Wallet; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border/70 bg-secondary/25 px-3 py-3">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="size-3.5" />
        <p className="text-[11px]">{label}</p>
      </div>
      <p className="mt-1.5 text-sm font-semibold">{value}</p>
    </div>
  );
}
