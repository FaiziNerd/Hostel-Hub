# UX direction

## Brand

- Name: **Hostel Hub**
- Identity: **"Canopy"** — luminous eucalyptus canvas, deep forest ink, mono display. Born on the homepage and applied to every page through the same design tokens.
- Audience: Islamabad students + hostel owners

## Type

- Display / headlines: **JetBrains Mono** (`--font-mono`), medium weight, tight tracking (`-0.04em` to `-0.05em`). Homepage hero scales `clamp(2.75rem, 8.5vw, 5.25rem)` with a two-tone emerald→teal→emerald gradient on "Hub".
- Body: **Manrope** (`--font-body`)
- Numbers / prices: mono with tabular figures (`.hh-nums`), e.g. `Rs 16,500`

## Tokens

Source of truth: `apps/web/src/app/globals.css` (`@theme` + `:root`). No navy `#0B1220`, no Syne.

- Canvas `#F0F6F2` · Surface `#FFFFFF` · Ink `#0A2618` · Muted `#476355` · Border `#D6E3DA`
- Pale-green tag `#E6F5EC` / ink `#065F46` · Destructive `#9F2F2D` / `#FDEBEC`
- CTA fill `#0A2618` (hover `#123824`) · Accent emerald `#059669` · Focus ring `#059669`
- shadcn: Button / Sheet / Dialog / Sonner under `src/components/ui`

## Shape & chrome

- Pills on CTAs, tags, chips, and segmented controls (`.hh-btn`, `.hh-chip`, `.hh-seg`, `buttonVariants`) — radius `9999px`.
- Panels / cards / empty states ~14px radius (`.hh-panel`, `.hh-surface`, `.hh-empty`).
- Header on every page = homepage nav: round `HH` mark, floating glass pill nav, `Owner Login` pill. Sticky + glass on inner pages; absolute over the hero on the homepage.
- Route widths and padding come from `PageShell` (`auth`, `content`, `dashboard`, `wide`, `marketing`); do not add one-off `mx-auto/max-w-*` page wrappers.
- Loading, error, empty, and success feedback use the shared Canopy state styles. Maps use the 14px `hh-map-frame` surface.

## Motion

- Quiet `Reveal` scroll entry (`.hh-reveal`); hero stagger via `Reveal variant="hero"`.
- Respect `prefers-reduced-motion`.

## Core screens

1. Landing - how to use (students + owners)
2. Discover - map + list
3. Hostel detail - Call / WhatsApp / Report
4. Owner dashboard
5. Admin queue

### Owner photo gallery

- Owners can upload up to 12 JPEG, PNG, or WebP photos; the interface recommends 3–5.
- The primary image is explicit and appears in search. Reordering uses labelled earlier/later
  controls so it remains usable with keyboard and touch input.
- Every image supports concise alt text and an explicit destructive confirmation before deletion.

- PWA: `manifest.webmanifest` + `/sw.js` + Add to Home Screen. Service worker caches `/`, `/discover`, `/cities`, `/privacy`.

## Rules

- Emerald canvas + forest ink + mono headings; keep the eucalyptus atmosphere from the homepage.
- Pill primary buttons with soft emerald shadows; flat hairline borders.
- Homepage carries the motion; inner pages stay quiet and dense.
- Empty/error states say the next step.
- Keep the `HH` mark + pill nav as the single global navigation.