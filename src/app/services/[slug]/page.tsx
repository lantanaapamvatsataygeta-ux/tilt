import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  SNAPSHOT_AT,
  getServiceBySlug,
  services,
} from "@/data/services";
import {
  cn,
  formatCompactNumber,
  formatElapsed,
  formatErrorRate,
  formatLatency,
  formatUptime,
  timeAgo,
} from "@/lib/format";
import { STATUS_CONFIG } from "@/lib/status";
import { DeploymentLog } from "@/components/DeploymentLog";
import { IncidentTimeline } from "@/components/IncidentTimeline";
import { getServiceAccent, ServiceGlyph } from "@/components/ServiceIcon";
import { Sparkline } from "@/components/Sparkline";
import { StatusBadge } from "@/components/StatusBadge";
import { UptimeHistory } from "@/components/UptimeHistory";

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) {
    return { title: "Service not found" };
  }

  return {
    title: service.name,
    description: `${service.description} Current status: ${STATUS_CONFIG[service.status].label.toLowerCase()}.`,
  };
}

function Metric({
  label,
  value,
  detail,
  detailClassName,
  children,
}: {
  label: string;
  value: string;
  detail: string;
  detailClassName?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="panel p-4 sm:p-5">
      <p className="eyebrow">{label}</p>
      <p className="mt-2 font-mono text-[22px] font-medium tracking-[-0.035em] text-white">
        {value}
      </p>
      {children}
      <p
        className={cn(
          "mt-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-fog-400",
          detailClassName,
        )}
      >
        {detail}
      </p>
    </div>
  );
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  const latestDeployment = service.deployments[0];
  const openIncidents = service.incidents.filter(
    (incident) => incident.status !== "resolved",
  );
  const uptimeOnTarget = service.uptime30d >= service.slo;

  const deployTone =
    latestDeployment?.status === "rolled_back"
      ? "text-rose-300"
      : latestDeployment?.status === "in_progress"
        ? "text-amber-300"
        : "text-emerald-300";

  return (
    <main id="main" className="mx-auto w-full max-w-7xl px-5 pb-20 sm:px-8">
      <div className="flex items-center justify-between gap-4 pt-8">
        <Link
          href="/#services"
          className="focus-ring inline-flex items-center gap-2 rounded-lg font-mono text-[10px] uppercase tracking-[0.1em] text-fog-400 transition-colors hover:text-fog-100"
        >
          <span aria-hidden="true">←</span>
          All services
        </Link>
        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-fog-400">
          Service / {service.slug}
        </span>
      </div>

      <header className="mt-6 animate-fade-up">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4 sm:gap-5">
            <span
              className={cn(
                "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset",
                getServiceAccent(service.slug),
              )}
            >
              <ServiceGlyph slug={service.slug} className="h-6 w-6" />
            </span>

            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h1 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
                  {service.name}
                </h1>
                <StatusBadge status={service.status} />
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-fog-300">
                {service.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                <span className="chip">
                  {service.tier === "critical" ? "Tier 0" : "Tier 1"}
                </span>
                <span className="chip">{service.owner}</span>
                <span className="chip">{service.version}</span>
                <span className="chip">
                  <span className="text-fog-400">On call</span>
                  {service.oncall}
                </span>
              </div>
            </div>
          </div>

          {latestDeployment ? (
            <Link
              href={`/services/${service.slug}#deployments`}
              className="focus-ring panel group w-full shrink-0 p-4 transition-colors hover:border-white/[0.13] hover:bg-ink-850/80 lg:w-[290px]"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="eyebrow">Latest deploy</p>
                <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-fog-400">
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      latestDeployment.status === "rolled_back"
                        ? "bg-rose-400"
                        : latestDeployment.status === "in_progress"
                          ? "bg-amber-400"
                          : "bg-emerald-400",
                    )}
                  />
                  {latestDeployment.status.replace("_", " ")}
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-3">
                <span className="font-mono text-sm text-white">
                  {latestDeployment.version}
                </span>
                <span className="font-mono text-[9px] text-fog-400">
                  {timeAgo(latestDeployment.deployedAt, SNAPSHOT_AT)}
                </span>
              </div>
              <p className="mt-1.5 truncate text-[11px] text-fog-400">
                {latestDeployment.summary}
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-white/[0.055] pt-2.5">
                <span className="text-[10px] text-fog-400">
                  {latestDeployment.author}
                </span>
                <span
                  className={cn(
                    "font-mono text-[9px] uppercase tracking-[0.08em]",
                    deployTone,
                  )}
                >
                  #{latestDeployment.commit}
                </span>
              </div>
            </Link>
          ) : null}
        </div>
      </header>

      <section
        className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4"
        aria-label="Service metrics"
      >
        <Metric
          label="30-day uptime"
          value={formatUptime(service.uptime30d)}
          detail={`SLO ${formatUptime(service.slo)} · ${uptimeOnTarget ? "on target" : "off target"}`}
          detailClassName={uptimeOnTarget ? "text-emerald-300/80" : "text-rose-300/80"}
        />
        <Metric
          label="p95 latency"
          value={formatLatency(service.p95LatencyMs)}
          detail={`p50 ${formatLatency(service.p50LatencyMs)} · 24h window`}
        >
          <Sparkline
            values={service.latencySeries}
            status={service.status}
            id={`detail-${service.slug}`}
            className="mt-1.5 h-6 w-full"
          />
        </Metric>
        <Metric
          label="Error rate"
          value={formatErrorRate(service.errorRate)}
          detail="Last 60 minutes"
          detailClassName={service.errorRate > 1 ? "text-rose-300/80" : undefined}
        />
        <Metric
          label="Request rate"
          value={`${formatCompactNumber(service.requestsPerMinute)}/min`}
          detail={`${service.regions.length} active regions`}
        />
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <UptimeHistory
            history={service.uptimeHistory}
            slo={service.slo}
            uptime30d={service.uptime30d}
          />

          <DeploymentLog
            deployments={service.deployments}
            nowIso={SNAPSHOT_AT}
          />
        </div>

        <aside className="space-y-5">
          <IncidentTimeline
            incidents={service.incidents}
            nowIso={SNAPSHOT_AT}
          />

          <section className="panel p-5 sm:p-6" aria-labelledby="regions-heading">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">Traffic</p>
                <h2
                  id="regions-heading"
                  className="mt-1.5 text-base font-medium tracking-[-0.01em] text-white"
                >
                  Regional health
                </h2>
              </div>
              <span className="chip">{service.regions.length} regions</span>
            </div>

            <ul className="mt-5 divide-y divide-white/[0.055]">
              {service.regions.map((region) => (
                <li
                  key={region.code}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        STATUS_CONFIG[region.status].dot,
                      )}
                    />
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-fog-100">
                        {region.code}
                      </p>
                      <p className="text-[10px] text-fog-400">
                        {region.location}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-[11px] text-fog-200">
                      {formatLatency(region.latencyMs)}
                    </p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-fog-400">
                      {STATUS_CONFIG[region.status].label}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <p className="mt-4 border-t border-white/[0.055] pt-3 font-mono text-[9px] uppercase tracking-[0.08em] text-fog-400">
              Synthetic checks every 30s
            </p>
          </section>

          <section className="panel p-5 sm:p-6" aria-labelledby="dependencies-heading">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">Topology</p>
                <h2
                  id="dependencies-heading"
                  className="mt-1.5 text-base font-medium tracking-[-0.01em] text-white"
                >
                  Dependencies
                </h2>
              </div>
              <span className="chip">
                {openIncidents.length
                  ? `${openIncidents.length} open`
                  : "Nominal"}
              </span>
            </div>

            <ul className="mt-4 space-y-2">
              {service.dependencies.map((dependency) => (
                <li
                  key={dependency}
                  className="flex items-center gap-2.5 rounded-lg border border-white/[0.055] bg-white/[0.02] px-3 py-2 font-mono text-[10px] text-fog-300"
                >
                  <span className="h-1 w-1 shrink-0 rounded-full bg-fog-400/60" />
                  {dependency}
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.055] pt-3">
              <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-fog-400">
                Service owner
              </span>
              <span className="text-[10px] text-fog-200">{service.owner}</span>
            </div>
          </section>
        </aside>
      </div>

      <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/[0.06] pt-6 sm:flex-row sm:items-center">
        <p className="text-xs text-fog-400">
          Snapshot generated {formatElapsed(
            latestDeployment?.deployedAt ?? SNAPSHOT_AT,
            SNAPSHOT_AT,
          )}{" "}
          after the latest deploy.
        </p>
        <Link
          href="/#services"
          className="focus-ring inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2 font-mono text-[9px] uppercase tracking-[0.1em] text-fog-300 transition-colors hover:text-white"
        >
          Back to fleet
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
  );
}
