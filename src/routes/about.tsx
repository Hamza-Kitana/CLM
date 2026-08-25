import { createFileRoute } from "@tanstack/react-router";
import { Award, Compass, HeartHandshake, ShieldCheck } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [{ title: "About | Sijil CLM" }],
  }),
  component: About,
});

function About() {
  const { t } = useI18n();
  const values = [
    { icon: ShieldCheck, title: t("about.v1t"), text: t("about.v1d") },
    { icon: Compass, title: t("about.v2t"), text: t("about.v2d") },
    { icon: HeartHandshake, title: t("about.v3t"), text: t("about.v3d") },
    { icon: Award, title: t("about.v4t"), text: t("about.v4d") },
  ];
  const stats = [
    [t("about.s1n"), t("about.s1l")],
    [t("about.s2n"), t("about.s2l")],
    [t("about.s3n"), t("about.s3l")],
  ];

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <section className="bg-hero px-4 py-14 text-primary-foreground sm:px-5 sm:py-20">
          <div className="mx-auto max-w-3xl animate-rise text-center">
            <p className="text-sm font-medium tracking-widest text-accent">{t("about.eyebrow")}</p>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl md:text-5xl">{t("about.h1")}</h1>
            <p className="mt-5 text-sm leading-7 text-primary-foreground/75 sm:text-base sm:leading-8">
              {t("about.lead")}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-5 sm:py-20">
          <div className="grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <div
                key={v.title}
                className="hover-lift animate-rise rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6"
                style={{ animationDelay: `${i * 90}ms` }}
              >
                <span className="bg-gold flex size-11 items-center justify-center rounded-xl text-accent-foreground">
                  <v.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold">{v.title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{v.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-6 rounded-3xl border border-border bg-secondary/40 p-5 sm:mt-14 sm:p-8 md:grid-cols-3">
            {stats.map(([n, l]) => (
              <div key={l} className="text-center">
                <p className="font-display text-3xl font-black text-primary sm:text-4xl">{n}</p>
                <p className="mt-1 text-sm text-muted-foreground">{l}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
