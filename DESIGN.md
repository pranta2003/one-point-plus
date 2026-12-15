# Design System: One Point Plus

## 1. Visual Thesis & Anti-References
- **THESIS:** An Editorial Light Fashion retail storefront (`One Point Plus`) built around Warm Linen (`#EFECE6`) page canvas, Warm Ivory (`#FAF8F5`) catalog card surfaces with `#DDD7CC` hairline borders, and Deep Pine-Charcoal (`#16221F`) tailoring authority with Muted Terracotta (`#B85D3B`) accents.
- **OWN-WORLD:** Dhaka daylight apparel studio: Warm Linen display canvas, Warm Ivory cards, Deep Pine-Charcoal woven hangtags (`1·+`) and headers, Muted Terracotta action accents, and clean COD / Facebook Inbox order slips.
- **Color Strategy:** **Warm Linen & Deep Pine-Charcoal** — `#EFECE6` Warm Linen main canvas, `#FAF8F5` Warm Ivory card surfaces with `1px solid #DDD7CC` hairlines, `#16221F` Deep Pine-Charcoal header & footer, `#B85D3B` Muted Terracotta active nav underlines, prices, and CTA accents.
- **Anti-References (Refused Patterns):**
  - Zero pure `#FFFFFF` canvas or stark black/orange/generic SaaS dark-mode palettes.
  - Zero purple/indigo/cyan gradients, neon glows, or blurred ambient orbs.
  - Zero glassmorphism (`backdrop-blur` frosted cards).
  - Zero resting box shadows, eyebrow pill spam, or emoji icons.
  - Zero fake star ratings, fake review counts, or countdown timers.

---

## 2. Color Tokens
| Token | Value | Role & Contrast Note |
|---|---|---|
| `--color-bg` | `#EFECE6` | Main Warm Linen page canvas (never pure white) |
| `--color-ivory` | `#FAF8F5` | Warm Ivory card surfaces & contrast bands |
| `--color-surface` | `#FAF8F5` | Warm Ivory search input, photo placeholder backdrop, cards |
| `--color-surface-raised` | `#FAF8F5` | Floating drawers, modals, mega-menu panel (`1px` border + `--shadow-overlay`) |
| `--color-pine` | `#16221F` | Deep Pine-Charcoal announcement strip, primary CTAs, header & footer |
| `--color-header` | `#16221F` | Main storefront header & category strip background |
| `--color-header-text` | `#FAF8F5` | Header wordmark, links, and utility icons |
| `--color-text` | `#141414` | Primary product titles, prices, headings |
| `--color-text-muted` | `#525252` | Secondary metadata, fabric tags, captions |
| `--color-border` | `#DDD7CC` | `1px` structural hairlines, dividers, input borders |
| `--color-border-strong` | `#16221F` | Active variant chip border, focus ring, primary button border |
| `--color-primary` | `#16221F` | Primary action CTA (`Add to Cart`, `Confirm COD Order`) |
| `--color-primary-contrast` | `#FAF8F5` | Text on `--color-primary` |
| `--color-accent` | `#B85D3B` | Muted Terracotta active nav underline, price/badge accents, hover states |
| `--color-accent-ink` | `#B85D3B` | High-contrast Muted Terracotta text |
| `--color-fb` | `#1877F2` | Official "Order via Facebook Inbox" action paired with `#FAF8F5` text |
| `--color-danger` | `#B91C1C` | Form validation error & cancelled order state |
| `--color-success` | `#15803D` | COD confirmed / delivered state |

---

## 3. Typography (2 Families Max, 3 Body Steps)
- **Bangla UI & Body Family (`--font-bn`):** `Hind Siliguri` (loaded via `next/font/google`, weights `400`, `500`, `600`, `700`), `font-variant-numeric: tabular-nums`. Default language is 100% Bangla (`bn`), switchable via `বাং | EN` toggle while keeping `"One Point Plus"` in English.
- **English Brand, Prices & Numerals (`--font-en`):** `Inter` (loaded via `next/font/google`, weights `400`, `500`, `600`, `700`), `font-variant-numeric: tabular-nums`.
- **Scale (3 body steps below Hero):**
  - `--text-display`: `clamp(1.75rem, 3vw, 2.5rem)` (`28px–40px`, `font-weight: 700`, tracking `-0.025em`) — page/hero `<h1>`
  - `--text-heading`: `clamp(1.25rem, 2vw, 1.5rem)` (`20px–24px`, `font-weight: 600`, tracking `-0.015em`) — section `<h2>`
  - `--text-body`: `1rem` (`16px` mobile floor; prevents iOS zoom on inputs, used for copy & editorial prose at `45ch–68ch`)
  - `--text-sm`: `0.8125rem` (`13px` — product card title, price row, metadata, category strip links)

---

