---
name: Hostel Hub GTM Ops
overview: Separate go-to-market, trust, privacy, UI/UX, and Pakistan city-ops plan that runs alongside the engineering build — so Hostel Hub does not ship as tech-only.
todos:
  - id: outreach-isb
    content: Write ISB outreach checklist + run to 10–15 verified hostels
    status: completed
  - id: trust-docs
    content: Document verify SOP + report-fake rules; align with eng Phase 2–3
    status: completed
  - id: privacy-copy
    content: Privacy one-pager + /privacy page copy (90-day retention, GPS rules)
    status: completed
  - id: ux-tokens
    content: Lock brand tokens + 4 core screens in docs/ux.md before UI build
    status: completed
  - id: city-playbook
    content: Pakistan city activation playbook in docs/ROADMAP.md for Phase 5
    status: completed
isProject: false
---

# Hostel Hub — GTM / Trust / UI Plan (alag track)

Ye plan **engineering monorepo plan se alag** hai. Woh code/API/DB banata hai; ye supply, trust, brand, privacy, aur city launch ops define karta hai.

Runs **in parallel** with build phases, not after everything is coded.

```mermaid
flowchart LR
  eng[Engineering_Plan]
  gtm[This_GTM_Ops_Plan]
  mvp[Islamabad_MVP]
  pk[Pakistan_City_Rollout]

  eng --> mvp
  gtm --> mvp
  mvp --> pk
```

## Track A — Islamabad supply (start now)

**Goal:** 10–15 verified listings before loud launch.

- Target universities: NUST, FAST, QAU, Bahria, CUST
- Offer: free listing + WhatsApp leads + Verified badge
- Capture per hostel: name, phone/WhatsApp, address+pin, price/bed, gender policy, 3–5 photos
- City gate: keep `launch_status=beta` until ≥10 verified
- Owner of outreach: repo maintainer (document name in README)

Deliverable: `docs/outreach-islamabad.md` checklist + spreadsheet/CRM of prospects.

## Track B — Trust and safety

**Verification SOP**

- Must: working phone, real pin in city, ≥3 photos
- Preferred: utility/ownership proof or short video walkthrough
- Badge: Verified vs Unverified label; admin can unpublish

**Report fake (MVP product requirement)**

- Reasons: fake / wrong price / wrong location / inappropriate / other
- Admin city queue; auto-flag at threshold (e.g. 5/24h)

Deliverable: rules in `docs/trust.md` + matching API/UI in eng plan Phase 2–3.

## Track C — Privacy (ship with MVP)

- GPS: browser-only for search; no student account / no long-term GPS profile
- Analytics: anonymous session events; **90-day** retention
- Owner contact visible by listing opt-in
- Review emails not public
- Public `/privacy` + footer link

Deliverable: `apps/web` privacy page copy + short policy in `docs/privacy.md`.

## Track D — UI / UX (two-step, not “zero until end”)

**Step 1 — with eng Phase 2 (direction lock)**

- Brand: Hostel Hub
- Mobile-first, map-led; practical student tool (avoid generic purple SaaS)
- CSS variables + expressive fonts; 4 screens: Landing, Discover, Detail, Owner create

**Step 2 — polish pass (end of Phase 2–3)**

- Motion (2–3), empty/loading states
- WCAG 2.1 AA on primary flows
- PWA optional — not launch blocker

Deliverable: `docs/ux.md` tokens + screen list; eng implements.

## Track E — Post-MVP (after ISB works)

Do **not** block coding on these:

| Item | Trigger |
|---|---|
| City SEO pages + sitemap content | Before Lahore/Karachi activation |
| Featured listing monetization | After steady inquiry volume |
| Image WebP/moderation pipeline | Prod image cost/abuse |
| Uptime SLO + backup restore drill | First paid/serious traffic |
| Monthly infra cost sheet | After providers chosen (Phase 4) |
| Full Urdu | Clear ISB demand |
| City moderator role | >1 live city with report volume |

## Track F — Pakistan city rollout ops

Per city (Lahore → Karachi → …):

1. Seed universities + areas  
2. Outreach to min listing floor  
3. Flip `launch_status` planned → beta → live  
4. Twin-city UX only where it matters (ISB+RWP first)

Playbook lives in `docs/ROADMAP.md` (shared with eng plan Phase 5).

## Ownership

- Engineering plan = code, schema, deploy  
- **This plan** = listings, trust rules, privacy copy, brand/UX direction, city activation gates  
- PDF credit (Wasiq) in README; product decisions = `FaiziNerd/Hostel-Hub` owner unless roles updated

## Success for this plan

- ISB has ≥10 verified hostels and a repeatable outreach script  
- Verify + Report rules written and reflected in product  
- Privacy page live  
- UX tokens locked before generic UI spreads  
- Next city has a checklist, not a guess

## How to use with the other plan

1. Keep engineering plan for implementation order (Phases 0–5)  
2. Use **this** plan as the ops checklist running beside Phases 2–4  
3. Do not merge monetization/Urdu/PWA into MVP scope
