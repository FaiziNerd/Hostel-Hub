# Pending — across all plans

Last updated: 2026-09-19  
Sources: `plan-engineering-mvp.md`, `plan-gtm-ops.md`, `deploy.md`, `outreach-islamabad.md`, `ROADMAP.md`, `ux.md`

**Done so far (summary):** Eng Phases 0–4 plus Phase 5 **code** (optional PostGIS nearby, featured listings, image WebP pipeline, PWA, LHR/KHI/RWP demo beta seed), and **deployment config verification** (env files fixed, CDN domains supported, builds passing). Live HTTPS and real-owner outreach are still not done.

---

## 1. Next engineering phase (plan todo still open)

| Item | Plan | Status |
|------|------|--------|
| **Phase 5 — Pakistan rollout** | Engineering | **In progress** |
| City SEO pages (`/cities/[slug]`) + sitemap/content | Eng Phase 5 / GTM Track E | **Done** (`/cities`, `/cities/[slug]`, `sitemap.ts`, `robots.ts`) |
| Twin-city search (ISB + Rawalpindi) | Eng Phase 5 / ROADMAP | **Done** (Discover deep links + comma `citySlug` + launch-status gating) |
| Owner listing edit + map pin picker | Product polish | **Done** |
| Redis + city-scoped cache keys | Eng Phase 5 (S1 infra) | **Done** (`SCAN` invalidation, Noop fallback, city activation invalidates location/search caches) |
| City moderator role | Eng Phase 5 / GTM Track E | **Done** (schema + admin UI + scoped queue/reviews/reports; inert until >1 live city) |
| Seed LHR/KHI/RWP universities + areas | Eng Phase 5 | **Done** |
| Seed ≥10 demo listings + `launch_status=beta` for LHR/KHI (RWP too) | Eng Phase 5 | **Done** (demo supply only; not real outreach) |
| Activate Lahore → Karachi → next cities | Eng Phase 5 + `ROADMAP.md` | **Code path ready** (`db:activate`); loud/live launch still human |

Per-city ops checklist (still not executed for LHR/KHI/…):

1. Seed universities + areas — **seed done**, code ready
2. Outreach to min listing floor (≥10 verified preferred) — pending (human)
3. Flip `launch_status`: planned → beta → live — one command: `npm run db:activate -w @hostel-hub/api -- <city-slug> [beta|live]` (forward-only, invalidates location cache; warns if <10 verified before `live`)
4. City SEO page when activating — **UI/API ready**
5. Twin-city UX where needed (ISB + Rawalpindi first) — **UI/API ready**

---

## 2. Deploy — configs exist, live prod not done

From `docs/deploy.md` beta gate:

- [ ] API + web live on HTTPS (Vercel + Railway/Render)
- [ ] Prod PostGIS migrated + seeded
- [ ] R2/S3 uploads working from `/owner` in prod
- [ ] Sentry DSN set + test event (optional but recommended)
- [ ] `CORS_ORIGIN` / `NEXT_PUBLIC_API_URL` pointed at real hosts
- [ ] `NEXT_PUBLIC_SITE_URL` for sitemap/robots absolute URLs
- [ ] Monthly infra cost sheet (after first invoices)

---

## 3. Islamabad supply / outreach (human work)

Docs + **seed/demo** listings exist; **real** owner outreach is still pending.

- [ ] Contact real hostels near NUST, FAST, QAU, Bahria, CUST
- [ ] Capture per hostel: name, phone/WhatsApp, address+pin, price/bed, gender, 3–5 photos
- [ ] Prospect spreadsheet/CRM (called out in GTM Track A)
- [ ] Replace / supplement demo seed with real verified listings
- [ ] Keep `launch_status=beta` until ≥10 **real** verified listings
- [ ] Loud marketing only after that gate

Checklist template: `docs/outreach-islamabad.md`

---

## 4. UX polish (Step 2 — not launch blockers)

From `docs/ux.md` / GTM Track D Step 2:

- [x] Motion (2–3 intentional) — Reveal hero/section stagger, mobile nav drawer + menu icon, skeleton pulse (all reduced-motion safe)
- [x] Empty states + loading skeletons — `.hh-skeleton` applied to Discover list, hostel detail, owner dashboard; empty states say next step
- [x] WCAG 2.1 AA pass on primary flows — manual audit shipped: nav landmarks + `aria-current`, `aria-pressed` on admin filters, `role="alert"` on async errors, map `role="region"` label, footer/photo-fallback contrast fixes
- [x] Owner photo gallery — multi-upload, ordering, primary photo, alt text, and managed-storage deletion
- [x] Analytics retention — configurable idempotent purge command with dry-run and scheduling docs
- [x] Test hardening — PostgreSQL/Redis integration job plus desktop/mobile Playwright in CI
- [x] Optional PWA / Add to Home Screen — web app manifest + `sw.js` cache of marketing routes
- [x] Image pipeline — magic-byte sniff, script/php/svg reject, sharp WebP ≤1600px (not ClamAV)
- [x] Featured listings — search boost + admin Feature toggle (no paid billing)

---

## 5. Explicitly deferred (post-MVP — do not block launch)

| Item | When / trigger |
|------|----------------|
| Full SEO program + content beyond city stubs | Phase 5 city rollout |
| Featured listing **paid** monetization | Steady inquiry volume |
| ClamAV / third-party virus scan | Prod image abuse volume |
| Uptime SLO dashboards + backup restore drills | First serious/paid traffic |
| Full Urdu copy | Clear ISB demand |
| Nest / BullMQ / K8s / ELK / Stripe / booking payments | Explicitly out of MVP |
| Prisma 8 migration | Later |

---

## 6. Quick “what’s next” order

1. **Ship prod** — follow `docs/deploy.md` (configs exist; live HTTPS still needs credentials)  
2. **Real ISB supply** — outreach; replace demo listings; keep beta until ≥10 **real** verified  
3. **LHR/KHI live** — only after real listing floors; seed already puts those cities in **beta** with demo hostels

---

## Plan todo board (snapshot)

| Plan | Todo | Status |
|------|------|--------|
| Engineering | Phases 0–4 | Completed |
| Engineering | Phase 5 Pakistan rollout | **Code-complete for demo** (PostGIS optional, featured, PWA, image WebP, LHR/KHI/RWP demo beta). Outreach + live deploy open |
| GTM | Outreach / trust / privacy / UX docs / city playbook | Completed (docs); real outreach still open above |
| Deploy | Live HTTPS beta gate | **Pending** (checklist §2) |
