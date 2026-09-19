# Deploy — Islamabad beta (Phase 4)

## Free-only path ($0) — do this, not the paid Hobby plans

**Use:** Vercel Hobby (web) + Cloudflare R2 (photos) + Neon free Postgres (database) + Railway Free/Trial **API only** (no Railway Postgres, no Redis, no Sentry).

**Do not:** Railway Hobby $5, extra Railway databases, Redis, Render Starter, paid Sentry.

Railway new accounts: **$5 trial / 30 days**, then **$1/month** credit. Putting Postgres+API+Redis on Railway can burn that. Neon holds the DB for free.

JWT secrets you already generated stay in Notepad only.

---

### Free notepad

```text
S3_BUCKET=hostel-hub
S3_ENDPOINT=https://________.r2.cloudflarestorage.com
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_PUBLIC_URL=https://
NEXT_PUBLIC_CDN_HOST=
DATABASE_URL=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
ADMIN_EMAIL=
ADMIN_PASSWORD=
API_ORIGIN=https://
WEB_ORIGIN=https://
```

`CACHE_DRIVER` will be `noop`. No `REDIS_URL`.

`NEXT_PUBLIC_CDN_HOST` = host only. Example `https://pub-abc.r2.dev` → `pub-abc.r2.dev`.

---

### Free Step A — Cloudflare R2

1. https://dash.cloudflare.com → **R2 Object Storage** (enable if asked).
2. **Create bucket** name `hostel-hub`.
3. Bucket **Settings** → public **r2.dev** URL on.
4. Full URL with `https://` → `S3_PUBLIC_URL`. Host only → `NEXT_PUBLIC_CDN_HOST`.
5. **Manage R2 API Tokens** → Read & Write on `hostel-hub`.
6. Copy Access Key, Secret (once), S3 endpoint `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`.
7. Region later: `auto`.

---

### Free Step B — Neon database (not Railway Postgres)

1. https://console.neon.tech → sign up with GitHub (free).
2. **Create project** — Postgres, region close to you (e.g. Singapore / Frankfurt). Name `hostel-hub`.
3. After create: **Dashboard → Connection string**.
4. Driver: **Prisma** or **copy URI**. Use the **pooled** or direct URI Neon shows; include SSL.
5. It looks like `postgresql://user:pass@ep-xxx.region.aws.neon.tech/neondb?sslmode=require`
6. Paste into Notepad as `DATABASE_URL`.
7. Optional: Neon **SQL Editor** → `CREATE EXTENSION IF NOT EXISTS postgis;` — if it errors, ignore; API has Haversine fallback.

---

### Free Step C — Railway API only

1. https://railway.app → Login with GitHub. Stay on **Free / Trial**. Do not click Hobby $5.
2. **New Project** → **Deploy from GitHub repo** → `FaiziNerd/Hostel-Hub`.
3. Service **Settings**:
   - Dockerfile: `apps/api/Dockerfile`
   - Context: repo **root**, not `apps/api`
4. **Networking → Generate domain** → `API_ORIGIN` e.g. `https://xxxx.up.railway.app` (no slash, no `/api/v1`).
5. **Do not** add PostgreSQL or Redis on this project.
6. API service → **Variables** (replace blanks):

```text
NODE_ENV=production
PORT=3001
DATABASE_URL=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
ADMIN_EMAIL=
ADMIN_PASSWORD=
ADMIN_NAME=Platform Admin
CORS_ORIGIN=https://placeholder.vercel.app
STORAGE_DRIVER=s3
S3_BUCKET=hostel-hub
S3_REGION=auto
S3_ENDPOINT=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_PUBLIC_URL=
CACHE_DRIVER=noop
ANALYTICS_RETENTION_DAYS=90
```

7. Save → logs. Browser: `https://API_ORIGIN/health` (no `/api/v1`).
8. Crash: JWT &lt; 32 chars, bad email, empty S3 bucket/public URL, or bad `DATABASE_URL`.

---

### Free Step D — Seed from laptop

