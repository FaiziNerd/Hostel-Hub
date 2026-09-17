# Deploy — Islamabad beta (Phase 4)

Target layout:

| Piece | Provider | Notes |
|-------|----------|--------|
| Web | **Vercel** | Next.js app (`apps/web`) |
| API | **Railway** or **Render** | Docker image from `apps/api/Dockerfile` |
| DB | **PostGIS 16** | Railway plugin / Docker `postgis/postgis:16-3.4` / Neon+PostGIS / Supabase |
| Photos | **S3-compatible** (Cloudflare R2 recommended) | `STORAGE_DRIVER=s3` |
| Cache | **Redis** (Upstash / Railway Redis / Render Key-Value) | `CACHE_DRIVER=redis`, `REDIS_URL` (optional in dev; falls back to noop) |
| Errors | **Sentry** | Optional `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN` |

## 1. Database (PostGIS)

Create a Postgres 16 instance with PostGIS enabled, then set:

```text
DATABASE_URL=postgresql://USER:PASS@HOST:5432/hostel_hub?schema=public
```

On first API boot, `prisma migrate deploy` runs automatically in the container.

Seed once after migrate (from a laptop with `DATABASE_URL` pointed at prod):

```bash
npm run db:seed -w @hostel-hub/api
```

Keep Islamabad `launch_status=beta` until ≥10 **verified** listings (see `docs/outreach-islamabad.md`).

## 2. Object storage (R2 / S3)

Create a public bucket (or public CDN URL in front of a private bucket).

API env:

```text
STORAGE_DRIVER=s3
S3_BUCKET=hostel-hub
S3_REGION=auto
S3_ENDPOINT=https://<accountid>.r2.cloudflarestorage.com
S3_ACCESS_KEY_ID=...
S3_SECRET_ACCESS_KEY=...
S3_PUBLIC_URL=https://images.yourdomain.com
```

Local/dev can keep `STORAGE_DRIVER=local` and optional `PUBLIC_BASE_URL=http://localhost:3001`.

## 3. Cache (Redis)

Set API env:

```text
CACHE_DRIVER=redis
REDIS_URL=redis://default:password@host:port
```

Local development defaults to `CACHE_DRIVER=noop` if Redis is not configured. The API automatically degrades to database queries if Redis is offline or encounters connection failures.

## 4. API — Railway

1. New project → Deploy from GitHub (`FaiziNerd/Hostel-Hub`)
2. Railway reads `railway.toml` → builds `apps/api/Dockerfile`
3. Attach PostGIS (or paste `DATABASE_URL`)
4. Set secrets from `.env.example` (JWT, admin, CORS, storage, Sentry)
5. Set `PUBLIC_BASE_URL` to the public API URL if using local disk storage
6. Health check: `GET /health`

Or use **Render** with `render.yaml` (same Dockerfile).

## 4. Web — Vercel

1. Import the monorepo
2. **Root Directory:** `apps/web` (uses `apps/web/vercel.json`)
3. Env:
   - `NEXT_PUBLIC_API_URL=https://<api-host>/api/v1`
   - `NEXT_PUBLIC_SITE_URL=https://<web-host>`
   - `NEXT_PUBLIC_SENTRY_DSN=` (optional)
4. Deploy

Then set API `CORS_ORIGIN` to the Vercel URL (comma-separated if preview + prod).

## 5. Sentry

1. Create a Sentry project (Node) → set `SENTRY_DSN` on the API
2. Create a Sentry project (React/Next) → set `NEXT_PUBLIC_SENTRY_DSN` on Vercel

No DSN = Sentry stays off (local default).

Set Vercel `NEXT_PUBLIC_SITE_URL` to the production origin so sitemap/robots are absolute.

Configs in repo (do not ship live until secrets exist):

- `apps/web/vercel.json` — Next install/build from the monorepo root
- `railway.toml` — API Dockerfile + `/health`
- `render.yaml` — API Docker blueprint; secrets stay `sync: false`
- `apps/api/Dockerfile` — migrate then `node dist/server.js`

## 6. Islamabad beta gate

- [ ] API + web live on HTTPS
- [ ] PostGIS migrated + seeded
- [ ] R2/S3 uploads working from `/owner`
- [ ] Sentry receiving a test event (optional but recommended)
- [ ] ≥10 verified ISB listings before loud marketing
- [ ] Fill monthly infra cost notes once invoices exist

## Local prod-shaped smoke

```bash
docker compose up -d
# point apps/api/.env at compose DB, STORAGE_DRIVER=local
npm run build -w @hostel-hub/shared
npm run build -w @hostel-hub/api
npm run start -w @hostel-hub/api
```

## Analytics retention (90 days)

Raw page views and inquiries are intentionally short-lived. Schedule this command daily (for
example, `0 3 * * *` UTC) using a Railway cron service, Render cron job, or equivalent scheduler:

```bash
npm run analytics:purge -- --dry-run
npm run analytics:purge
```

Set `ANALYTICS_RETENTION_DAYS=90` and provide the production `DATABASE_URL`. Always inspect the
dry-run counts before enabling a new production schedule. The live command irreversibly deletes
only pageviews and inquiries older than the cutoff; reports and reviews are not affected. The job
is idempotent, so retries are safe.
