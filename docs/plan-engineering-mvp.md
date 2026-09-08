---
name: Hostel Finder MVP
overview: Islamabad-first Hostel Finder on a current 2026 stack (Next.js 16, React 19, Express 5, Tailwind 4, Zod 4, Prisma 7, Node 22+), with a Pakistan-national geo model so covering the country later is additive—not a rewrite.
todos:
  - id: phase-0-scaffold
    content: Flatten git; monorepo on Next 16/React 19/Express 5/Tailwind 4/Zod 4/Prisma 7/Node 22+; PostGIS; CI; ports
    status: completed
  - id: phase-1-api
    content: National geo schema; JWT; /api/v1 nearby+city search; Vitest smoke; seed Islamabad
    status: completed
  - id: phase-2-student-ui
    content: Brand tokens + student web (city/GPS/map/detail/CTAs/report) + privacy page
    status: completed
  - id: phase-3-owner-admin
    content: Owner CRUD+photos; admin verify SOP; reports queue; inquiry metrics
    status: completed
  - id: phase-ops-isb
    content: ISB outreach checklist to 10–15 verified hostels before loud launch
    status: completed
  - id: phase-4-deploy-beta
    content: Vercel+Railway/Render+PostGIS; object storage; Sentry; Islamabad beta supply
    status: completed
  - id: phase-5-pakistan-rollout
    content: City SEO pages + Redis city-scoped cache; expand LHR/KHI then other cities per playbook
    status: pending
isProject: false
---

# Hostel Finder — MVP + Pakistan-Wide Scale Plan

Source: [Hostel_Finder.pdf](C:\Users\Faiza\.cursor\projects\d-Hostel-Hub\attachments\4ffb9d02-b1b1-4fef-af66-9a8e31995c8d\Hostel_Finder.pdf).

## Verdict on the previous plan

**Direction is correct** (modular monolith, PostGIS, JWT, ports for cache/storage, Islamabad wedge).  
**Not enough for “baad mein pura Pakistan”** if we only store a free-text `city` string. National scale needs a **real geo hierarchy + city rollout playbook** from day one — still without shipping Redis/K8s now.

| Was OK | Must improve for Pakistan |
|---|---|
| Lean MVP, layered API | Replace flat `city` with **Province → City → Area** |
| PostGIS nearby | Nearby always **bounded** (radius + optional city); never unbounded national scan |
| Multi-city “later” note | Explicit **city expansion order** + SEO city pages |
| University tags | National **`universities` reference table** (seed ISB first, grow per city) |
| One admin | Path to **city-scoped moderation** later |
| Cache later | Cache keys **include `cityId`** from the start in the interface design |

## Guiding principle

**Islamabad first. Pakistan-shaped schema from day one. Scale city-by-city.**

- Do not launch “all Pakistan” with empty listings — empty cities kill trust.
- Same codebase; new cities = reference data + supply ops, not new apps.

## Product wedge

- **Students (no login):** pick city (or GPS), search nearby / by university / by area; gender/price/amenities; Call + WhatsApp.
- **Owners:** list hostel in a city/area with map pin + photos.
- **Admin:** verify listings (later: city mods).
- **MVP market:** Islamabad (+ treat Rawalpindi as twin-city search option in UI).
- **End state:** every major student city in Pakistan on one platform.

## Pakistan geo model (day-one schema)

```mermaid
flowchart TB
  province[provinces]
  city[cities]
  area[areas]
  uni[universities]
  hostel[hostels]

  province --> city
  city --> area
  city --> uni
  city --> hostel
  area --> hostel
  uni --> hostelUni[hostel_universities]
  hostel --> hostelUni
```

**Tables (reference data + listings):**

- `provinces` — e.g. ICT, Punjab, Sindh, KP, Balochistan, AJK, GB
- `cities` — `id`, `province_id`, `name`, `slug` (`islamabad`, `lahore`), `center_lat/lng`, `is_active`, `launch_status` (`planned` \| `beta` \| `live`)
- `areas` — sectors/colonies within city (`G-11`, `Johar Town`); optional for MVP seed
- `universities` — `city_id`, `name`, `slug`, `lat/lng`
- `hostels` — FK `city_id` (required), optional `area_id`, PostGIS `location`, `gender_policy`, pricing, etc.

