import type { ServiceStatus } from "@/data/services";

interface StatusConfig {
  label: string;
  summary: string;
  dot: string;
  text: string;
  badge: string;
  subtleBorder: string;
  pulse: boolean;
}

export const STATUS_CONFIG: Record<ServiceStatus, StatusConfig> = {
  healthy: {
    label: "Healthy",
    summary: "Operating normally",
    dot: "bg-emerald-400",
    text: "text-emerald-300",
    badge: "border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-300",
    subtleBorder: "border-emerald-400/20",
    pulse: false,
  },
  degraded: {
    label: "Degraded",
    summary: "Reduced performance",
    dot: "bg-amber-400",
    text: "text-amber-300",
    badge: "border-amber-400/20 bg-amber-400/[0.07] text-amber-300",
    subtleBorder: "border-amber-400/20",
    pulse: true,
  },
  incident: {
    label: "Incident",
    summary: "Customer impact in progress",
    dot: "bg-rose-400",
    text: "text-rose-300",
    badge: "border-rose-400/20 bg-rose-400/[0.08] text-rose-300",
    subtleBorder: "border-rose-400/20",
    pulse: true,
  },
};

export const SERVICE_STATUSES: ServiceStatus[] = [
  "healthy",
  "degraded",
  "incident",
];
