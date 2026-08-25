import { Link, createFileRoute } from "@tanstack/react-router";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { StatusBadge } from "@/components/app/StatusBadge";
import { Button } from "@/components/ui/button";
import { NEXT_STATUS, money, useCLM } from "@/lib/clm-store";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/app/review")({
  head: () => ({
    meta: [{ title: "المراجعة والموافقات | نظام سِجل" }],
  }),
  component: ReviewPage,
});

function ReviewPage() {
  const { contracts, clientOf, advance } = useCLM();
  const { t, actionLabel } = useI18n();
  const queue = contracts.filter(
    (c) => c.status === "review" || c.status === "approval" || c.status === "draft",
  );

  return (
    <AppShell title={t("review.title")}>
      <div className="animate-rise space-y-5">
        <p className="text-sm text-muted-foreground">{t("review.lead")}</p>

        {queue.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-4 py-16 text-center text-sm text-muted-foreground">
            {t("review.empty")}
          </div>
        ) : (
          <div className="space-y-4">
            {queue.map((c) => {
              const next = NEXT_STATUS[c.status];
              return (
                <article
                  key={c.id}
                  className="rounded-2xl border border-border bg-card p-5 shadow-soft"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link
                        to="/app/contracts/$id"
                        params={{ id: c.id }}
                        className="font-display text-lg font-bold hover:underline"
                      >
                        {c.title}
                      </Link>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {c.code} · {clientOf(c.clientId)?.name ?? t("common.dash")} ·{" "}
                        {money(c.value, c.currency)}
                      </p>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>

                  <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    {next && (
                      <Button
                        className="w-full sm:w-auto"
                        onClick={() => {
                          advance(
                            c.id,
                            next,
                            actionLabel(c.status) || t("action.approve"),
                            t("action.approveNote"),
                          );
                          toast.success(t("review.okToast"));
                        }}
                      >
                        <Check className="size-4" /> {t("review.approve")}
                      </Button>
                    )}
                    <Button
                      variant="destructive"
                      className="w-full sm:w-auto"
                      onClick={() => {
                        advance(c.id, "draft", t("action.reject"), t("action.rejectNote"));
                        toast.message(t("review.rejectToast"));
                      }}
                    >
                      <X className="size-4" /> {t("review.reject")}
                    </Button>
                    <Button asChild variant="outline" className="w-full sm:w-auto">
                      <Link to="/app/contracts/$id" params={{ id: c.id }}>
                        {t("review.open")}
                      </Link>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
