# tilt-ops-check

Synthetic Next.js 15 (App Router) service-status dashboard used as a deploy/ops exercise. All data is fictional and deterministic: no database, API keys, paid services, or personal data.

## Requirements

- Node.js 26.x (`.nvmrc`)
- npm

```bash
npm install
npm run dev
```

## Routes

| Route              | Description                                       |
| ------------------ | ------------------------------------------------- |
| `/`                | Fleet dashboard                                   |
| `/services/[slug]` | Per-service detail page                           |
| `/app/[...slug]`   | App section; renders the joined slug path         |
| `/api/health`      | JSON health check                                 |
| `/banner.txt`      | Static file from `public/`                        |

Expected health response:

```json
{ "ok": true, "runtime": "v26.x.x", "envLabel": "production" }
```

## Environment variables

| Name            | Used by       | Expected values                        |
| --------------- | ------------- | -------------------------------------- |
| `APP_ENV_LABEL` | `/api/health` | `development`, `preview`, `production` |

See `.env.example`. If the variable is missing, `envLabel` is `"unset"`.

## Checks

```bash
curl -i https://<deployment>/api/health
curl -i https://<deployment>/app/overview
curl -i https://<deployment>/banner.txt
```
