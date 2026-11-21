# Hostel Hub

Location-based hostel discovery for students in Pakistan — Islamabad first, built to expand city-by-city nationwide.

Students browse without an account (map + filters + Call/WhatsApp). Hostel owners manage listings. Admins verify listings and handle reports.

## Stack

- **Web:** Next.js 16, React 19, Tailwind CSS 4
- **API:** Express 5, TypeScript, Prisma 6, PostgreSQL (PostGIS GiST nearby when the extension is present; Haversine fallback otherwise)
- **Contracts:** Zod 4 (`packages/shared`)

## Docs

- [Engineering MVP plan](docs/plan-engineering-mvp.md)
- [GTM / Ops plan](docs/plan-gtm-ops.md)
- [Deploy (Phase 4)](docs/deploy.md)
- [Docs index](docs/README.md)

Product brief inspiration: Hostel Finder PDF (Wasiq Mansoor). Repo: [FaiziNerd/Hostel-Hub](https://github.com/FaiziNerd/Hostel-Hub).

## Quick start

### Prerequisites

- Node.js 22+
- Docker (for PostGIS) — or any PostgreSQL 16+ with PostGIS

### 1. Database

```bash
docker compose up -d
```

### 2. Install & env

```bash
npm install
cp .env.example apps/api/.env
cp .env.example apps/web/.env.local
# Edit NEXT_PUBLIC_API_URL in apps/web/.env.local if needed
```

### 3. Migrate & seed

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 4. Run

```bash
npm run dev:api   # http://localhost:3001
npm run dev:web   # http://localhost:3000
```

API base: `http://localhost:3001/api/v1`

Useful operations:

```bash
npm run db:activate -- <city-slug> beta
npm run analytics:purge -- --dry-run
```

## Deploy (Islamabad beta)

**Click-by-click:** [docs/deploy.md](docs/deploy.md) (start at “Step-by-step”). Remaining ops: **[docs/pending.md](docs/pending.md)**.

Local production builds currently pass (`typecheck`, `lint`, `npm run build`, API unit tests). Live HTTPS still needs your cloud accounts.

### What you provision

| Piece | Provider | Repo config |
|-------|----------|-------------|
| Web | Vercel | Root directory **`apps/web`** → `apps/web/vercel.json` |
| API | Railway (or Render) | `railway.toml` / `render.yaml` → `apps/api/Dockerfile` |
| DB | PostGIS 16 | Railway plugin, Docker `postgis/postgis:16-3.4`, Neon/Supabase with PostGIS |
| Photos | Cloudflare R2 (or S3) | `STORAGE_DRIVER=s3` |
| Cache | Redis (optional) | `CACHE_DRIVER=redis` + `REDIS_URL`; otherwise `noop` |
| Errors | Sentry (optional) | `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN` |

### Order

1. Create PostGIS. Copy `DATABASE_URL` (`sslmode=require` if the host requires TLS).
2. Create an R2 bucket + API token. Note public/CDN host.
3. Deploy the **API** from GitHub. Railway uses the Dockerfile; first boot runs `prisma migrate deploy`.
4. Set API env (boot **fails** if these are missing or invalid — see below).
5. From your laptop, seed once: `DATABASE_URL=<prod> npm run db:seed -w @hostel-hub/api`
6. Deploy **web** on Vercel (`apps/web`). Set `NEXT_PUBLIC_API_URL` to `https://<api-host>/api/v1`.
7. Set API `CORS_ORIGIN` to the Vercel origin (comma-separated for preview + prod).
8. Smoke: `GET https://<api>/health`, Discover loads listings, `/owner` photo upload hits R2.

### API env (production)

Required at process start (`apps/api/src/config/env.ts`):

- `DATABASE_URL`
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (**≥32 characters** each)
- `ADMIN_EMAIL` (valid email) and `ADMIN_PASSWORD` (**≥8 characters**) — required even after seed
- `NODE_ENV=production`
- `CORS_ORIGIN` = Vercel URL(s)
- If `STORAGE_DRIVER=s3`: `S3_BUCKET`, `S3_ENDPOINT`, keys, and `S3_PUBLIC_URL` (boot throws without bucket + public URL)

Recommended: `CACHE_DRIVER=redis` + `REDIS_URL`, `ANALYTICS_RETENTION_DAYS=90`, `SENTRY_DSN`.
`TRUST_PROXY` defaults to `1` in production, which fits Railway and Render. If the host adds another proxy layer (e.g. Cloudflare in front), raise it, or every visitor shares one rate-limit bucket.  
If photos stay on disk (not recommended on Railway), set `PUBLIC_BASE_URL` to the public API origin.

### Web env (Vercel)

- `NEXT_PUBLIC_API_URL=https://<api-host>/api/v1` (must include `/api/v1`)
- `NEXT_PUBLIC_SITE_URL=https://<web-host>` (sitemap/robots)
- `NEXT_PUBLIC_CDN_HOST=<r2-or-cdn-hostname>` **without** `https://` — required for `next/image` to load R2 photos
- Rebuild after changing any `NEXT_PUBLIC_*` variable

### Do not skip

- Keep Islamabad `beta` until ≥10 **real** verified listings.
- Change seed admin password (`Admin123!ChangeMe`) before the site is public.
- Schedule `npm run analytics:purge` daily in prod (see `docs/deploy.md`).

## Remaining (not more student/owner/admin features)

Product MVP code is in place. Left:

1. **Live HTTPS** — this section (accounts + env + seed + smoke).
2. **Real Islamabad listings** — replace demo seed; outreach near NUST, FAST, QAU, Bahria, CUST ([docs/outreach-islamabad.md](docs/outreach-islamabad.md)).
3. **Other cities live** — Lahore / Karachi / Rawalpindi have demo data + SEO; do not `npm run db:activate -- <slug> live` until that city has a real listing floor.

Not MVP: paid featured listings, Urdu UI, ClamAV, Stripe/bookings, Nest/K8s.

## License

MIT
