# tilt

Internal deployment and service status dashboard for the Tilt platform team.

A dark-mode fleet overview for six production services, with per-service uptime history, deployment logs, and incident timelines. Everything is backed by typed, deterministic mock data — no database, API keys, or external services required.

## Stack

- Next.js 15 (App Router) with TypeScript
- Tailwind CSS 3
- React 19
- In-memory service catalog in `src/data/services.ts`

## Getting started

```bash
nvm use            # reads .nvmrc (Node 20.18.0)
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> Node 20 is pinned for this project. Newer local Node versions generally work but will emit an `EBADENGINE` warning during install.

## Routes

| Route                | Description                                                  |
| -------------------- | ------------------------------------------------------------ |
| `/`                  | Fleet dashboard with client-side status filtering            |
| `/services/[slug]`   | Uptime, deploy history, regional health, incident timeline   |
| `/api/health`        | JSON health response used by uptime checks                   |

Example health response:

```json
{
  "status": "ok",
  "nodeVersion": "v20.18.0",
  "environment": "production",
  "timestamp": "2026-11-28T14:42:00.000Z"
}
```

## Scripts

| Script              | Description                                    |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Start the development server                    |
| `npm run build`     | Create a production build                       |
| `npm run start`     | Serve the production build                      |
| `npm run build:prod`| Legacy production build entry point             |
| `npm run typecheck` | Run the TypeScript compiler without emitting    |

## Project structure

```text
.
├── public/
│   └── logo.svg
├── src/
│   ├── app/
│   │   ├── api/health/route.ts
│   │   ├── services/[slug]/page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── DeploymentLog.tsx
│   │   ├── Footer.tsx
│   │   ├── IncidentTimeline.tsx
│   │   ├── Navbar.tsx
│   │   ├── ServiceCard.tsx
│   │   ├── ServiceGrid.tsx
│   │   ├── ServiceIcon.tsx
│   │   ├── Sparkline.tsx
│   │   ├── StatusBadge.tsx
│   │   └── UptimeHistory.tsx
│   ├── data/
│   │   └── services.ts
│   └── lib/
│       ├── format.ts
│       └── status.ts
├── .nvmrc
├── next.config.mjs
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── vercel.json
```

## Mock data

`src/data/services.ts` is the single source of truth:

- Six services: Auth API, Billing Worker, Webhook Relay, Search Indexer, Media Pipeline, Notification Bus
- 60 days of daily uptime per service
- Recent production/staging deployments with commit metadata
- Open and resolved incidents with update history
- Regional latency and health

`SNAPSHOT_AT` is a fixed timestamp so server and client render identical relative times. Update it to refresh the demo snapshot.

## Assets

The navbar and footer load `/logo.svg` directly from `public/`. There are no external image, font, or icon CDN requests.

## Notes

- No environment variables are required.
- All customer, deployment, and incident data is fictional.
- The app is intentionally self-contained so it can run offline after `npm install`.
