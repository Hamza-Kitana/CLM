import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";
import type { ContractStatus } from "@/lib/clm-store";

const styles: Record<ContractStatus, string> = {
  request: "bg-secondary text-secondary-foreground",
  draft: "bg-secondary text-secondary-foreground",
  review: "bg-warning/15 text-warning",
  approval: "bg-chart-5/15 text-chart-5",
  negotiation: "bg-accent/20 text-accent-foreground",
  signature: "bg-chart-1/15 text-chart-1",
  active: "bg-success/15 text-success",
  expired: "bg-muted text-muted-foreground",
  terminated: "bg-destructive/12 text-destructive",
};

export function StatusBadge({ status, className }: { status: ContractStatus; className?: string }) {
  const { statusLabel } = useI18n();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap",
        styles[status],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {statusLabel(status)}
    </span>
  );
}
