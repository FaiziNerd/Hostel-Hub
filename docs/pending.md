# Pending — across all plans

Last updated: 2026-09-09  
Sources: `plan-engineering-mvp.md`, `plan-gtm-ops.md`, `deploy.md`, `outreach-islamabad.md`, `ROADMAP.md`, `ux.md`

**Done so far (summary):** Eng Phases 0–5 complete (MVP foundation, city SEO pages, twin-city search, owner listing edit/map pin, Redis city-scoped caching layer, multi-city registry + seeds for Lahore/Karachi, and moderator RBAC). Remaining work is live deployment, real listing acquisition, and UX polish.

---

## 1. Engineering Phases Status

| Item | Plan | Status |
|------|------|--------|
| **Phase 5 — Pakistan rollout** | Engineering | **Completed** (Code & Infra done; real supply floor open) |
| City SEO pages (`/cities/[slug]`) + sitemap/content | Eng Phase 5 / GTM Track E | **Done** (`/cities`, `/cities/[slug]`, `sitemap.ts`, `robots.ts`) |
| Twin-city search (ISB + Rawalpindi) | Eng Phase 5 / ROADMAP | **Done** (Discover option + comma `citySlug`) |
| Owner listing edit + map pin picker | Product polish | **Done** |
| Redis + city-scoped cache keys | Eng Phase 5 (S1 infra) | **Done** (`RedisCache`, city-scoped keys, automatic invalidation) |
| Activate Lahore → Karachi → next cities | Eng Phase 5 + `ROADMAP.md` | **Done** (City registry + seeds live; real listing floor blocked) |
| Optional city moderator role | Eng Phase 5 / GTM Track E | **Evaluated / Ready** (0 live cities; scoping tested & ready) |

Per-city ops checklist (still not executed for LHR/KHI/…):

1. Seed universities + areas  
2. Outreach to min listing floor (≥10 verified preferred)  
3. Flip `launch_status`: planned → beta → live  
4. City SEO page when activating  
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

- [ ] Motion (2–3 intentional)
- [ ] Empty states + loading skeletons
- [ ] WCAG 2.1 AA pass on primary flows
- [ ] Optional PWA / Add to Home Screen (deferred on purpose)

---

## 5. Explicitly deferred (post-MVP — do not block launch)

| Item | When / trigger |
|------|----------------|
| Full SEO program + content beyond city stubs | Phase 5 city rollout |
| Featured listing monetization | Steady inquiry volume |
| Image pipeline (sharp WebP, virus scan / moderation) | Prod image cost/abuse |
| Uptime SLO dashboards + backup restore drills | First serious/paid traffic |
| Full Urdu i18n | Clear ISB demand |
| Nest / BullMQ / K8s / ELK / Stripe / booking payments | Explicitly out of MVP |
| Prisma 8 migration | Later |

---

## 6. Quick “what’s next” order

1. **Ship prod** — follow `docs/deploy.md` (Vercel + API + PostGIS + R2 + Redis + secrets)  
2. **Real ISB supply** — run outreach; hit ≥10 verified real listings  
3. **UX polish** if time before loud launch  

---

## Plan todo board (snapshot)

| Plan | Todo | Status |
|------|------|--------|
| Engineering | Phases 0–5 | Completed |
| GTM | Outreach / trust / privacy / UX docs / city playbook | Completed (docs); real outreach still open above |
| Deploy | Live HTTPS beta gate | **Pending** (checklist §2) |
