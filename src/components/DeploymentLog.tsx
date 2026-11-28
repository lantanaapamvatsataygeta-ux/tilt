import type {
  Deployment,
  DeploymentStatus,
} from "@/data/services";
import {
  cn,
  formatBuildDuration,
  formatTimestamp,
  getInitials,
  timeAgo,
} from "@/lib/format";

interface DeploymentLogProps {
  deployments: Deployment[];
  nowIso: string;
}

const DEPLOYMENT_STATUS: Record<
  DeploymentStatus,
  { label: string; badge: string; marker: string }
> = {
  succeeded: {
    label: "Succeeded",
    badge: "border-emerald-400/20 bg-emerald-400/[0.06] text-emerald-300",
    marker: "border-emerald-400/25 bg-emerald-400/[0.08] text-emerald-300",
  },
  rolled_back: {
    label: "Rolled back",
    badge: "border-rose-400/20 bg-rose-400/[0.06] text-rose-300",
    marker: "border-rose-400/25 bg-rose-400/[0.08] text-rose-300",
  },
  in_progress: {
    label: "In progress",
    badge: "border-amber-400/20 bg-amber-400/[0.06] text-amber-300",
    marker: "border-amber-400/25 bg-amber-400/[0.08] text-amber-300",
  },
};

function DeploymentIcon({ status }: { status: DeploymentStatus }) {
  if (status === "rolled_back") {
    return (
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
        <path
          d="M3 6.5h6.5A3.5 3.5 0 0 1 13 10v.5M3 6.5 5.5 4M3 6.5l2.5 2.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
      <path
        d="m3.5 8.5 3 3L12.5 5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DeploymentLog({ deployments, nowIso }: DeploymentLogProps) {
  return (
    <section
      id="deployments"
      className="panel scroll-mt-24 p-5 sm:p-6"
      aria-labelledby="deployments-heading"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Release history</p>
          <h2
            id="deployments-heading"
            className="mt-1.5 text-base font-medium tracking-[-0.01em] text-white"
          >
            Deployment log
          </h2>
        </div>
        <span className="chip">{deployments.length} recent</span>
      </div>

      <ol className="mt-6 divide-y divide-white/[0.055]">
        {deployments.map((deployment) => {
          const status = DEPLOYMENT_STATUS[deployment.status];

          return (
            <li key={deployment.id} className="py-5 first:pt-0 last:pb-0">
              <div className="flex gap-3.5">
                <span
                  className={cn(
                    "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border",
                    status.marker,
                  )}
                >
                  <DeploymentIcon status={deployment.status} />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                    <span className="font-mono text-sm font-medium text-white">
                      {deployment.version}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em]",
                        status.badge,
                      )}
                    >
                      <span className="h-1 w-1 rounded-full bg-current" />
                      {status.label}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-fog-400">
                      {deployment.environment}
                    </span>
                    <span className="font-mono text-[9px] text-fog-400">
                      #{deployment.commit}
                    </span>
                  </div>

                  <p className="mt-2 text-[13px] leading-5 text-fog-200">
                    {deployment.summary}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[9px] uppercase tracking-[0.08em] text-fog-400">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/[0.04] text-[7px] tracking-normal text-fog-300">
                        {getInitials(deployment.author)}
                      </span>
                      {deployment.author}
                    </span>
                    <span className="h-2.5 w-px bg-white/10" />
                    <span>{formatBuildDuration(deployment.durationSeconds)}</span>
                    <span className="h-2.5 w-px bg-white/10" />
                    <time
                      dateTime={deployment.deployedAt}
                      title={formatTimestamp(deployment.deployedAt)}
                    >
                      {timeAgo(deployment.deployedAt, nowIso)}
                    </time>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
