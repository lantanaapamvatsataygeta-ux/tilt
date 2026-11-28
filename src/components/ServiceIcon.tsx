interface ServiceGlyphProps {
  slug: string;
  className?: string;
}

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function Glyph({ slug }: { slug: string }) {
  switch (slug) {
    case "auth-api":
      return (
        <>
          <path d="M12 3.2 19 6v5.1c0 4.2-2.8 7.5-7 8.9-4.2-1.4-7-4.7-7-8.9V6l7-2.8Z" />
          <circle cx="12" cy="10.4" r="1.8" />
          <path d="M12 12.2v3.2" />
        </>
      );
    case "billing-worker":
      return (
        <>
          <path d="M6.2 3.8h9.6a2 2 0 0 1 2 2v14.4l-2.4-1.5-2.3 1.5-2.3-1.5-2.2 1.5V5.8a2 2 0 0 1 2-2Z" />
          <path d="M9.2 8.4h5.6M9.2 12h5.6M9.2 15.6h3.2" />
        </>
      );
    case "webhook-relay":
      return (
        <>
          <circle cx="12" cy="12" r="2.4" />
          <path d="M7.9 7.9a5.8 5.8 0 0 0 0 8.2M16.1 7.9a5.8 5.8 0 0 1 0 8.2" />
          <path d="M5 5a9.9 9.9 0 0 0 0 14M19 5a9.9 9.9 0 0 1 0 14" />
        </>
      );
    case "search-indexer":
      return (
        <>
          <circle cx="10.8" cy="10.8" r="6.2" />
          <path d="m15.4 15.4 4.4 4.4M8.4 10.8h4.8M10.8 8.4v4.8" />
        </>
      );
    case "media-pipeline":
      return (
        <>
          <rect x="3.5" y="5" width="17" height="14" rx="3" />
          <path d="m10.2 9.4 4.8 2.6-4.8 2.6V9.4Z" />
        </>
      );
    case "notification-bus":
      return (
        <>
          <path d="M18 9.2a6 6 0 0 0-12 0c0 4.7-1.9 5.9-1.9 5.9h15.8s-1.9-1.2-1.9-5.9Z" />
          <path d="M10.2 19a2.1 2.1 0 0 0 3.6 0" />
        </>
      );
    default:
      return (
        <>
          <path d="M3.5 12h4l2.2-5.4 4.4 10.8 2.2-4.4h4.2" />
          <circle cx="12" cy="12" r="9" opacity="0.35" />
        </>
      );
  }
}

export function ServiceGlyph({ slug, className }: ServiceGlyphProps) {
  return (
    <svg {...iconProps} className={className}>
      <Glyph slug={slug} />
    </svg>
  );
}

export const SERVICE_ACCENT: Record<string, string> = {
  "auth-api": "bg-emerald-400/10 text-emerald-300 ring-emerald-400/20",
  "billing-worker": "bg-amber-400/10 text-amber-300 ring-amber-400/20",
  "webhook-relay": "bg-rose-400/10 text-rose-300 ring-rose-400/20",
  "search-indexer": "bg-cyan-400/10 text-cyan-300 ring-cyan-400/20",
  "media-pipeline": "bg-violet-400/10 text-violet-300 ring-violet-400/20",
  "notification-bus": "bg-sky-400/10 text-sky-300 ring-sky-400/20",
};

export function getServiceAccent(slug: string): string {
  return SERVICE_ACCENT[slug] ?? "bg-white/[0.04] text-fog-200 ring-white/10";
}
