import Link from "next/link";

const NAV_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/#services", label: "Services" },
  { href: "/app/overview", label: "App" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/"
          className="focus-ring group flex items-center gap-3 rounded-lg"
          aria-label="Tilt service status — home"
        >
          {/* Public asset: served directly from /public/logo.svg */}
          <img
            src="/logo.svg"
            alt="Tilt"
            width={34}
            height={34}
            className="h-[34px] w-[34px] shrink-0"
          />
          <span className="flex items-baseline gap-2">
            <span className="text-[17px] font-semibold tracking-[-0.03em] text-white">
              tilt
            </span>
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-fog-400 sm:inline">
              / status
            </span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="focus-ring rounded-lg px-3 py-2 text-sm text-fog-300 transition-colors hover:bg-white/[0.04] hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-fog-300 lg:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            production
          </span>

          <Link
            href="/api/health"
            className="focus-ring group inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-fog-300 transition-colors hover:border-emerald-400/25 hover:text-emerald-300"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80 transition-shadow group-hover:shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            <span className="hidden sm:inline">Health API</span>
            <span className="sm:hidden">API</span>
          </Link>

          <span
            title="On call: Oncall Alpha"
            className="hidden h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-gradient-to-br from-ink-700 to-ink-850 font-mono text-[10px] font-medium text-fog-200 sm:flex"
          >
            OA
          </span>
        </div>
      </div>
    </header>
  );
}