```powershell
cd D:\Hostel-Hub
npm install
$env:DATABASE_URL="paste-neon-DATABASE_URL"
$env:ADMIN_EMAIL="you@email.com"
$env:ADMIN_PASSWORD="same-as-railway"
$env:ADMIN_NAME="Platform Admin"
npm run db:seed -w @hostel-hub/api
```

Do not `db:activate ... live`.

---

### Free Step E — Vercel Hobby

1. https://vercel.com/new → import `FaiziNerd/Hostel-Hub`. Hobby / free. No paid add-ons.
2. **Root Directory** = `apps/web`.
3. Env:

```text
NEXT_PUBLIC_API_URL=https://API_ORIGIN/api/v1
NEXT_PUBLIC_SITE_URL=https://placeholder.vercel.app
NEXT_PUBLIC_CDN_HOST=pub-xxxx.r2.dev
```

4. Deploy → copy site URL → `WEB_ORIGIN`.
5. Set `NEXT_PUBLIC_SITE_URL` to `WEB_ORIGIN` → **Redeploy**.

---

### Free Step F — CORS + test

Railway `CORS_ORIGIN` = `WEB_ORIGIN` (exact, no trailing slash). Restart.

Test: `/health`, Discover listings, `/admin`, `/owner` demo `owner@demo.hostelhub.local` / `DemoOwner123!`, photo URL is R2 not localhost.

---

## Alternate paid-ish / old Railway-Postgres guide (Windows)

Skip this if you are staying $0. The block below still assumes Railway Postgres + optional Redis.

Do **one step at a time**. After each step, paste values into Notepad (not into git). Never commit `.env` or tokens.

**Notepad template — fill as you go:**

```text
ACCOUNT_ID=
S3_BUCKET=hostel-hub
S3_ENDPOINT=https://________.r2.cloudflarestorage.com
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_PUBLIC_URL=https://
NEXT_PUBLIC_CDN_HOST=
DATABASE_URL=
REDIS_URL=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
ADMIN_EMAIL=
ADMIN_PASSWORD=
API_ORIGIN=https://
WEB_ORIGIN=https://
```

`NEXT_PUBLIC_CDN_HOST` = hostname only from `S3_PUBLIC_URL`  
Example: URL `https://pub-abc123.r2.dev` → host `pub-abc123.r2.dev`

---

### Step 0 — Accounts + secrets

1. Browser tabs:
   - https://dash.cloudflare.com (photos)
   - https://railway.app (API + database)
   - https://vercel.com (website) — **Continue with GitHub**, account `FaiziNerd`
2. Credit card: Railway/Vercel hobby often ask later. R2 has a free tier; enable R2 if Cloudflare asks.
3. Open **PowerShell** (not git bash required):

```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Max 256 }) -as [byte[]])
```

4. Run it **twice**. Paste line 1 into `JWT_ACCESS_SECRET`, line 2 into `JWT_REFRESH_SECRET`. Each must be **at least 32 characters**.
5. Choose `ADMIN_EMAIL` (real email you own) and `ADMIN_PASSWORD` (8+ chars, not `Admin123!ChangeMe`).

---

### Step 1 — Cloudflare R2 (photo storage)

1. Login → left sidebar **R2 Object Storage**. If it says enable R2, enable it.
2. **Create bucket**
   - Name: `hostel-hub` (must match `S3_BUCKET` later)
   - Location: default is fine
   - Create
3. Open the bucket → **Settings**
4. **Public access**: enable a **public development URL** (R2.dev) **or** connect a custom domain.
   - Copy the public URL in full, including `https://` → `S3_PUBLIC_URL`
   - Copy **only** the host (no `https://`) → `NEXT_PUBLIC_CDN_HOST`
5. Left sidebar or R2 overview → **Manage R2 API Tokens** → **Create API token**
   - Permissions: **Object Read & Write**
   - Specify bucket: `hostel-hub` (or all buckets if you are testing)
   - Create
6. Copy immediately (secret is shown once):
   - Access Key ID → `S3_ACCESS_KEY_ID`
   - Secret Access Key → `S3_SECRET_ACCESS_KEY`
