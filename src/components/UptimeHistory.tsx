import type { UptimeDay } from "@/data/services";
import { formatShortDate, formatUptime, cn } from "@/lib/format";

interface UptimeHistoryProps {
  history: UptimeDay[];
  slo: number;
  uptime30d: number;
}

function uptimeColor(uptime: number, slo: number): string {
  if (uptime >= slo) return "bg-emerald-400/80 hover:bg-emerald-300";
  if (uptime >= slo - 0.5) return "bg-amber-400/80 hover:bg-amber-300";
  return "bg-rose-400/80 hover:bg-rose-300";
}

export function UptimeHistory({
  history,
  slo,
  uptime30d,
}: UptimeHistoryProps) {
  const firstDay = history[0];
  const midpoint = history[Math.floor(history.length / 2)];
  const belowTarget = uptime30d < slo;
  const healthyDays = history.filter((day) => day.uptime >= slo).length;

  return (
    <section className="panel p-5 sm:p-6" aria-labelledby="uptime-heading">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Reliability</p>
          <h2
            id="uptime-heading"
            className="mt-1.5 text-base font-medium tracking-[-0.01em] text-white"
          >
            Uptime history
          </h2>
        </div>
        <div className="text-right">
          <p className="font-mono text-xl font-medium tracking-[-0.03em] text-white">
            {formatUptime(uptime30d)}
          </p>
          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-fog-400">
            30-day uptime
          </p>
        </div>
      </div>

      <div
        className="mt-7 flex h-16 items-end gap-[3px]"
        role="img"
        aria-label={`Daily uptime over the last ${history.length} days`}
      >
        {history.map((day) => (
          <div
            key={day.date}
            className={cn(
              "h-full flex-1 origin-bottom rounded-[2px] transition-all duration-150 hover:scale-y-105",
              uptimeColor(day.uptime, slo),
            )}
            title={`${formatShortDate(day.date)} · ${formatUptime(day.uptime)} uptime`}
          />
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.1em] text-fog-400">
        <span>{firstDay ? formatShortDate(firstDay.date) : ""}</span>
        <span>{midpoint ? formatShortDate(midpoint.date) : ""}</span>
        <span>Today</span>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.055] pt-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[9px] uppercase tracking-[0.1em] text-fog-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            At SLO
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Near SLO
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
            Below SLO
          </span>
        </div>
        <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-fog-400">
          SLO {formatUptime(slo)} ·{" "}
          <span className={belowTarget ? "text-rose-300" : "text-emerald-300"}>
            {belowTarget ? "off target" : `${healthyDays}/${history.length} days met`}
          </span>
        </p>
      </div>
    </section>
  );
}
