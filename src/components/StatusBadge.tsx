import type { ServiceStatus } from "@/data/services";
import { cn } from "@/lib/format";
import { STATUS_CONFIG } from "@/lib/status";

interface StatusBadgeProps {
  status: ServiceStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em]",
        config.badge,
        className,
      )}
    >
      <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
        {config.pulse ? (
          <span
            className={cn(
              "absolute inline-flex h-full w-full animate-soft-pulse rounded-full opacity-60",
              config.dot,
            )}
          />
        ) : null}
        <span
          className={cn("relative inline-flex h-1.5 w-1.5 rounded-full", config.dot)}
        />
      </span>
      {config.label}
    </span>
  );
}
