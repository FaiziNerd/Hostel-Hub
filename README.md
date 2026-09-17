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

See **[docs/deploy.md](docs/deploy.md)** for Vercel (web) + Railway/Render (API) + PostGIS + R2/S3 + Sentry.

Configs in repo:

- `apps/api/Dockerfile` + `railway.toml` / `render.yaml`
- `apps/web/vercel.json` (set Vercel root to `apps/web`)
- `infra/postgis/Dockerfile` for a pinned PostGIS image

## License

MIT
