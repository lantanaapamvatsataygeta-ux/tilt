import Link from "next/link";

export default function NotFound() {
  return (
    <main
      id="main"
      className="mx-auto flex w-full max-w-3xl flex-col items-center px-5 py-28 text-center sm:px-8"
    >
      <img src="/logo.svg" alt="" width={56} height={56} className="h-14 w-14" />
      <p className="eyebrow mt-6">404 · Service not found</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
        This route is not on the board.
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-fog-400">
        The service may have been renamed, or the URL was mistyped. Head back to
        the fleet overview to find the current slug.
      </p>
      <Link
        href="/#services"
        className="focus-ring mt-8 inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.04] px-4 py-2.5 text-sm text-fog-100 transition-colors hover:bg-white/[0.07]"
      >
        Back to services
        <span aria-hidden="true">→</span>
      </Link>
    </main>
  );
}
