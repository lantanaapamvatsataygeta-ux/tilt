import type {
  Incident,
  IncidentSeverity,
  IncidentStatus,
} from "@/data/services";
import {
  cn,
  formatElapsed,
  formatTimestamp,
  timeAgo,
} from "@/lib/format";

interface IncidentTimelineProps {
  incidents: Incident[];
  nowIso: string;
}

const SEVERITY_STYLES: Record<IncidentSeverity, string> = {
  sev1: "border-rose-400/25 bg-rose-400/[0.08] text-rose-300",
  sev2: "border-amber-400/25 bg-amber-400/[0.06] text-amber-300",
  sev3: "border-sky-400/20 bg-sky-400/[0.05] text-sky-300",
};

const STATUS_LABELS: Record<IncidentStatus, string> = {
  investigating: "Investigating",
  monitoring: "Monitoring",
  resolved: "Resolved",
};

const STATUS_STYLES: Record<IncidentStatus, string> = {
  investigating: "text-rose-300",
  monitoring: "text-amber-300",
  resolved: "text-emerald-300",
};

export function IncidentTimeline({
  incidents,
  nowIso,
}: IncidentTimelineProps) {
  const openCount = incidents.filter(
    (incident) => incident.status !== "resolved",
  ).length;

  return (
    <section
      id="incidents"
      className="panel scroll-mt-24 p-5 sm:p-6"
      aria-labelledby="incidents-heading"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Response</p>
          <h2
            id="incidents-heading"
            className="mt-1.5 text-base font-medium tracking-[-0.01em] text-white"
          >
            Incident timeline
          </h2>
        </div>
        <span className="chip">
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              openCount ? "bg-rose-400" : "bg-emerald-400",
            )}
          />
          {openCount ? `${openCount} open` : "Clear"}
        </span>
      </div>

      {incidents.length === 0 ? (
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.03] px-4 py-4">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] text-emerald-300">
            <svg
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="h-3.5 w-3.5"
            >
              <path
                d="m3.5 8.5 3 3L12.5 5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <p className="text-xs text-fog-300">
            No incidents recorded in the last 60 days.
          </p>
        </div>
      ) : (
        <ol className="mt-6">
          {incidents.map((incident, index) => {
            const isOpen = incident.status !== "resolved";
            const lastUpdate = incident.updates[0];

            return (
              <li
                key={incident.id}
                className="relative pb-8 pl-7 last:pb-0"
              >
                {index < incidents.length - 1 ? (
                  <span
                    className="absolute left-[8px] top-6 h-[calc(100%-1rem)] w-px bg-white/[0.07]"
                    aria-hidden="true"
                  />
                ) : null}

                <span
                  className={cn(
                    "absolute left-0 top-1 flex h-[17px] w-[17px] items-center justify-center rounded-full border bg-ink-950",
                    isOpen ? "border-rose-400/35" : "border-white/10",
                  )}
                  aria-hidden="true"
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      isOpen
                        ? "animate-soft-pulse bg-rose-400"
                        : "bg-emerald-400/80",
                    )}
                  />
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em]",
                      SEVERITY_STYLES[incident.severity],
                    )}
                  >
                    {incident.severity.toUpperCase()}
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[9px] uppercase tracking-[0.12em]",
                      STATUS_STYLES[incident.status],
                    )}
                  >
                    {STATUS_LABELS[incident.status]}
                  </span>
                  <span className="font-mono text-[9px] text-fog-400">
                    {incident.resolvedAt
                      ? `Resolved in ${formatElapsed(incident.startedAt, incident.resolvedAt)}`
                      : `Open for ${formatElapsed(incident.startedAt, nowIso)}`}
                  </span>
                </div>

                <h3 className="mt-2 text-[13px] font-medium leading-5 text-white">
                  {incident.title}
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-fog-300">
                  {incident.summary}
                </p>

                <div className="mt-2 font-mono text-[9px] uppercase tracking-[0.08em] text-fog-400">
                  <time dateTime={incident.startedAt}>
                    {formatTimestamp(incident.startedAt)}
                  </time>
                  <span className="mx-1.5">→</span>
                  {incident.resolvedAt ? (
                    <time dateTime={incident.resolvedAt}>
                      {formatTimestamp(incident.resolvedAt)}
                    </time>
                  ) : (
                    <span className="text-rose-300/80">Ongoing</span>
                  )}
                </div>

                <div className="mt-3 rounded-lg border border-white/[0.055] bg-white/[0.02] px-3 py-2.5">
                  <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-fog-400">
                    Latest update
                    {lastUpdate
                      ? ` · ${timeAgo(lastUpdate.at, nowIso)}`
                      : null}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-fog-200">
                    {incident.latestUpdate}
                  </p>

                  <details className="group mt-2.5">
                    <summary className="flex cursor-pointer list-none items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-fog-400 transition-colors hover:text-fog-200 [&::-webkit-details-marker]:hidden">
                      <svg
                        viewBox="0 0 12 12"
                        fill="none"
                        aria-hidden="true"
                        className="h-2.5 w-2.5 transition-transform group-open:rotate-90"
                      >
                        <path
                          d="m4.5 2.5 3.5 3.5-3.5 3.5"
                          stroke="currentColor"
                          strokeWidth="1.3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Update history ({incident.updates.length})
                    </summary>

                    <div className="mt-3 space-y-3 border-l border-white/[0.08] pl-3">
                      {incident.updates.map((update) => (
                        <div key={`${incident.id}-${update.at}`}>
                          <div className="flex flex-wrap items-center gap-2 font-mono text-[9px] text-fog-400">
                            <span className="text-fog-300">{update.author}</span>
                            <span>{timeAgo(update.at, nowIso)}</span>
                          </div>
                          <p className="mt-0.5 text-[11px] leading-5 text-fog-300">
                            {update.note}
                          </p>
                        </div>
                      ))}
                    </div>
                  </details>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
