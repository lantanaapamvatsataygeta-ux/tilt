"use client";

import { useMemo, useState } from "react";

import type { ServiceStatus, ServiceSummary } from "@/data/services";
import { cn } from "@/lib/format";
import { STATUS_CONFIG } from "@/lib/status";
import { ServiceCard } from "@/components/ServiceCard";

type Filter = "all" | ServiceStatus;

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "All" },
  { id: "healthy", label: "Healthy" },
  { id: "degraded", label: "Degraded" },
  { id: "incident", label: "Incident" },
];

interface ServiceGridProps {
  services: ServiceSummary[];
}

export function ServiceGrid({ services }: ServiceGridProps) {
  const [filter, setFilter] = useState<Filter>("all");

  const counts = useMemo<Record<Filter, number>>(
    () => ({
      all: services.length,
      healthy: services.filter((service) => service.status === "healthy").length,
      degraded: services.filter((service) => service.status === "degraded")
        .length,
      incident: services.filter((service) => service.status === "incident")
        .length,
    }),
    [services],
  );

  const visibleServices =
    filter === "all"
      ? services
      : services.filter((service) => service.status === filter);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter services by status"
          className="inline-flex w-full flex-wrap gap-1 rounded-xl border border-white/[0.07] bg-ink-900/60 p-1 sm:w-auto"
        >
          {FILTERS.map((item) => {
            const isActive = filter === item.id;

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                aria-label={`${item.label}: ${counts[item.id]} services`}
                onClick={() => setFilter(item.id)}
                className={cn(
                  "focus-ring inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors sm:flex-none",
                  isActive
                    ? "bg-white/[0.08] text-white shadow-sm"
                    : "text-fog-400 hover:bg-white/[0.035] hover:text-fog-200",
                )}
              >
                {item.id !== "all" ? (
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      STATUS_CONFIG[item.id].dot,
                      !isActive && "opacity-70",
                    )}
                  />
                ) : null}
                {item.label}
                <span
                  className={cn(
                    "rounded px-1 py-0.5 text-[9px] tabular-nums",
                    isActive
                      ? "bg-black/25 text-fog-200"
                      : "bg-white/[0.03] text-fog-400",
                  )}
                >
                  {counts[item.id]}
                </span>
              </button>
            );
          })}
        </div>

        <p
          aria-live="polite"
          className="font-mono text-[10px] uppercase tracking-[0.12em] text-fog-400"
        >
          Showing <span className="text-fog-100">{visibleServices.length}</span> of{" "}
          {services.length} services
        </p>
      </div>

      {visibleServices.length > 0 ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleServices.map((service, index) => (
            <ServiceCard
              key={`${filter}-${service.slug}`}
              service={service}
              delayMs={index * 40}
            />
          ))}
        </div>
      ) : (
        <div className="panel mt-5 flex flex-col items-center justify-center px-6 py-16 text-center">
          <p className="text-sm font-medium text-fog-100">
            No services match this filter.
          </p>
          <p className="mt-1 text-xs text-fog-400">
            There are no {filter} services in the current snapshot.
          </p>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className="focus-ring mt-4 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-fog-200 transition-colors hover:bg-white/[0.06]"
          >
            Reset filter
          </button>
        </div>
      )}
    </div>
  );
}