7. On the same token/bucket page, copy **S3 API** endpoint:  
   `https://<ACCOUNT_ID>.r2.cloudflarestorage.com` → `S3_ENDPOINT`  
   Account ID is also on Cloudflare **Overview** (right sidebar).
8. `S3_REGION` will always be the text `auto`.

---

### Step 2 — Railway project + GitHub API

1. https://railway.app → **Login** with GitHub.
2. **New Project** → **Deploy from GitHub repo**.
3. Authorize Railway if asked. Select **`FaiziNerd/Hostel-Hub`** → **Deploy**.
4. Wait until a service appears. Click it → **Settings**.
5. Confirm build:
   - Builder: **Dockerfile**
   - Dockerfile path: `apps/api/Dockerfile`
   - Root directory / context: repo root (empty or `/`), **not** `apps/api`
6. If Railway used Nixpacks / wrong folder: **Settings → Build** and set the Dockerfile path as above, then **Redeploy**.
7. **Settings → Networking → Generate domain** (if no public URL yet). Copy origin only, e.g. `https://hostel-hub-xxxx.up.railway.app` → `API_ORIGIN` (no trailing slash, no `/api/v1` yet).

The first deploy may **crash** until Step 4 env is set. That is expected.

---

### Step 3 — Railway PostgreSQL

1. Same project canvas → **Create** (or **+ New**) → **Database** → **PostgreSQL**.
2. Wait until it is **Running**.
3. Click the Postgres service → **Variables**.
4. Copy `DATABASE_URL` (starts with `postgresql://` or `postgres://`).
5. If there is no `sslmode` in the URL, add it:
   - If URL has no `?` yet: append `?sslmode=require`
   - If URL already has `?schema=public`: append `&sslmode=require`
6. Paste the final string into Notepad as `DATABASE_URL`.
7. Nearby search: if this Postgres has **no PostGIS**, the API still runs (Haversine). For full PostGIS later you can switch to `postgis/postgis:16-3.4` or Neon/Supabase with the PostGIS extension.

---

### Step 4 — Redis (optional — skip if you want)

1. **+ New** → **Database** → **Redis**.
2. Variables → copy `REDIS_URL`.
3. If you skip: you will set `CACHE_DRIVER=noop` in the next step. Search still works.

---

### Step 5 — Railway variables (API will not stay up without these)

1. Click the **GitHub / Dockerfile API** service (not Postgres).
2. **Variables** → **Raw Editor** (or add one by one). Paste, then replace the blanks from Notepad:

```text
NODE_ENV=production
PORT=3001
DATABASE_URL=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
ADMIN_EMAIL=
ADMIN_PASSWORD=
ADMIN_NAME=Platform Admin
CORS_ORIGIN=https://placeholder.vercel.app
STORAGE_DRIVER=s3
S3_BUCKET=hostel-hub
S3_REGION=auto
S3_ENDPOINT=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_PUBLIC_URL=
CACHE_DRIVER=noop
ANALYTICS_RETENTION_DAYS=90
```

3. If you created Redis, also set:

```text
CACHE_DRIVER=redis
REDIS_URL=
```

4. **Save**. Railway redeploys automatically.
5. Open **Deployments** → latest → **View logs**.
   - Success: listening / migrate done, no Zod error.
   - Crash: read the red error. Typical:
     - JWT string shorter than 32
     - `ADMIN_EMAIL` not a real email format
     - `STORAGE_DRIVER=s3` but `S3_BUCKET` or `S3_PUBLIC_URL` empty
     - `DATABASE_URL` wrong / SSL
6. Browser: `https://YOUR_API_ORIGIN/health`  
   You want a healthy response (JSON or OK).  
   Do **not** add `/api/v1` on this URL.
7. Confirm `API_ORIGIN` in Notepad matches this host (`https://....railway.app` with no path).

---

### Step 6 — Seed data from your laptop (once)

This fills cities + demo hostels + admin user **in the cloud database**.

1. Install Node 22+ if needed (`node -v`).
2. PowerShell:

```powershell
cd D:\Hostel-Hub
npm install
```

