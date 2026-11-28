import Link from "next/link";

import type { ServiceSummary } from "@/data/services";
import {
  formatCompactNumber,
  formatErrorRate,
  formatLatency,
  formatUptime,
  cn,
} from "@/lib/format";
import { STATUS_CONFIG } from "@/lib/status";
import { getServiceAccent, ServiceGlyph } from "@/components/ServiceIcon";
import { Sparkline } from "@/components/Sparkline";
import { StatusBadge } from "@/components/StatusBadge";

interface ServiceCardProps {
  service: ServiceSummary;
  delayMs?: number;
}

export function ServiceCard({ service, delayMs = 0 }: ServiceCardProps) {
  return (
    <Link
      href={`/services/${service.slug}`}
      className="focus-ring panel group relative flex h-full animate-fade-up flex-col overflow-hidden p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/[0.14] hover:bg-ink-850/80 sm:p-6"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset",
              getServiceAccent(service.slug),
            )}
          >
            <ServiceGlyph slug={service.slug} className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-[15px] font-medium tracking-[-0.01em] text-white">
                {service.name}
              </h3>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 -translate-x-1 text-fog-400 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:text-fog-200 group-hover:opacity-100"
              >
                <path
                  d="M3.5 8h9M9 4.5 12.5 8 9 11.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="mt-0.5 truncate font-mono text-[10px] uppercase tracking-[0.08em] text-fog-400">
              {service.owner} · {service.version}
            </p>
          </div>
        </div>
        <StatusBadge status={service.status} className="shrink-0" />
      </div>

      <p className="mt-4 min-h-[3rem] text-[13px] leading-6 text-fog-300">
        {service.description}
      </p>

      <div className="mt-5 flex items-end justify-between gap-4 border-t border-white/[0.055] pt-4">
        <div>
          <p className="eyebrow">p95 latency</p>
          <p className="mt-1 font-mono text-[17px] font-medium tracking-[-0.02em] text-white">
            {formatLatency(service.p95LatencyMs)}
          </p>
          <p className="mt-1 font-mono text-[10px] text-fog-400">
            {formatErrorRate(service.errorRate)} err ·{" "}
            {formatCompactNumber(service.requestsPerMinute)}/min
          </p>
        </div>
        <div className="w-[43%] max-w-[150px]">
          <Sparkline
            values={service.latencySeries}
            status={service.status}
            id={`card-${service.slug}`}
            className="h-10 w-full"
          />
          <p className="mt-1 text-right font-mono text-[9px] uppercase tracking-[0.14em] text-fog-400">
            24h · p95
          </p>
        </div>
      </div>

      <div className="mt-auto flex items-end justify-between gap-3 pt-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {service.regions.slice(0, 2).map((region) => (
            <span key={region.code} className="chip">
              <span
                className={cn(
                  "h-1 w-1 rounded-full",
                  STATUS_CONFIG[region.status].dot,
                )}
              />
              {region.code}
            </span>
          ))}
          {service.regions.length > 2 ? (
            <span className="chip text-fog-400">
              +{service.regions.length - 2}
            </span>
          ) : null}
        </div>

        <div className="shrink-0 text-right">
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-fog-400">
            30d uptime
          </p>
          <p className="mt-0.5 font-mono text-xs text-fog-100">
            {formatUptime(service.uptime30d)}
          </p>
        </div>
      </div>
    </Link>
  );
}
