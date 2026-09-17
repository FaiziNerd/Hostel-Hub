# Pakistan city rollout

Order: Islamabad (beta) → Rawalpindi twin → Lahore → Karachi → other student cities.

## Per-city activation playbook

1. Seed universities + areas (`apps/api/prisma/city-registry.ts`)
2. Outreach to minimum listing floor (≥10 verified real listings preferred)
3. Flip `launch_status`: `planned` → `beta` → `live`
4. City SEO page when activating (`/cities/[slug]`)
5. Twin-city UX evaluation (Islamabad + Rawalpindi reference pair; Lahore and Karachi independent)

## Rollout Status Board

| City | Data (Unis/Areas) | SEO Route | Search Ready | Launch Status | Operational Floor | Status |
|---|---|---|---|---|---|---|
| **Islamabad** | Done | Done (`/cities/islamabad`) | Done (Single + Twin) | `beta` | Demo fixtures present; real outreach open | Ready for operations |
| **Rawalpindi** | Done | Done (`/cities/rawalpindi`) | Done (Twin with ISB) | `planned` | 0 verified | Blocked — requires human action |
| **Lahore** | Done | Done (`/cities/lahore`) | Done (Single) | `planned` | 0 verified | Blocked — requires human action |
| **Karachi** | Done | Done (`/cities/karachi`) | Done (Single) | `planned` | 0 verified | Blocked — requires human action |

## Infrastructure Milestone
- **Redis + City-Scoped Cache Keys**: **Done** (city-scoped prefixes `hostels:city:<citySlug>:*`, twin-city compound normalization, automatic invalidation on mutations, resilient fail-safe fallback).
- **City Registry Architecture**: **Done** (`apps/api/prisma/city-registry.ts` allows onboarding new Pakistani cities via configuration).
- **City Moderator Role**: **Pending** (evaluated: trigger requires >1 live city; currently 0 live cities as Islamabad is in beta; RBAC scoping implemented and tested).
