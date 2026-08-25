import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  CheckCircle2,
  FileSignature,
  GitBranch,
  LayoutDashboard,
  RefreshCcw,
  ScrollText,
  ShieldCheck,
  Users,
} from "lucide-react";
import heroImg from "@/assets/hero-contracts.jpg";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sijil | Contract Lifecycle Management" },
      { name: "description", content: "CLM platform for contracts from request to renewal." },
    ],
  }),
  component: Home,
});

function Home() {
  const { t, locale } = useI18n();
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;

  const features = [
    { icon: LayoutDashboard, title: t("home.f1t"), text: t("home.f1d") },
    { icon: Users, title: t("home.f2t"), text: t("home.f2d") },
    { icon: GitBranch, title: t("home.f3t"), text: t("home.f3d") },
    { icon: ScrollText, title: t("home.f4t"), text: t("home.f4d") },
    { icon: BellRing, title: t("home.f5t"), text: t("home.f5d") },
    { icon: RefreshCcw, title: t("home.f6t"), text: t("home.f6d") },
  ];

  const flow = [
    t("flow.1"),
    t("flow.2"),
    t("flow.3"),
    t("flow.4"),
    t("flow.5"),
    t("flow.6"),
    t("flow.7"),
    t("flow.8"),
    t("flow.9"),
  ];

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <section className="bg-hero relative overflow-hidden px-4 py-14 text-primary-foreground sm:px-5 md:py-28">
          <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
            <div className="animate-rise">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs sm:px-4">
                <ShieldCheck className="size-3.5 text-accent" />
                {t("home.badge")}
              </span>
              <h1 className="mt-5 text-[1.85rem] leading-[1.3] font-black sm:mt-6 sm:text-4xl md:text-6xl md:leading-[1.2]">
                {t("home.h1a")}
                <span className="block text-accent">{t("home.h1b")}</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-primary-foreground/75 sm:mt-6 sm:text-base sm:leading-8">
                {t("home.lead")}
              </p>
              <div className="mt-7 flex w-full flex-col gap-3 sm:mt-9 sm:w-auto sm:flex-row sm:flex-wrap">
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <Link to="/login">
                    {t("home.ctaStart")} <Arrow className="size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="w-full border-white/25 bg-transparent text-primary-foreground hover:bg-white/10 hover:text-primary-foreground sm:w-auto"
                >
                  <Link to="/contact">{t("home.ctaDemo")}</Link>
                </Button>
              </div>
              <div className="mt-8 flex flex-col gap-2 text-sm text-primary-foreground/70 sm:mt-10 sm:flex-row sm:flex-wrap sm:gap-x-8 sm:gap-y-3">
                {[t("home.point1"), t("home.point2"), t("home.point3")].map((item) => (
                  <span key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 shrink-0 text-accent" /> {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="animate-float relative order-first lg:order-none">
              <img
                src={heroImg}
                width={1280}
                height={960}
                alt={t("home.heroAlt")}
                className="aspect-[4/3] w-full rounded-2xl border border-white/10 object-cover shadow-lift sm:rounded-3xl"
              />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-5 sm:py-20">
          <div className="text-center">
            <h2 className="text-2xl font-bold sm:text-3xl md:text-4xl">{t("home.flowTitle")}</h2>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">{t("home.flowSub")}</p>
          </div>
          <div className="mt-8 grid gap-3 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
            {flow.map((step, i) => (
              <div
                key={step}
                className="hover-lift animate-rise flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft sm:gap-4 sm:p-5"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <span className="bg-gold flex size-9 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold text-accent-foreground sm:size-10">
                  {i + 1}
                </span>
                <span className="text-sm font-medium sm:text-base">{step}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-secondary/40 px-4 py-14 sm:px-5 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <div className="text-center">
              <h2 className="text-2xl font-bold sm:text-3xl md:text-4xl">{t("home.featTitle")}</h2>
              <p className="mt-3 text-sm text-muted-foreground sm:text-base">{t("home.featSub")}</p>
            </div>
            <div className="mt-8 grid gap-4 sm:mt-12 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
              {features.map((f, i) => (
                <div
                  key={f.title}
                  className="hover-lift animate-rise rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6"
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <f.icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-5 sm:py-20">
          <div className="bg-hero flex flex-col items-center gap-5 rounded-3xl px-5 py-10 text-center text-primary-foreground shadow-lift sm:gap-6 sm:px-8 sm:py-14">
            <FileSignature className="size-10 text-accent" />
            <h2 className="text-2xl font-bold sm:text-3xl md:text-4xl">{t("home.ctaTitle")}</h2>
            <p className="max-w-xl text-sm text-primary-foreground/75 sm:text-base">
              {t("home.ctaText")}
            </p>
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link to="/login">
                {t("nav.login")} <Arrow className="size-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
