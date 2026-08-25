import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, FilePlus2, FileText, Wallet } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { ClientAvatar } from "@/components/app/ClientAvatar";
import { ContractDialog } from "@/components/app/ContractDialog";
import { StatusBadge } from "@/components/app/StatusBadge";
import { Button } from "@/components/ui/button";
import { money, useCLM } from "@/lib/clm-store";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/app/clients/$id")({
  head: () => ({
    meta: [{ title: "Client dossier | Sijil" }],
  }),
  component: ClientDetailPage,
});

function ClientDetailPage() {
  const { id } = Route.useParams();
  const { clients, contracts } = useCLM();
  const { t, locale } = useI18n();
  const client = clients.find((c) => c.id === id);
  const list = contracts.filter((c) => c.clientId === id);
  const active = list.filter((c) => c.status === "active").length;
  const totalValue = list.reduce((s, c) => s + (c.value || 0), 0);

  if (!client) {
    return (
      <AppShell title={t("clients.missing")}>
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <p className="text-muted-foreground">{t("clients.missingText")}</p>
          <Button asChild className="mt-4">
            <Link to="/app/clients">{t("clients.back")}</Link>
          </Button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={client.name}
      actions={
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link to="/app/clients">
              <ArrowRight className={`size-4 ${locale === "en" ? "rotate-180" : ""}`} />{" "}
              {t("common.back")}
            </Link>
          </Button>
          <ContractDialog
            defaultClientId={client.id}
            lockClient
            trigger={
              <Button className="w-full sm:w-auto">
                <FilePlus2 className="size-4" /> {t("clients.addContract")}
              </Button>
            }
          />
        </div>
      }
    >
      <div className="animate-rise space-y-6">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex flex-wrap items-center gap-4">
            <ClientAvatar
              name={client.name}
              photo={client.photo}
              className="size-20 rounded-2xl"
              iconClassName="size-8"
            />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-2xl font-bold">{client.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {client.contactPerson || t("clients.noContact")}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">{t("clients.multiNote")}</p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border/70 bg-secondary/30 px-4 py-3">
              <div className="flex items-center gap-2 text-muted-foreground">
                <FileText className="size-4" />
                <span className="text-xs">{t("clients.statContracts")}</span>
              </div>
              <p className="mt-1 font-display text-2xl font-bold">{list.length}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-secondary/30 px-4 py-3">
              <div className="flex items-center gap-2 text-muted-foreground">
                <FileText className="size-4" />
                <span className="text-xs">{t("clients.statActive")}</span>
              </div>
              <p className="mt-1 font-display text-2xl font-bold">{active}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-secondary/30 px-4 py-3">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Wallet className="size-4" />
                <span className="text-xs">{t("clients.statValue")}</span>
              </div>
              <p className="mt-1 font-display text-xl font-bold">{money(totalValue)}</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Info label={t("clients.contactPerson")} value={client.contactPerson} />
            <Info label={t("clients.email")} value={client.email} />
            <Info label={t("clients.phone")} value={client.phone} />
            <Info label={t("clients.industry")} value={client.industry} />
            <Info label={t("clients.country")} value={client.country} />
            <Info label={t("clients.tax")} value={client.taxNumber} />
            <Info label={t("clients.address")} value={client.address} className="md:col-span-2" />
            <Info
              label={t("clients.notes")}
              value={client.notes || t("common.dash")}
              className="md:col-span-2 lg:col-span-3"
            />
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold">
                {t("clients.contractsOf")} ({list.length})
              </h2>
              <p className="text-xs text-muted-foreground">{t("clients.contractsOfHint")}</p>
            </div>
            <ContractDialog
              defaultClientId={client.id}
              lockClient
              trigger={
                <Button variant="secondary">
                  <FilePlus2 className="size-4" /> {t("clients.addAnother")}
                </Button>
              }
            />
          </div>
          <div className="mt-4 space-y-3">
            {list.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center">
                <p className="text-sm text-muted-foreground">{t("clients.noContracts")}</p>
                <div className="mt-4 flex justify-center">
                  <ContractDialog
                    defaultClientId={client.id}
                    lockClient
                    trigger={
                      <Button>
                        <FilePlus2 className="size-4" /> {t("clients.addContract")}
                      </Button>
                    }
                  />
                </div>
              </div>
            ) : (
              list.map((c) => (
                <Link
                  key={c.id}
                  to="/app/contracts/$id"
                  params={{ id: c.id }}
                  className="hover-lift flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-secondary/30 px-4 py-3"
                >
                  <div>
                    <p className="font-medium">{c.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.code} · {money(c.value, c.currency)} · {c.startDate} → {c.endDate}
                    </p>
                  </div>
                  <StatusBadge status={c.status} />
                </Link>
              ))
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function Info({ label, value, className }: { label: string; value: string; className?: string }) {
  const { t } = useI18n();
  return (
    <div className={className}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-medium">{value || t("common.dash")}</p>
    </div>
  );
}
