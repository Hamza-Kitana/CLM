import { Outlet, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useCLM } from "@/lib/clm-store";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

function AppLayout() {
  const { user, ready } = useCLM();
  const { t } = useI18n();
  const navigate = useNavigate();

  useEffect(() => {
    if (ready && !user) {
      navigate({ to: "/login" });
    }
  }, [ready, user, navigate]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-rise text-sm text-muted-foreground">{t("app.loading")}</div>
      </div>
    );
  }

  if (!user) return null;

  return <Outlet />;
}