**Why this scales nationally:**

- Launch Lahore = activate `cities.launch_status=live` + seed universities/areas + onboard owners — **no schema rewrite**.
- Search/SEO: `/cities/lahore`, `/cities/karachi/universities/lums`-style routes.
- Cache: `nearby:city:{cityId}:geohash:...`
- Moderation: filter queues by `city_id`.

**Twin cities:** UI option “Islamabad & Rawalpindi” = query `city_id IN (...)` — data model already supports it.

## Modern stack pin (latest stable — no PDF-era / deprecated deps)

Install with `@latest` / current stable at scaffold time; **major floors below are mandatory**. Exact patch versions get locked in `package.json` on first install (Sep 2026 baselines noted).

| Layer | Use (current) | Do NOT use (outdated / deprecated path) |
|---|---|---|
| Runtime | **Node.js 22 LTS or 24+** (`engines.node: >=22`) | Node 16/18 |
| Language | **TypeScript 5.9+**, strict, ESM | Loose `any`-heavy JS |
| Web | **Next.js 16** (App Router only; Turbopack dev) | Next 14/15 as target, Pages Router, CRA |
| UI | **React 19** + **Tailwind CSS v4** + current **shadcn/ui** | React 18 target, Tailwind v3 config-era, CSS-in-JS default |
| Forms / validation | **React Hook Form** + **Zod 4** (Zod 4 APIs, not deprecated Zod 3-only style) | Yup, unvalidated forms |
| Client HTTP | **Native `fetch`** (shared API client) | Axios-only stack (optional later) |
| Maps | **Leaflet 1.9+** + **react-leaflet 5** | Legacy Google Maps JS as hard dependency |
| API | **Express 5** + TypeScript layered modules | Express 4 as target, Nest “maybe later” ambiguity |
| ORM | **Prisma ORM 7** (fully supported; classic `schema.prisma` + `$queryRaw` for PostGIS) | Prisma 5/6 from PDF; do not jump to Prisma 8 rewrite until PostGIS raw-SQL path is proven for us |
| DB | **PostgreSQL 16+** image **`postgis/postgis:16-3.4`** (or newer PostGIS tag at setup) | Plain Postgres without PostGIS |
| Auth | **jose** or **jsonwebtoken** current + refresh tokens | NextAuth *and* custom JWT dual stack; Passport soup |
| Logging | **pino** | `console.log` / Winston+ELK on day one |
| Tests | **Vitest** + **Playwright** (E2E later) | Jest as default (PDF), Cypress-only |
| Lint / format | **ESLint 9** flat config + **Prettier 3** | ESLint 7/8 legacy rc |
| PWA (optional later) | **Serwist** / `@serwist/next` if needed | Deprecated **`next-pwa`** from PDF |
| Package manager | **npm workspaces** (Node 24 already on machine) | Unmaintained monorepo tools |

**Policy:** No dependency on deprecated packages. At implement time run `npm outdated` / prefer LTS. PDF pins (`next@14`, `react@18`, `express@4`, `tailwind@3`, `next-pwa`, Jest) are explicitly superseded.

## Locked engineering decisions

| Topic | Decision | Pakistan scale benefit |
|---|---|---|
| Backend | **Express 5** + TS, layered modules | Add `locations` module; keep hostels thin |
| Frontend | **Next.js 16** App Router + **React 19** + **Tailwind 4** | City landing SSR for SEO across PK |
| Auth | JWT access + refresh (current libs) | Stateless multi-instance API |
| API contracts | `/api/v1` + **Zod 4** in `packages/shared` | Stable contracts as cities grow |
| Geo search | PostGIS + GiST; max radius cap (e.g. 25 km) | Safe when DB has 10k+ national rows |
| List search | Always prefer `cityId` filter | Avoids cross-city junk results |
| Maps | Leaflet + OSM via react-leaflet 5 | Cost across many cities |
| Storage / Cache / Jobs | Ports: Local→S3/R2, Noop→Redis, stub→BullMQ later | Add infra per traffic, not per city |
| i18n | English UI MVP; **string keys ready**; Urdu later | National reach without blocking MVP |
| Phone | Normalize to `+92...` | Consistent WhatsApp deep links |

Defer until triggered: Nest, Redis, BullMQ, K8s, ELK, Stripe, full Urdu, booking payments, Prisma 8 migration.

