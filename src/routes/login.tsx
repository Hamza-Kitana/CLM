import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { FileSignature, Lock, User } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCLM } from "@/lib/clm-store";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [{ title: "Staff login | Sijil" }],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { login, user, ready } = useCLM();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (ready && user) navigate({ to: "/app" });
  }, [ready, user, navigate]);

  return (
    <div className="bg-hero flex min-h-dvh items-center justify-center px-4 py-10 sm:px-5 sm:py-14">
      <div className="absolute end-4 top-4 sm:end-5 sm:top-5">
        <LanguageToggle className="border-white/20 bg-white/10 text-primary-foreground hover:bg-white/20 hover:text-primary-foreground" />
      </div>
      <div className="animate-rise w-full max-w-md rounded-3xl border border-white/10 bg-card p-5 shadow-lift sm:p-8">
        <div className="flex flex-col items-center text-center">
          <span className="bg-gold flex size-12 items-center justify-center rounded-2xl text-accent-foreground">
            <FileSignature className="size-6" />
          </span>
          <h1 className="mt-4 text-2xl font-bold">{t("login.title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("login.sub")}</p>
        </div>

        <form
          className="mt-8 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (login(username, password)) {
              toast.success(t("login.ok"));
              navigate({ to: "/app" });
            } else {
              toast.error(t("login.fail"));
            }
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="u">{t("login.user")}</Label>
            <div className="relative">
              <User className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="u"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="p">{t("login.password")}</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="p"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••"
              />
            </div>
          </div>
          <Button type="submit" size="lg" className="w-full">
            {t("login.submit")}
          </Button>
        </form>

        <p className="mt-6 rounded-xl bg-secondary p-3 text-center text-xs text-muted-foreground">
          {t("login.hint")} <span className="font-bold text-foreground">admin</span> ·{" "}
          {t("login.passHint")} <span className="font-bold text-foreground">222</span>
        </p>
        <Link
          to="/"
          className="mt-4 block text-center text-sm text-muted-foreground hover:text-foreground"
        >
          {t("login.back")}
        </Link>
      </div>
    </div>
  );
}
