import { ImagePlus, Trash2 } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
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
import { Textarea } from "@/components/ui/textarea";
import { useCLM, type Client } from "@/lib/clm-store";
import { useI18n } from "@/lib/i18n";

const empty = {
  name: "",
  contactPerson: "",
  email: "",
  phone: "",
  industry: "",
  country: "",
  address: "",
  taxNumber: "",
  notes: "",
  photo: "",
};

async function fileToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const max = 480;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}

export function ClientDialog({
  trigger,
  onCreated,
}: {
  trigger: ReactNode;
  onCreated?: (c: Client) => void;
}) {
  const { addClient } = useCLM();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) setForm(empty);
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader className="text-start">
          <DialogTitle>{t("clientDialog.title")}</DialogTitle>
          <DialogDescription>{t("clientDialog.desc")}</DialogDescription>
        </DialogHeader>

        <form
          className="grid gap-4 py-2 md:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const c = addClient(form);
            setForm(empty);
            setOpen(false);
            toast.success(`${t("clientDialog.toast")} ${c.name}`);
            onCreated?.(c);
          }}
        >
          <div className="space-y-3 md:col-span-2">
            <Label>{t("clientDialog.photo")}</Label>
            <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-dashed border-border bg-secondary/30 p-4">
              {form.photo ? (
                <img
                  src={form.photo}
                  alt=""
                  className="size-20 rounded-2xl object-cover shadow-soft"
                />
              ) : (
                <span className="flex size-20 items-center justify-center rounded-2xl bg-card text-muted-foreground">
                  <ImagePlus className="size-7" />
                </span>
              )}
              <div className="flex flex-wrap gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    if (!file.type.startsWith("image/")) {
                      toast.error(t("clientDialog.photoInvalid"));
                      return;
                    }
                    if (file.size > 8 * 1024 * 1024) {
                      toast.error(t("clientDialog.photoBig"));
                      return;
                    }
                    try {
                      const photo = await fileToDataUrl(file);
                      setForm((f) => ({ ...f, photo }));
                    } catch {
                      toast.error(t("clientDialog.photoInvalid"));
                    }
                  }}
                />
                <Button type="button" variant="secondary" onClick={() => fileRef.current?.click()}>
                  <ImagePlus className="size-4" />
                  {form.photo ? t("clientDialog.photoChange") : t("clientDialog.photoAdd")}
                </Button>
                {form.photo && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setForm((f) => ({ ...f, photo: "" }))}
                  >
                    <Trash2 className="size-4" />
                    {t("clientDialog.photoRemove")}
                  </Button>
                )}
              </div>
              <p className="basis-full text-xs text-muted-foreground">
                {t("clientDialog.photoHint")}
              </p>
            </div>
          </div>

          <Field label={t("clientDialog.name")} required value={form.name} onChange={set("name")} />
          <Field
            label={t("clients.contactPerson")}
            value={form.contactPerson}
            onChange={set("contactPerson")}
          />
          <Field
            label={t("clients.email")}
            type="email"
            required
            value={form.email}
            onChange={set("email")}
          />
          <Field label={t("clients.phone")} value={form.phone} onChange={set("phone")} />
          <Field label={t("clients.industry")} value={form.industry} onChange={set("industry")} />
          <Field label={t("clients.country")} value={form.country} onChange={set("country")} />
          <Field label={t("clients.tax")} value={form.taxNumber} onChange={set("taxNumber")} />
          <Field label={t("clients.address")} value={form.address} onChange={set("address")} />
          <div className="space-y-2 md:col-span-2">
            <Label>{t("clients.notes")}</Label>
            <Textarea rows={3} value={form.notes} onChange={set("notes")} />
          </div>
          <DialogFooter className="md:col-span-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit">{t("clientDialog.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
}: {
  label: string;
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label>
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      <Input type={type} value={value} onChange={onChange} required={required} />
    </div>
  );
}