## Architecture

```mermaid
flowchart LR
  web[apps_web]
  api[apps_api]
  shared[packages_shared]
  db[(Postgres_PostGIS)]
  store[StoragePort]
  cache[CachePort]

  web --> api
  web --> shared
  api --> shared
  api --> db
  api --> store
  api --> cache
```

```
Hostel-Hub/
  apps/api/src/modules/   # auth, locations, hostels, reviews, inquiries, admin
  apps/web/
  packages/shared/
  docker-compose.yml
  docs/ROADMAP.md         # Pakistan city rollout checklist
```

## National scale stages

| Stage | Scope | Infra |
|---|---|---|
| **S0** | Islamabad live (Rawalpindi optional twin) | 1 API, 1 DB, NoopCache, local/S3-ready storage |
| **S1** | Traffic on ISB | Redis, city-scoped cache keys |
| **S2** | Lahore + Karachi beta | Same app; activate cities; CDN images |
| **S3** | Top 8–10 student cities (Faisalabad, Multan, Peshawar, Quetta, Hyderabad, …) | Cursor pagination; city mods; read replica if needed |
| **S4** | Broad Pakistan coverage | Workers, stronger ops/APM; still one product |

**Expansion rule:** A city goes `live` only when it has a minimum listing floor (e.g. 10+ verified hostels) OR soft-launch with “coming soon” SEO page collecting owner waitlist.

## API surface (`/api/v1`)

**Locations (national):**

- `GET /locations/cities?launch_status=live`
- `GET /locations/cities/:slug`
- `GET /locations/cities/:slug/universities`
- `GET /locations/cities/:slug/areas`

**Hostels:**

- `GET /hostels/nearby?lat&lng&radius&cityId?&gender&...` (radius capped)
- `GET /hostels?cityId|citySlug&universityId&areaId&gender&price_...`
- `GET /hostels/:id`
- `POST /hostels/:id/reviews` / `inquiries`

**Auth / Owner / Admin:** as before; create hostel **requires `cityId`**.

## Product / ops / legal (MVP must-haves)

These were thin before; now locked so build does not ship “tech-only.”

### 1. Owner outreach checklist (Islamabad)

Before loud launch, complete this supply loop:

- Target: **10–15 verified** hostels near NUST, FAST, QAU, Bahria, CUST
- Offer: free listing, WhatsApp lead clicks, verified badge
- Script: 30-sec pitch → collect name, phone, address, price/bed, gender policy, 3–5 photos
- Owner: project maintainer / designated outreach lead (see Ownership below)
- Gate: city stays `beta` until ≥10 verified listings

### 2. Verification + report-fake rules

**Verified badge (admin):**

- Required: working phone/WhatsApp + real map pin inside city + ≥3 photos
- Preferred: utility bill / ownership proof OR short video walkthrough (async)
- Optional later: in-person spot check
- Unverified listings can stay discoverable but show **Unverified** label; admin can unpublish fakes

**Report listing (student, MVP):**

- Detail page: **Report** → reason (`fake` \| `wrong_price` \| `wrong_location` \| `inappropriate` \| `other`) + optional note
- Stored in `reports` table; admin queue by city
- Auto-hide if ≥N reports in 24h (start with N=5, tunable)

### 3. Privacy one-pager (ship with MVP)

- GPS used **only in-browser for search**; not stored as a user profile (no student accounts in MVP)
- Anonymous `session_id` may log inquiry/pageview events; retain **90 days** then delete/aggregate
- Owner phone/WhatsApp shown because they opted in by listing; owners can update/hide via dashboard
- Reviews: name/email collected for spam control; email not shown publicly
- Public `/privacy` page + link in footer

## UI / UX lane (not “zero design until the end”)

**Early (Phase 2 start) — lock direction so UI is not generic:**

- Brand name treatment: **Hostel Hub** (or final product name)
- Visual direction: mobile-first, map-led discovery; warm practical student tool (not purple SaaS cliché)
- Tokens: CSS variables for color/type/spacing; one display + one body font (non-default stack)
- Core screens only: Landing, Discover (map+list), Detail, Owner create listing

**Later (end of Phase 2–3 / polish pass):**

