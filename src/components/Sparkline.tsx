import type { ServiceStatus } from "@/data/services";
import { cn } from "@/lib/format";

const STATUS_COLOR: Record<ServiceStatus, string> = {
  healthy: "#34d399",
  degraded: "#fbbf24",
  incident: "#fb7185",
};

interface SparklineProps {
  values: number[];
  status: ServiceStatus;
  /** Stable, unique id used to scope the SVG gradient. */
  id: string;
  className?: string;
}

function buildPoints(values: number[]): {
  line: string;
  area: string;
  lastY: number;
  first: number;
  last: number;
} {
  const width = 160;
  const height = 44;
  const padding = 4;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(1, max - min);
  const denominator = Math.max(1, values.length - 1);

  const coordinates = values.map((value, index) => ({
    x: (index / denominator) * width,
    y: padding + (1 - (value - min) / range) * (height - padding * 2),
  }));

  const line = coordinates
    .map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`)
    .join(" ");
  const lastY = coordinates[coordinates.length - 1]?.y ?? height / 2;

  return {
    line,
    area: `${line} L${width},${height} L0,${height} Z`,
    lastY,
    first: values[0] ?? 0,
    last: values[values.length - 1] ?? 0,
  };
}

export function Sparkline({ values, status, id, className }: SparklineProps) {
  if (values.length < 2) return null;

  const color = STATUS_COLOR[status];
  const { line, area, lastY, first, last } = buildPoints(values);
  const gradientId = `${id}-sparkline-fill`;

  return (
    <svg
      viewBox="0 0 160 44"
      preserveAspectRatio="none"
      role="img"
      aria-label={`24-hour p95 latency trend: ${Math.round(first)} to ${Math.round(last)} milliseconds`}
      className={cn("overflow-visible", className)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.24" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradientId})`} />
      <line
        x1="0"
        x2="160"
        y1={lastY}
        y2={lastY}
        stroke={color}
        strokeOpacity="0.18"
        strokeDasharray="2 4"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
