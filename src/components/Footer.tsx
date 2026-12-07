import Link from "next/link";

import { SNAPSHOT_AT } from "@/data/services";
import { formatTimestamp } from "@/lib/format";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-center gap-3">
          <img
            src="/logo.svg"
            alt=""
            width={22}
            height={22}
            className="h-[22px] w-[22px] opacity-80"
          />
          <p className="text-xs text-fog-400">
            Tilt Platform · Internal status dashboard
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.1em] text-fog-400">
          <span>Snapshot {formatTimestamp(SNAPSHOT_AT)}</span>
          <span className="hidden h-3 w-px bg-white/10 sm:block" />
          <Link
            href="/api/health"
            className="focus-ring rounded transition-colors hover:text-fog-100"
          >
            /api/health
          </Link>
          <span className="hidden h-3 w-px bg-white/10 sm:block" />
          <a
            href="/banner.txt"
            className="focus-ring rounded transition-colors hover:text-fog-100"
          >
            /banner.txt
          </a>
          <span className="hidden h-3 w-px bg-white/10 sm:block" />
          <span>No customer data</span>
        </div>
      </div>
    </footer>
  );
}
