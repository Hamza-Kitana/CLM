import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageToggle({
  className,
  variant = "outline",
}: {
  className?: string;
  variant?: "outline" | "ghost" | "secondary";
}) {
  const { toggleLocale, t, locale } = useI18n();

  return (
    <Button
      type="button"
      variant={variant}
      size="sm"
      onClick={toggleLocale}
      className={cn("gap-1.5", className)}
      aria-label={t("lang.aria")}
      title={t("lang.aria")}
    >
      <Languages className="size-4" />
      <span className="text-xs font-semibold">{locale === "ar" ? "EN" : "ع"}</span>
    </Button>
  );
}