- Motion (2–3 intentional), empty states, loading skeletons
- Accessibility pass: keyboard map alternatives, focus states, contrast (target WCAG 2.1 AA on primary flows)
- PWA/offline: deferred; acceptance = “Add to Home Screen optional,” not a launch blocker

Wireframes can be low-fi in-repo (`docs/ux.md`) — no Figma dependency to start coding.

## Ownership / credit

- Repo: `FaiziNerd/Hostel-Hub`
- PDF author credit: Wasiq Mansoor (acknowledge in README if this doc is the product brief source)
- Decision owner for product/launch: repo owner unless team roles are written in README

## Deferred (explicitly after MVP)

| Item | When |
|---|---|
| Full SEO program (sitemap already easy win in Phase 2) + content | Phase 5 city rollout |
| Uptime SLO dashboards / backup restore drills | Phase 4 hardening checklist |
| Monthly infra cost sheet | Phase 4 (fill real numbers after providers chosen) |
| Monetization (featured listings) | Post-MVP |
| Image pipeline (sharp WebP, virus scan) | Phase 4 prod storage |
| Full Urdu i18n | After ISB product-market fit |

## Build phases

### Phase 0 — Foundation
Flatten git; monorepo; **current majors only** (Next 16, React 19, Express 5, Tailwind 4, Zod 4, Prisma 7, Node ≥22); PostGIS; ESLint 9 flat + Prettier 3; CI; `StoragePort` / `CachePort` / pino.

### Phase 1 — API + national geo skeleton
- Migrations for provinces/cities/areas/universities/hostels (+ PDF fields we kept)
- Seed: ICT + Islamabad (+ Rawalpindi city row), key universities, sample hostels
- Other major cities as `planned` rows (Lahore, Karachi, …) — **visible in roadmap, not empty live search**
- Nearby + city-scoped search; admin bootstrap

### Phase 2 — Student UI
- **Brand tokens + core screens** first (see UI/UX lane), then:
- City selector (default Islamabad); GPS with permission; university/area fallback
- Map + list + filters + detail + WhatsApp/Call + **Report listing**
- Soft “More cities coming” from `planned` cities
- Footer link to `/privacy`
- Basic sitemap + meta for landing + city page stub

### Phase 3 — Owner + admin
- Owner picks city/area + map pin + photos
- Admin verify; city filter in admin list (prep for national ops)

### Phase 4 — Deploy + ISB beta
- Vercel + Railway/Render + PostGIS + object storage
- 10–15 real Islamabad listings before loud marketing

### Phase 5 — Pakistan rollout lane
- City SEO pages (`/cities/[slug]`) — **Done**
- Redis city-scoped cache — **Done** (`CachePort`, `RedisCache`, city-scoped keys, automatic mutation invalidation)
- Activate Lahore → Karachi → next cities per playbook in `docs/ROADMAP.md` — **Ready for operations** (universities/areas seeded in registry; listing floor pending human outreach)
- Optional city moderator role — **Pending** (trigger: >1 live city; RBAC logic implemented and tested)

## Risks (Pakistan-specific)

| Risk | Mitigation |
|---|---|
| Empty-city launch destroys trust | `launch_status`; min listings gate |
| Cross-city search noise | Require/prefer `cityId`; cap radius |
| Supply harder than code | Per-city owner outreach playbook before activation |
| One admin cannot cover PK | `city_id` on moderation queues; city_mod role later |
| Fake listings at scale | Verify badge; report flow; rate limits |
| Unbounded PostGIS cost | GiST + city filter + radius max |

## Success criteria

**MVP:** Islamabad discovery + owner publish + WhatsApp inquiry works on mobile.  
**Scale-ready:** New city = data + ops, not architecture change.  
**Pakistan path:** Documented ordered rollout; geo FKs and city APIs exist from Phase 1.

## First execution slice (when you say implement)

1. Monorepo + ports  
2. Geo schema + ISB seed + planned major cities  
3. Nearby + `citySlug` search APIs  
4. Web: city picker + map/list proving the national-ready UX  

---

**Bottom line:** Architecture + Pakistan scale + modern stack are set. Product/ops gaps that mattered for MVP (**outreach, verify+report, privacy**) and a **two-step UI/UX lane** (brand tokens early, polish later) are now in the plan. Remaining items (monetization, full SEO, SLOs, image pipeline) stay post-MVP on purpose.
