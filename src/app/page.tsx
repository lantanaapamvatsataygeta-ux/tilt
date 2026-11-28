import Link from "next/link";

import type { Incident, Service, ServiceStatus } from "@/data/services";
import {
  SNAPSHOT_AT,
  getServiceSummaries,
  services,
} from "@/data/services";
import {
  cn,
  formatCompactNumber,
  formatLatency,
  formatLongDate,
  formatTimeUtc,
  timeAgo,
} from "@/lib/format";
import { STATUS_CONFIG } from "@/lib/status";
import { ServiceGlyph, getServiceAccent } from "@/components/ServiceIcon";
import { ServiceGrid } from "@/components/ServiceGrid";

interface OpenIncident {
  service: Service;
  incident: Incident;
}

const TONES = {
  incident: {
    border: "border-rose-400/25",
    background: "bg-rose-400/[0.06]",
    text: "text-rose-200",
    dot: "bg-rose-400",
    glow: "bg-rose-500/10",
  },
  degraded: {
    border: "border-amber-400/20",
    background: "bg-amber-400/[0.05]",
    text: "text-amber-200",
    dot: "bg-amber-400",
    glow: "bg-amber-500/10",
  },
  healthy: {
    border: "border-emerald-400/20",
    background: "bg-emerald-400/[0.05]",
    text: "text-emerald-200",
    dot: "bg-emerald-400",
    glow: "bg-emerald-500/10",
  },
} as const;

function AlertIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 8.5v5M12 17h.01M10.3 4.2 2.8 17.4A2 2 0 0 0 4.5 20h15a2 2 0 0 0 1.7-2.6L13.7 4.2a2 2 0 0 0-3.4 0Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function HomePage() {
  const summaries = getServiceSummaries();
  const counts: Record<ServiceStatus, number> = {
    healthy: services.filter((service) => service.status === "healthy").length,
    degraded: services.filter((service) => service.status === "degraded").length,
    incident: services.filter((service) => service.status === "incident").length,
  };
  const toneKey: keyof typeof TONES = counts.incident
    ? "incident"
    : counts.degraded
      ? "degraded"
      : "healthy";
  const tone = TONES[toneKey];

  const openIncidents: OpenIncident[] = services
    .flatMap((service) =>
      service.incidents
        .filter((incident) => incident.status !== "resolved")
        .map((incident) => ({ service, incident })),
    )
    .sort(
      (a, b) =>
        Date.parse(b.incident.startedAt) - Date.parse(a.incident.startedAt),
    );

  const activeIncident =
    openIncidents.find(({ incident }) => incident.status === "investigating") ??
    openIncidents[0];

  const totalRequests = services.reduce(
    (total, service) => total + service.requestsPerMinute,
    0,
  );
  const regionCount = services.reduce(
    (total, service) => total + service.regions.length,
    0,
  );
  const p95Values = services
    .map((service) => service.p95LatencyMs)
    .sort((a, b) => a - b);
  const medianP95 =
    (p95Values[Math.floor((p95Values.length - 1) / 2)] +
      p95Values[Math.ceil((p95Values.length - 1) / 2)]) /
    2;
  const maxP95 = p95Values[p95Values.length - 1] ?? 0;

  const weekAgoMs = Date.parse(SNAPSHOT_AT) - 7 * 24 * 60 * 60 * 1000;
  const weeklyDeploys = services
    .flatMap((service) =>
      service.deployments.map((deployment) => ({ service, deployment })),
    )
    .filter(
      ({ deployment }) =>
        deployment.environment === "production" &&
        Date.parse(deployment.deployedAt) >= weekAgoMs,
    ).length;

  const recentDeployments = services
    .flatMap((service) =>
      service.deployments
        .filter((deployment) => deployment.environment === "production")
        .map((deployment) => ({ service, deployment })),
    )
    .sort(
      (a, b) =>
        Date.parse(b.deployment.deployedAt) -
        Date.parse(a.deployment.deployedAt),
    )
    .slice(0, 5);

  const overallLabel =
    counts.incident > 0
      ? "Partial outage"
      : counts.degraded > 0
        ? "Degraded performance"
        : "All systems operational";

  const overallDescription =
    counts.incident > 0 && activeIncident
      ? `${activeIncident.service.name} is under active investigation. ${counts.degraded} services are currently degraded.`
      : counts.degraded > 0
        ? `${counts.degraded} services are running outside their normal latency envelope.`
        : "Every monitored service is operating inside its SLO.";

  const stats = [
    {
      label: "Monitored services",
      value: String(services.length),
      detail: `${counts.healthy} healthy · ${counts.degraded} degraded · ${counts.incident} incident`,
    },
    {
      label: "Request traffic",
      value: `${formatCompactNumber(totalRequests)}/min`,
      detail: `${regionCount} region checks in the fleet`,
    },
    {
      label: "Median p95",
      value: formatLatency(medianP95),
      detail: `Slowest service at ${formatLatency(maxP95)}`,
    },
    {
      label: "Production deploys",
      value: String(weeklyDeploys),
      detail: "Shipped in the last 7 days",
    },
  ];

  return (
    <main id="main" className="mx-auto w-full max-w-7xl px-5 pb-20 sm:px-8">
      <section className="pt-12 sm:pt-16 lg:pt-20">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
          <div className="animate-fade-up">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-soft-pulse rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-fog-300">
                Platform operations · production
              </span>
            </div>

            <h1 className="mt-6 max-w-2xl text-4xl font-semibold tracking-[-0.045em] text-white sm:text-5xl lg:text-[3.75rem] lg:leading-[1.02]">
              The pulse of{" "}
              <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-transparent">
                production.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-7 text-fog-300">
              Health, latency, and deploy history across every Tilt service. One
              snapshot for the platform team — no dashboard spelunking.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2">
              <span className="chip">
                <span className="text-fog-400">Snapshot</span>
                {formatLongDate(SNAPSHOT_AT)}
              </span>
              <span className="chip">
                {formatTimeUtc(SNAPSHOT_AT)} UTC
              </span>
              <span className="chip">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Mock telemetry
              </span>
            </div>
          </div>

          <aside className="panel relative animate-fade-up overflow-hidden p-5 [animation-delay:100ms] sm:p-6">
            <div
              className={cn(
                "pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full blur-3xl",
                tone.glow,
              )}
            />

            <div className="relative flex items-center justify-between gap-4">
              <p className="eyebrow">Fleet status</p>
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-fog-400">
                {formatTimeUtc(SNAPSHOT_AT)} UTC
              </span>
            </div>

            <div className="relative mt-5 flex items-start gap-4">
              <span
                className={cn(
                  "mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border",
                  tone.border,
                  tone.background,
                  tone.text,
                )}
              >
                {toneKey === "healthy" ? (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className="h-5 w-5"
                  >
                    <path
                      d="m5 12.5 4.2 4L19 7"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <AlertIcon className="h-5 w-5" />
                )}
              </span>
              <div>
                <h2 className="text-xl font-medium tracking-[-0.02em] text-white">
                  {overallLabel}
                </h2>
                <p className="mt-1 text-[13px] leading-6 text-fog-300">
                  {overallDescription}
                </p>
              </div>
            </div>

            <div className="relative mt-6 grid grid-cols-3 divide-x divide-white/[0.06] rounded-xl border border-white/[0.06] bg-ink-950/50 py-3">
              {(
                [
                  ["healthy", "Healthy"],
                  ["degraded", "Degraded"],
                  ["incident", "Incident"],
                ] as const
              ).map(([status, label]) => (
                <div key={status} className="px-3">
                  <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-fog-400">
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        STATUS_CONFIG[status].dot,
                      )}
                    />
                    {label}
                  </p>
                  <p className="mt-1.5 font-mono text-xl text-white">
                    {counts[status]}
                  </p>
                </div>
              ))}
            </div>

            <div className="relative mt-5 flex items-center justify-between gap-3 border-t border-white/[0.055] pt-4">
              {activeIncident ? (
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] font-mono text-[9px] text-fog-200">
                    {activeIncident.incident.owner
                      .split(" ")
                      .map((part) => part[0])
                      .join("")}
                  </span>
                  <div>
                    <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-fog-400">
                      Incident owner
                    </p>
                    <p className="text-[11px] text-fog-200">
                      {activeIncident.incident.owner}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-fog-300">No open incidents</p>
              )}

              {activeIncident ? (
                <Link
                  href={`/services/${activeIncident.service.slug}#incidents`}
                  className="focus-ring inline-flex items-center gap-1.5 rounded font-mono text-[9px] uppercase tracking-[0.1em] text-fog-300 transition-colors hover:text-white"
                >
                  View timeline
                  <span aria-hidden="true">→</span>
                </Link>
              ) : (
                <Link
                  href="#services"
                  className="focus-ring rounded font-mono text-[9px] uppercase tracking-[0.1em] text-fog-300 transition-colors hover:text-white"
                >
                  All services →
                </Link>
              )}
            </div>
          </aside>
        </div>
      </section>

      <section
        className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4"
        aria-label="Fleet summary"
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="panel relative overflow-hidden p-4 sm:p-5"
          >
            <p className="eyebrow">{stat.label}</p>
            <p className="mt-2 font-mono text-2xl font-medium tracking-[-0.04em] text-white">
              {stat.value}
            </p>
            <p className="mt-1 text-[10px] leading-4 text-fog-400">
              {stat.detail}
            </p>
          </div>
        ))}
      </section>

      {activeIncident ? (
        <section
          id="active-incident"
          className="mt-4 overflow-hidden rounded-2xl border border-rose-400/20 bg-gradient-to-r from-rose-500/[0.08] via-ink-900/80 to-ink-900/80"
        >
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-start gap-4">
              <span className="relative mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-rose-400/25 bg-rose-400/[0.08] text-rose-300">
                <span className="absolute inset-0 animate-soft-pulse rounded-full bg-rose-400/10" />
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="relative h-4 w-4"
                >
                  <path
                    d="M12 7.5v5M12 16h.01"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    opacity="0.45"
                  />
                </svg>
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-rose-300">
                    Active incident
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-fog-400">
                    {activeIncident.incident.severity.toUpperCase()} ·{" "}
                    {activeIncident.incident.status} ·{" "}
                    {timeAgo(activeIncident.incident.startedAt, SNAPSHOT_AT)}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-white">
                  {activeIncident.incident.title}
                </p>
                <p className="mt-1 max-w-2xl text-xs leading-5 text-fog-300">
                  {activeIncident.incident.latestUpdate}
                </p>
              </div>
            </div>

            <Link
              href={`/services/${activeIncident.service.slug}#incidents`}
              className="focus-ring inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-rose-400/20 bg-rose-400/[0.06] px-3 py-2 font-mono text-[9px] uppercase tracking-[0.1em] text-rose-200 transition-colors hover:bg-rose-400/10 sm:self-auto"
            >
              Inspect service
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      ) : null}

      <section id="services" className="mt-16 scroll-mt-24">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Service catalog</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
              The fleet, right now.
            </h2>
          </div>
          <p className="max-w-sm text-xs leading-5 text-fog-400 sm:text-right">
            Filter by state. Every card opens uptime history, deploy logs, and
            incident response.
          </p>
        </div>

        <div className="mt-6">
          <ServiceGrid services={summaries} />
        </div>
      </section>

      <section className="mt-16 grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="panel p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Shipping</p>
              <h2 className="mt-1.5 text-base font-medium tracking-[-0.01em] text-white">
                Recent production deploys
              </h2>
            </div>
            <span className="chip">{weeklyDeploys} this week</span>
          </div>

          <ol className="mt-5 divide-y divide-white/[0.055]">
            {recentDeployments.map(({ service, deployment }) => (
              <li key={deployment.id}>
                <Link
                  href={`/services/${service.slug}#deployments`}
                  className="focus-ring group -mx-2 flex items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-white/[0.025]"
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset",
                      getServiceAccent(service.slug),
                    )}
                  >
                    <ServiceGlyph
                      slug={service.slug}
                      className="h-4 w-4"
                    />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-fog-100">
                        {service.name}
                      </span>
                      <span className="font-mono text-[9px] text-fog-400">
                        {deployment.version}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-fog-400">
                      {deployment.summary}
                    </p>
                  </div>

                  <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.08em] text-fog-400">
                    {timeAgo(deployment.deployedAt, SNAPSHOT_AT)}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>

        <div className="panel p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Response</p>
              <h2 className="mt-1.5 text-base font-medium tracking-[-0.01em] text-white">
                Open incidents
              </h2>
            </div>
            <span className="chip">{openIncidents.length} open</span>
          </div>

          <div className="mt-4 divide-y divide-white/[0.055]">
            {openIncidents.map(({ service, incident }) => (
              <Link
                key={incident.id}
                href={`/services/${service.slug}#incidents`}
                className="focus-ring group flex items-start gap-3 py-3.5"
              >
                <span
                  className={cn(
                    "mt-0.5 inline-flex shrink-0 rounded border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em]",
                    incident.severity === "sev1"
                      ? "border-rose-400/25 bg-rose-400/[0.08] text-rose-300"
                      : incident.severity === "sev2"
                        ? "border-amber-400/25 bg-amber-400/[0.06] text-amber-300"
                        : "border-sky-400/20 bg-sky-400/[0.05] text-sky-300",
                  )}
                >
                  {incident.severity.toUpperCase()}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium leading-5 text-fog-100 transition-colors group-hover:text-white">
                    {incident.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-fog-400">
                    {service.name} · {incident.status} ·{" "}
                    {timeAgo(incident.startedAt, SNAPSHOT_AT)}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className="mt-0.5 text-fog-400 transition-transform group-hover:translate-x-0.5 group-hover:text-fog-200"
                >
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
