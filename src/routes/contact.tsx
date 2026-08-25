import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [{ title: "Contact | Sijil CLM" }],
  }),
  component: Contact,
});

function Contact() {
  const { t } = useI18n();
  const [sending, setSending] = useState(false);
  const info = [
    { icon: Phone, label: t("contact.phone"), value: "+971 4 123 4567" },
    { icon: Mail, label: t("contact.email"), value: "hello@sijil-clm.com" },
    { icon: MapPin, label: t("contact.address"), value: t("contact.addressValue") },
  ];

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-5 sm:py-16">
        <div className="mx-auto max-w-2xl animate-rise text-center">
          <h1 className="text-3xl font-bold sm:text-4xl md:text-5xl">{t("contact.h1")}</h1>
          <p className="mt-4 text-sm text-muted-foreground sm:text-base">{t("contact.lead")}</p>
        </div>

        <div className="mt-8 grid gap-6 sm:mt-12 sm:gap-8 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-4">
            {info.map((i, idx) => (
              <div
                key={i.label}
                className="hover-lift animate-rise flex items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft sm:items-center sm:gap-4 sm:p-5"
                style={{ animationDelay: `${idx * 90}ms` }}
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <i.icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">{i.label}</p>
                  <p className="break-words font-medium">{i.value}</p>
                </div>
              </div>
            ))}
            <div className="bg-hero rounded-2xl p-5 text-primary-foreground shadow-lift sm:p-6">
              <h3 className="text-lg font-bold">{t("contact.hoursTitle")}</h3>
              <p className="mt-2 text-sm text-primary-foreground/75">{t("contact.hoursValue")}</p>
            </div>
          </div>

          <form
            className="animate-rise rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-7"
            onSubmit={(e) => {
              e.preventDefault();
              setSending(true);
              setTimeout(() => {
                setSending(false);
                (e.target as HTMLFormElement).reset();
                toast.success(t("contact.toast"));
              }, 700);
            }}
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">{t("contact.name")}</Label>
                <Input id="name" required placeholder={t("contact.namePh")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company">{t("contact.company")}</Label>
                <Input id="company" placeholder={t("contact.companyPh")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">{t("contact.emailField")}</Label>
                <Input id="email" type="email" required placeholder="name@company.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">{t("contact.phoneField")}</Label>
                <Input id="phone" placeholder="+971 ..." />
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <Label htmlFor="msg">{t("contact.message")}</Label>
              <Textarea id="msg" required rows={6} placeholder={t("contact.messagePh")} />
            </div>
            <Button type="submit" size="lg" className="mt-6 w-full" disabled={sending}>
              <Send className="size-4" />
              {sending ? t("contact.sending") : t("contact.send")}
            </Button>
          </form>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
