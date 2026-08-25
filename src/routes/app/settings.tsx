import { createFileRoute } from "@tanstack/react-router";
import { Briefcase, Building2, Check, Pencil, Plus, ScrollText, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCLM, type LookupKind } from "@/lib/clm-store";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/settings")({
  head: () => ({
    meta: [{ title: "Lookups | Sijil CLM" }],
  }),
  component: SettingsPage,
});

type Tab = LookupKind;

function SettingsPage() {
  const { t, typeLabel, deptLabel } = useI18n();
  const {
    contractTypes,
    departments,
    positions,
    addLookup,
    renameLookup,
    removeLookup,
    lookupUsage,
  } = useCLM();
  const [tab, setTab] = useState<Tab>("contractTypes");
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  const tabs: { key: Tab; label: string; icon: typeof ScrollText; hint: string }[] = [
    {
      key: "contractTypes",
      label: t("settings.types"),
      icon: ScrollText,
      hint: t("settings.typesHint"),
    },
    {
      key: "departments",
      label: t("settings.depts"),
      icon: Building2,
      hint: t("settings.deptsHint"),
    },
    {
      key: "positions",
      label: t("settings.positions"),
      icon: Briefcase,
      hint: t("settings.positionsHint"),
    },
  ];

  const list = useMemo(() => {
    if (tab === "contractTypes") return contractTypes;
    if (tab === "departments") return departments;
    return positions;
  }, [tab, contractTypes, departments, positions]);

  const display = (name: string) => {
    if (tab === "contractTypes") return typeLabel(name);
    if (tab === "departments") return deptLabel(name);
    return name;
  };

  const activeTab = tabs.find((x) => x.key === tab)!;

  return (
    <AppShell title={t("settings.title")}>
      <div className="animate-rise space-y-6">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft md:p-6">
          <p className="text-sm text-muted-foreground">{t("settings.lead")}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {tabs.map((item) => {
              const Icon = item.icon;
              const count =
                item.key === "contractTypes"
                  ? contractTypes.length
                  : item.key === "departments"
                    ? departments.length
                    : positions.length;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setTab(item.key);
                    setEditing(null);
                    setDraft("");
                  }}
                  className={cn(
                    "rounded-2xl border p-4 text-start transition-all",
                    tab === item.key
                      ? "border-primary bg-primary text-primary-foreground shadow-soft"
                      : "border-border bg-secondary/40 hover:bg-secondary",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Icon className="size-5" />
                    <span className="rounded-full bg-black/10 px-2 py-0.5 text-xs font-bold dark:bg-white/10">
                      {count}
                    </span>
                  </div>
                  <p className="mt-3 font-display text-base font-bold">{item.label}</p>
                  <p
                    className={cn(
                      "mt-1 text-xs leading-5",
                      tab === item.key ? "text-primary-foreground/75" : "text-muted-foreground",
                    )}
                  >
                    {item.hint}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card shadow-soft">
          <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-lg font-bold">{activeTab.label}</h2>
              <p className="text-xs text-muted-foreground">{activeTab.hint}</p>
            </div>
            <form
              className="flex w-full gap-2 sm:max-w-md"
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.trim()) return;
                if (addLookup(tab, draft)) {
                  toast.success(t("settings.added"));
                  setDraft("");
                } else {
                  toast.error(t("settings.duplicate"));
                }
              }}
            >
              <Input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t("settings.addPh")}
                className="flex-1"
              />
              <Button type="submit">
                <Plus className="size-4" />
                {t("settings.add")}
              </Button>
            </form>
          </div>

          <div className="divide-y divide-border">
            {list.map((name) => {
              const used = lookupUsage(tab, name);
              const isEdit = editing === name;
              return (
                <div
                  key={name}
                  className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    {isEdit ? (
                      <Input
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        autoFocus
                        className="max-w-md"
                      />
                    ) : (
                      <>
                        <p className="truncate font-medium">{display(name)}</p>
                        <p className="text-xs text-muted-foreground">
                          {used > 0
                            ? t("settings.usedBy").replace("{n}", String(used))
                            : t("settings.unused")}
                        </p>
                      </>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {isEdit ? (
                      <>
                        <Button
                          size="sm"
                          onClick={() => {
                            if (renameLookup(tab, name, editValue)) {
                              toast.success(t("settings.renamed"));
                              setEditing(null);
                            } else {
                              toast.error(t("settings.duplicate"));
                            }
                          }}
                        >
                          <Check className="size-4" />
                          {t("common.save")}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
                          <X className="size-4" />
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditing(name);
                            setEditValue(name);
                          }}
                        >
                          <Pencil className="size-3.5" />
                          {t("settings.rename")}
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            const res = removeLookup(tab, name);
                            if (res.ok) toast.success(t("settings.deleted"));
                            else if (res.usedBy > 0)
                              toast.error(t("settings.inUse").replace("{n}", String(res.usedBy)));
                            else toast.error(t("settings.keepOne"));
                          }}
                        >
                          <Trash2 className="size-3.5" />
                          {t("settings.delete")}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
