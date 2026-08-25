import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, LayoutGrid, Mail, Phone, Plus, Search, Table2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/app/AppShell";
import { ClientAvatar } from "@/components/app/ClientAvatar";
import { ClientDialog } from "@/components/app/ClientDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCLM } from "@/lib/clm-store";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/clients/")({
  head: () => ({
    meta: [{ title: "Clients | Sijil" }],
  }),
  component: ClientsPage,
});

type ViewMode = "cards" | "table";
const VIEW_KEY = "clm-clients-view";

function ClientsPage() {
  const { clients, contracts } = useCLM();
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [view, setView] = useState<ViewMode>("cards");

  useEffect(() => {
    const saved = window.localStorage.getItem(VIEW_KEY);
    if (saved === "cards" || saved === "table") setView(saved);
  }, []);

  const changeView = (mode: ViewMode) => {
    setView(mode);
    window.localStorage.setItem(VIEW_KEY, mode);
  };

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return clients ?? [];
    return (clients ?? []).filter(
      (c) =>
        (c.name ?? "").toLowerCase().includes(s) ||
        (c.contactPerson ?? "").toLowerCase().includes(s) ||
        (c.email ?? "").toLowerCase().includes(s) ||
        (c.country ?? "").toLowerCase().includes(s),
    );
  }, [clients, q]);

  const countOf = (id: string) => (contracts ?? []).filter((x) => x.clientId === id).length;

  return (
    <AppShell
      title={t("clients.title")}
      actions={
        <ClientDialog
          trigger={
            <Button className="w-full sm:w-auto">
              <Plus className="size-4" /> {t("clients.add")}
            </Button>
          }
        />
      }
    >
      <div className="animate-rise space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("clients.search")}
              className="pe-10"
            />
          </div>

          <div className="inline-flex self-start rounded-xl border border-border bg-card p-1 shadow-soft">
            <button
              type="button"
              onClick={() => changeView("cards")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                view === "cards"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary",
              )}
            >
              <LayoutGrid className="size-4" />
              <span className="hidden sm:inline">{t("clients.viewCards")}</span>
            </button>
            <button
              type="button"
              onClick={() => changeView("table")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                view === "table"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary",
              )}
            >
              <Table2 className="size-4" />
              <span className="hidden sm:inline">{t("clients.viewTable")}</span>
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-card px-4 py-16 text-center text-sm text-muted-foreground">
            {t("clients.empty")}
          </p>
        ) : view === "cards" ? (
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
            {filtered.map((c) => (
              <Link
                key={c.id}
                to="/app/clients/$id"
                params={{ id: c.id }}
                className="hover-lift rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <ClientAvatar name={c.name} photo={c.photo} className="size-12" />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-display text-lg font-bold">{c.name}</h2>
                    <p className="text-sm text-muted-foreground">
                      {c.contactPerson || t("clients.noContact")}
                    </p>
                  </div>
                </div>
                <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2 truncate">
                    <Mail className="size-3.5 shrink-0" /> {c.email || t("common.dash")}
                  </p>
                  <p className="flex items-center gap-2 truncate">
                    <Phone className="size-3.5 shrink-0" /> {c.phone || t("common.dash")}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 text-xs">
                  <span className="text-muted-foreground">
                    {c.industry || t("common.dash")} · {c.country || t("common.dash")}
                  </span>
                  <span className="rounded-full bg-secondary px-2.5 py-1 font-medium text-foreground">
                    {countOf(c.id)} {t("clients.contracts")}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <>
            <div className="space-y-3 md:hidden">
              {filtered.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => navigate({ to: "/app/clients/$id", params: { id: c.id } })}
                  className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-4 text-start shadow-soft"
                >
                  <ClientAvatar name={c.name} photo={c.photo} className="size-11 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{c.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {c.email || t("common.dash")} · {countOf(c.id)} {t("clients.contracts")}
                    </p>
                  </div>
                  <ChevronLeft
                    className={`size-4 shrink-0 text-muted-foreground ${locale === "en" ? "rotate-180" : ""}`}
                  />
                </button>
              ))}
            </div>
            <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-soft md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-sm">
                  <thead className="bg-secondary/60 text-muted-foreground">
                    <tr className="text-start">
                      <th className="px-4 py-3 font-medium">{t("clients.colName")}</th>
                      <th className="px-4 py-3 font-medium">{t("clients.colContact")}</th>
                      <th className="px-4 py-3 font-medium">{t("clients.colEmail")}</th>
                      <th className="px-4 py-3 font-medium">{t("clients.colPhone")}</th>
                      <th className="px-4 py-3 font-medium">{t("clients.colCountry")}</th>
                      <th className="px-4 py-3 font-medium">{t("clients.colContracts")}</th>
                      <th className="px-4 py-3 font-medium" />
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((c) => (
                      <tr
                        key={c.id}
                        role="link"
                        tabIndex={0}
                        onClick={() => navigate({ to: "/app/clients/$id", params: { id: c.id } })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            navigate({ to: "/app/clients/$id", params: { id: c.id } });
                          }
                        }}
                        className="cursor-pointer border-t border-border/70 transition-colors hover:bg-secondary/40"
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <ClientAvatar
                              name={c.name}
                              photo={c.photo}
                              className="size-9 rounded-lg"
                            />
                            <div>
                              <p className="font-medium">{c.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {c.industry || t("common.dash")}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">{c.contactPerson || t("clients.noContact")}</td>
                        <td className="px-4 py-3.5">{c.email || t("common.dash")}</td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {c.phone || t("common.dash")}
                        </td>
                        <td className="px-4 py-3.5">{c.country || t("common.dash")}</td>
                        <td className="px-4 py-3.5">
                          <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">
                            {countOf(c.id)}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                            {t("clients.open")}
                            <ChevronLeft
                              className={`size-3.5 ${locale === "en" ? "rotate-180" : ""}`}
                            />
                          </span>
                        </td>
                      </tr>
                    ))}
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