## 4. Spatial, Radius & Depth Rules (HeroUI Override Contract)
- **Spacing Unit:** `4px` (`0.25rem`) base. Product grid gaps: `gap-x-4 gap-y-7` (`16px` horizontal, `28px` vertical).
- **Grid Architecture:**
  - Desktop (`>= 1024px`, `lg:grid-cols-5`): **5 columns**
  - Tablet (`768px–1023px`, `md:grid-cols-4` / `sm:grid-cols-3`): **3–4 columns**
  - Mobile (`< 640px`, `grid-cols-2`): **2 columns**
- **Product Card Geometry:**
  - Zero outer card border, zero background box, zero resting shadow.
  - Image frame: strict `aspect-[3/4]` (`3:4` portrait), `object-cover object-top`, `0px` radius, smooth `scale-[1.03]` hover zoom, with wishlist heart button strictly anchored inside the top-right corner (`top-2.5 right-2.5`) of the image box so it never overlaps elements below.
  - Below image (`pt-2.5`):
    1. Interactive circular color swatches (`14px` color dots with active `#122B24` ring) on their own clean row.
    2. Single-line truncated product title (`truncate`, `text-[13px] font-medium text-[#141414]`).
    3. Price + Quick-Add row (`flex items-center justify-between gap-2 mt-1`).
- **Radii (Max 3 Steps — Sharp Retail Geometry):**
  - `--radius-none`: `0px` (product images, mega-menu panel)
  - `--radius-sm`: `2px–4px` (buttons, HeroUI inputs, selects, modal/drawer frames, variant chips)
  - `--radius-pill`: `9999px` (circular color swatches, mega-menu circular thumbnails, wishlist button, quick-add pill icon button)
- **Depth Model:**
  - Resting surfaces: `0` shadow; separated by `1px solid var(--color-border)`.
  - Floating layers only: `--shadow-overlay: 0 4px 16px rgba(18, 43, 36, 0.08)` + `1px solid #E6E4DF`.
- **Motion (`framer-motion`):**
  - Micro-interactions: `150ms–220ms cubic-bezier(0.22, 1, 0.36, 1)` on `transform` and `opacity` only.
  - Navbar shared-element `layoutId="nav-active-bar"` Deep Forest Pine underline gliding between hovered/active categories.
  - Mega-menu `AnimatePresence` drop-reveal with `0.03s` stagger on circular category thumbnails.
  - Full `useReducedMotion()` and `@media (prefers-reduced-motion: reduce)` disablement.

---

## 5. Graphic Language (Micrographics)
- **Source world:** Bangladeshi garment tailoring & woven hangtags — crisp `1px` sizing rules, flat stitched borders, geometric `1·+` hangtag mark, and hairline fabric swatch dividers.
- **Construction:** `--stroke-icon: 1.5px` on a `24px` grid; round caps and joins; `currentColor` only.
- **Icon family:** `lucide-react` (`^1.91.0`) exclusively — plus the single custom `BrandLogo` (`tailor-tag-1plus`) SVG mark drawn on the same `24x24` grid with `1.5px` stroke and `currentColor`.
- **Sizes:** `--icon-sm: 16px`, `--icon-md: 20px`, `--icon-lg: 24px`.
- **Motif inventory:** `tailor-tag-1plus`, `garment-frame`, `cod-seal`, `quality-tick`, `fb-inbox-mark`, `fabric-swatch-rule`.
- **Never:** Sparkles, 3D blobs, AI-generated garment renders, confetti, emoji icons, or gradient badges.

---

## 6. 6-Block Direction Contract (Storefront Summary)
- **THESIS:** An Editorial Light Fashion catalog (`One Point Plus`) pairing Pure White (`#FFFFFF`) storefront clarity, Warm Sand (`#F7F5F0`) lookbook bands, and Deep Forest Pine (`#122B24`) authority with real garment photography and 2-tap COD / Facebook Inbox ordering.
- **OWN-WORLD:** Deep Forest Pine 32px COD announcement strip, crisp white header & category strip, Warm Stone (`#F4F2EE`) search bar, `3:4` `object-top` garment portraits, interactive color swatch dots, and Warm Sand Fabric Guide band.
- **FIRST VIEWPORT:** Sticky 32px Pine announcement strip + pure white header opening into an asymmetric `7/5` Lookbook Hero on Warm Sand (`#F7F5F0`) showcasing Winter Hoodie (`950 Tk`) and Pique Polo (`650 Tk`) real garment photography, flowing into the dense 5-column product grid.
- **STATES & A11Y:** Image error fallback to neutral `3:4` frame, empty filter reset state, `:focus-visible` outlines, `16px` mobile inputs, `useReducedMotion()` / `prefers-reduced-motion`.
- **SEO & GEO:** Single `<h1>` per route, Schema.org `ClothingStore` + `Product` + `Article` JSON-LD, per-product Open Graph (`BDT`).
- **FINISH:** Zero `P0`/`P1` findings from `detect_slop.py`, `npm run build` clean, verified across `1440x900` and `390x844`.
