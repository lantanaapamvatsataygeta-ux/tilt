export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const integerFormat = new Intl.NumberFormat("en-US");

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

/** "Nov 28" in UTC. */
export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

/** "Nov 28, 2026" in UTC. */
export function formatLongDate(iso: string): string {
  const date = new Date(iso);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

/** "14:42" in UTC. */
export function formatTimeUtc(iso: string): string {
  const date = new Date(iso);
  return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
}

/** "Nov 28 · 14:42 UTC" */
export function formatTimestamp(iso: string): string {
  return `${formatShortDate(iso)} · ${formatTimeUtc(iso)} UTC`;
}

/** Relative time from a fixed reference instant, e.g. "5h ago". */
export function timeAgo(iso: string, referenceIso: string): string {
  const deltaMs = Math.max(0, Date.parse(referenceIso) - Date.parse(iso));
  const minutes = Math.floor(deltaMs / 60_000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;

  return formatShortDate(iso);
}

/** "38m", "6h 12m", "2d 4h" between two instants. */
export function formatElapsed(startIso: string, endIso: string): string {
  const deltaMs = Math.max(0, Date.parse(endIso) - Date.parse(startIso));
  const minutes = Math.max(1, Math.round(deltaMs / 60_000));

  if (minutes < 60) return `${minutes}m`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (hours < 24) {
    return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  }

  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  return remainingHours ? `${days}d ${remainingHours}h` : `${days}d`;
}

/** "3m 38s" */
export function formatBuildDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return minutes ? `${minutes}m ${remainingSeconds}s` : `${remainingSeconds}s`;
}

export function formatLatency(milliseconds: number): string {
  return `${integerFormat.format(milliseconds)} ms`;
}

export function formatCompactNumber(value: number): string {
  if (value < 1_000) return integerFormat.format(value);

  const compact = value / 1_000;
  const formatted = Number.isInteger(compact)
    ? compact.toString()
    : compact.toFixed(1).replace(/\.0$/, "");

  return `${formatted}k`;
}

export function formatUptime(value: number): string {
  const formatted = value
    .toFixed(3)
    .replace(/0+$/, "")
    .replace(/\.$/, "");
  return `${formatted}%`;
}

export function formatErrorRate(value: number): string {
  const formatted = value < 1 ? value.toFixed(2) : value.toFixed(1);
  return `${formatted}%`;
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .slice(0, 2)
    .join("");
}
