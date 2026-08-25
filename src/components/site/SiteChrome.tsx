import { Link } from "@tanstack/react-router";
import { FileSignature, Menu } from "lucide-react";
import { useState } from "react";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function SiteHeader() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const links = [
    { to: "/", label: t("nav.home") },
    { to: "/about", label: t("nav.about") },
    { to: "/contact", label: t("nav.contact") },
  ] as const;

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:h-18 sm:px-5 sm:py-4">
        <Link to="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <span className="bg-gold flex size-9 shrink-0 items-center justify-center rounded-xl text-accent-foreground shadow-soft">
            <FileSignature className="size-5" />
          </span>
          <span className="truncate font-display text-base font-bold sm:text-lg">
            {t("brand.name")}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              className="rounded-full px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageToggle />
          <Button asChild size="sm" className="hidden md:inline-flex">
            <Link to="/login">{t("nav.login")}</Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setOpen((v) => !v)}
          >
            <Menu className="size-5" />
          </Button>
        </div>
      </div>
      {open && (
        <div className="border-t border-border/60 bg-background px-5 py-3 md:hidden">
          {[...links, { to: "/login" as const, label: t("nav.login") }].map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-secondary"
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-border/60 bg-secondary/40">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-10 text-sm text-muted-foreground md:flex-row">
        <p>
          © {new Date().getFullYear()} {t("footer.copy")}
        </p>
        <div className="flex gap-5">
          <Link to="/about" className="hover:text-foreground">
            {t("nav.about")}
          </Link>
          <Link to="/contact" className="hover:text-foreground">
            {t("nav.contact")}
          </Link>
          <Link to="/login" className="hover:text-foreground">
            {t("nav.login")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
