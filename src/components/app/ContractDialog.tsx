import { Plus } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ClientDialog } from "@/components/app/ClientDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useCLM } from "@/lib/clm-store";
import { useI18n } from "@/lib/i18n";

const today = new Date().toISOString().slice(0, 10);
const nextYear = (() => {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0, 10);
})();

type FormState = {
  title: string;
  clientId: string;
  type: string;
  department: string;
  owner: string;
  value: string;
  currency: string;
  startDate: string;
  endDate: string;
  paymentTerms: string;
  autoRenew: boolean;
  scope: string;
};

export function ContractDialog({
  trigger,
  defaultClientId,
  lockClient = false,
}: {
  trigger?: ReactNode;
  defaultClientId?: string;
  /** When true, client cannot be changed (e.g. adding from that client's page). */
  lockClient?: boolean;
}) {
  const { clients, contracts, addContract, contractTypes, departments, positions } = useCLM();
  const { t, typeLabel, deptLabel } = useI18n();
  const [open, setOpen] = useState(false);

  const makeEmpty = (): FormState => ({
    title: "",
    clientId: defaultClientId ?? "",
    type: contractTypes[0] ?? "",
    department: departments[0] ?? "",
    owner: positions[0] ?? "",
    value: "",
    currency: "AED",
    startDate: today,
    endDate: nextYear,
    paymentTerms: "Net 30 / كل 3 أشهر",
    autoRenew: false,
    scope: "",
  });

  const [form, setForm] = useState<FormState>(makeEmpty);

  useEffect(() => {
    if (open) setForm(makeEmpty());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, contractTypes, departments, positions, defaultClientId]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));
  const selectedClient = clients.find((c) => c.id === form.clientId);
  const existingForClient = form.clientId
    ? contracts.filter((c) => c.clientId === form.clientId).length
    : 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Plus className="size-4" /> {t("dash.newContract")}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader className="text-start">
          <DialogTitle>{t("contractDialog.title")}</DialogTitle>
          <DialogDescription>{t("contractDialog.desc")}</DialogDescription>
        </DialogHeader>

        <form
          className="grid gap-4 py-2 md:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!form.clientId) {
              toast.error(t("contractDialog.needClient"));
              return;
            }
            addContract({
              title: form.title,
              clientId: form.clientId,
              type: form.type || contractTypes[0] || "",
              department: form.department || departments[0] || "",
              owner: form.owner || positions[0] || "",
              value: Number(form.value || 0),
              currency: form.currency,
              startDate: form.startDate,
              endDate: form.endDate,
              paymentTerms: form.paymentTerms,
              autoRenew: form.autoRenew,
              scope: form.scope,
              status: "draft",
            });
            setOpen(false);
            toast.success(t("contractDialog.toast"));
          }}
        >
          <div className="space-y-2 md:col-span-2">
            <Label>
              {t("contractDialog.contractTitle")} {t("common.required")}
            </Label>
            <Input required value={form.title} onChange={(e) => set("title", e.target.value)} />
          </div>

          <div className="space-y-2 md:col-span-2">
            <div className="flex items-center justify-between">
              <Label>
                {t("contractDialog.client")} {t("common.required")}
              </Label>
              {!lockClient && (
                <ClientDialog
                  trigger={
                    <Button type="button" variant="ghost" size="sm" className="h-7 text-xs">
                      <Plus className="size-3.5" /> {t("contractDialog.addClient")}
                    </Button>
                  }
                  onCreated={(c) => set("clientId", c.id)}
                />
              )}
            </div>
            {lockClient && selectedClient ? (
              <div className="rounded-xl border border-border bg-secondary/40 px-4 py-3">
                <p className="font-medium">{selectedClient.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t("contractDialog.multiHint").replace("{n}", String(existingForClient))}
                </p>
              </div>
            ) : (
              <Select
                {...(form.clientId ? { value: form.clientId } : {})}
                onValueChange={(v) => set("clientId", v)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={t("contractDialog.pickClient")} />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => {
                    const n = contracts.filter((x) => x.clientId === c.id).length;
                    return (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                        {n > 0 ? ` (${n})` : ""}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            )}
            {form.clientId && !lockClient && (
              <p className="text-xs text-muted-foreground">
                {t("contractDialog.multiHint").replace("{n}", String(existingForClient))}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>{t("contractDialog.type")}</Label>
            <Select value={form.type} onValueChange={(v) => set("type", v)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {contractTypes.map((item) => (
                  <SelectItem key={item} value={item}>
                    {typeLabel(item)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>{t("contractDialog.department")}</Label>
            <Select value={form.department} onValueChange={(v) => set("department", v)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {departments.map((d) => (
                  <SelectItem key={d} value={d}>
                    {deptLabel(d)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>{t("contractDialog.value")}</Label>
            <Input
              type="number"
              min="0"
              value={form.value}
              onChange={(e) => set("value", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>{t("contractDialog.currency")}</Label>
            <Select value={form.currency} onValueChange={(v) => set("currency", v)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["AED", "SAR", "JOD", "USD"].map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>{t("contractDialog.start")}</Label>
            <Input
              type="date"
              value={form.startDate}
              onChange={(e) => set("startDate", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>{t("contractDialog.end")}</Label>
            <Input
              type="date"
              value={form.endDate}
              onChange={(e) => set("endDate", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>{t("contractDialog.owner")}</Label>
            <Select
              {...(form.owner ? { value: form.owner } : {})}
              onValueChange={(v) => set("owner", v)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t("contractDialog.pickOwner")} />
              </SelectTrigger>
              <SelectContent>
                {positions.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>{t("contractDialog.payment")}</Label>
            <Input
              value={form.paymentTerms}
              onChange={(e) => set("paymentTerms", e.target.value)}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label>{t("contractDialog.scope")}</Label>
            <Textarea rows={4} value={form.scope} onChange={(e) => set("scope", e.target.value)} />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/50 p-4 md:col-span-2">
            <div>
              <p className="text-sm font-medium">{t("contractDialog.autoTitle")}</p>
              <p className="text-xs text-muted-foreground">{t("contractDialog.autoDesc")}</p>
            </div>
            <Switch checked={form.autoRenew} onCheckedChange={(v) => set("autoRenew", v)} />
          </div>

          <DialogFooter className="md:col-span-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit">{t("contractDialog.create")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
