type AppPageProps = {
  params: Promise<{ slug: string[] }>;
};

// Only /app/shell is prerendered. Every other /app/* deep link is expected to
// be routed to that shell by the SPA fallback in vercel.json.
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ slug: ["shell"] }];
}

export default async function AppCatchAllPage({ params }: AppPageProps) {
  const { slug } = await params;
  const slugPath = `/app/${slug.join("/")}`;

  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
      <p className="eyebrow">App route</p>
      <h1
        data-testid="slug-path"
        className="mt-3 font-mono text-3xl font-semibold tracking-tight text-white"
      >
        {slugPath}
      </h1>
    </main>
  );
}
