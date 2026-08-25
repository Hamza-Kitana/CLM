import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function ClientAvatar({
  name,
  photo,
  className,
  iconClassName,
}: {
  name: string;
  photo?: string;
  className?: string;
  iconClassName?: string;
}) {
  if (photo) {
    return (
      <img
        src={photo}
        alt={name}
        className={cn("size-10 shrink-0 rounded-xl object-cover", className)}
      />
    );
  }

  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary",
        className,
      )}
    >
      <Building2 className={cn("size-5", iconClassName)} />
    </span>
  );
}