3. Set **prod** values in **this same window** (quotes required):

```powershell
$env:DATABASE_URL="paste-full-DATABASE_URL-here"
$env:ADMIN_EMAIL="you@yourdomain.com"
$env:ADMIN_PASSWORD="the-same-password-as-Railway"
$env:ADMIN_NAME="Platform Admin"
npm run db:seed -w @hostel-hub/api
```

4. Wait until it prints success / finishes without error.
5. Do **not** run `db:activate ... live` yet. Islamabad stays **beta**.

---

### Step 7 — Vercel (the student website)

1. https://vercel.com/new → **Import** `FaiziNerd/Hostel-Hub`.
2. Before Deploy, open **Root Directory** → **Edit** → select folder **`apps/web`** → Continue.  
   Wrong folder (`/` or `apps/api`) will fail the Next build.
3. **Environment Variables** — add three (Production):

| Name | Value | Notes |
|------|--------|--------|
| `NEXT_PUBLIC_API_URL` | `https://YOUR_API_ORIGIN/api/v1` | Must end with `/api/v1`. No trailing slash after `v1`. |
| `NEXT_PUBLIC_SITE_URL` | `https://placeholder.vercel.app` | You will fix this in 30 seconds after first URL exists. |
| `NEXT_PUBLIC_CDN_HOST` | `pub-xxxxx.r2.dev` | Hostname only. No `https://`. |

4. **Deploy**. Wait for green Ready.
5. Open the deployment → copy Production URL, e.g. `https://hostel-hub-xxx.vercel.app` → `WEB_ORIGIN` (no trailing slash).
6. Vercel → Project → **Settings → Environment Variables** → set `NEXT_PUBLIC_SITE_URL` to that exact `WEB_ORIGIN`.
7. **Deployments → … → Redeploy** (because `NEXT_PUBLIC_*` is baked in at build time). Wait for Ready again.

---

### Step 8 — CORS (website allowed to call API)

1. Railway → API service → **Variables**.
2. Change `CORS_ORIGIN` from placeholder to your `WEB_ORIGIN`:

```text
CORS_ORIGIN=https://hostel-hub-xxx.vercel.app
```

No trailing slash. Extra preview URLs: comma, no spaces (or spaces only if your parser trims — this app uses a string; **no spaces** is safest).

3. Save → wait for API restart.
4. If Discover is empty or browser console says CORS: this value does not match the site origin exactly (`http` vs `https`, or trailing slash).

---

### Step 9 — Test like a user

| Check | URL / action | Expect |
|-------|----------------|--------|
| API alive | `https://API_ORIGIN/health` | OK |
| Site | `WEB_ORIGIN` | Home loads |
| Search | `WEB_ORIGIN/discover` | Seed hostels, map |
| Admin | `WEB_ORIGIN/admin` | `ADMIN_EMAIL` + `ADMIN_PASSWORD` |
| Owner demo | `WEB_ORIGIN/owner` | `owner@demo.hostelhub.local` / `DemoOwner123!` |
| Photo | Upload on owner listing | Image URL host = `NEXT_PUBLIC_CDN_HOST`, not localhost |
| WhatsApp | Hostel detail | Opens wa.me |

Photos broken, map OK → `NEXT_PUBLIC_CDN_HOST` wrong → fix Vercel env → **Redeploy**.  
Site OK, no listings → API URL missing `/api/v1` or CORS.  
API crash loop → Railway logs + Step 5 env.

---

### Step 10 — After first HTTPS (not required to “go live” technically)

- Change demo owner password if the URL is public.
- Outreach: `docs/outreach-islamabad.md` (real hostels). Stay beta until ≥10 **real** verified listings.
- Optional daily cron: `npm run analytics:purge` (see bottom of this file).
- Do not `npm run db:activate -- lahore live` until that city has real listings.

---

### Render instead of Railway

Same Dockerfile. Use `render.yaml` at repo root, fill `sync: false` secrets in the Render dashboard, health check `/health`. Then Vercel steps are identical (`NEXT_PUBLIC_API_URL` = Render API + `/api/v1`).

---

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
