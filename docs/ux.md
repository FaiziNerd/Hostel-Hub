# UX direction

## Brand

- Name: **Hostel Hub**
- Skills in use (only):
  - Visual language: `.agents/skills/bencium-innovative-ux-designer`
  - UI audit / polish plans: `.agents/skills/improve-ui`
- Live site: Hostel Hub layout + Motionsites **inspo only** (fonts, color temperature, tracking — not layout/header clones). Round 1 A–J on disk; not locked.
- Audience: Islamabad students + hostel owners

## Motionsites inspo (what we take)

- Display: Syne, medium weight, tight tracking (~`-0.04em` to `-0.05em`)
- Body: Manrope
- On photo heroes: soft black gradient, off-white support copy (`rgba(226,229,228,…)`)
- CTA radius ~7px on hero; product buttons stay ~5px via shadcn tokens
- Do **not** copy Motionsites headers, glass demo cards, or one-shot layouts

## Tokens

- Display: **Syne** · Body: **Manrope**
- Canvas `#EEF1F5` · Surface `#FFFFFF` · Ink `#0B1220` · Muted `#5C6673` · Border `#D8DEE6`
- Accent CTA `#0B1220` · Inverse CTA white / ink · Pale green tags `#E4EEE8` / `#2F6B4F`
- shadcn: Button / Sheet / Dialog / Sonner under `src/components/ui`

## Motion

- Quiet `Reveal` scroll entry; hero stagger via `tone="hero"`
- Respect `prefers-reduced-motion`

## Core screens

1. Landing - how to use (students + owners)
2. Discover - map + list
3. Hostel detail - Call / WhatsApp / Report
4. Owner dashboard
5. Admin queue

## Rules

- Flat borders, soft shadow-border elevation, no pill primary buttons
- Macro whitespace between sections
- Empty/error states say the next step
- First viewport: brand, one support line, CTA pair, dominant place image
- Keep Hostel Hub header/nav — never replace with Motionsites chrome
