# Design System: One Point Plus

## 1. Visual Thesis & Anti-References
- **THESIS:** A distinctive Bangladeshi menswear and babywear retail storefront (`One Point Plus`) pairing authoritative Deep Midnight Navy (`#0E1525`) navigation and Warm Amber (`#C87D20`) tailoring accents with a stark `#FFFFFF` 5-column product canvas and Warm Ivory (`#FAF8F5`) editorial lookbook bands.
- **OWN-WORLD:** Dhaka apparel showroom and folded knitwear table under clean daylight: midnight navy woven neck labels, warm amber size-tag accents, ivory fabric swatch cards, sharp `1px` garment rules, and direct Messenger/COD order slips.
- **Color Strategy:** **Restrained Navy & Ivory Retail + Warm Amber Accent** — Midnight Navy (`#0E1525`) masthead and primary CTAs, Warm Ivory (`#FAF8F5`) editorial contrast bands, Crisp White (`#FFFFFF`) dense catalog canvas, and Warm Amber (`#C87D20`) active indicators & tailoring highlights.
- **Anti-References (Refused Patterns):**
  - Zero purple/indigo/cyan gradients, neon glows, or blurred ambient orbs.
  - Zero glassmorphism (`backdrop-blur` frosted cards).
  - Zero rounded-2xl SaaS cards with drop shadows or resting box-shadows.
  - Zero generic 3-column icon feature boxes, eyebrow pill tags (`NEW`, `HOT`, `TRENDING` spam), or emoji icons.
  - Zero fake star ratings, fake review counts, or countdown timers.

---

## 2. Color Tokens
| Token | Value | Role & Contrast Note |
|---|---|---|
| `--color-bg` | `#FFFFFF` | Primary catalog & page canvas |
| `--color-ivory` | `#FAF8F5` | Editorial lookbook, Fabric Guide band, trust strip |
| `--color-surface` | `#F4F1EB` | Neutral photo placeholder frames, subtle table stripes, mega-menu left rail |
| `--color-surface-raised` | `#FFFFFF` | Floating drawers, modals, mega-menu panel (`1px` border + `--shadow-overlay`) |
| `--color-header` | `#0E1525` | Deep Midnight Navy top navigation bar & category strip |
| `--color-header-text` | `#FFFFFF` | Header wordmark & icon contrast (`18.1:1` on `#0E1525`) |
| `--color-text` | `#0E1525` | Primary product titles, prices, headings (`18.1:1` on `#FFFFFF`) |
| `--color-text-muted` | `#4A5264` | Secondary metadata, fabric tags, captions (`7.8:1` on `#FFFFFF`) |
| `--color-border` | `#E5E2DC` | `1px` structural hairlines, dividers, input borders |
| `--color-border-strong` | `#0E1525` | Active variant chip border, focus ring, primary button border |
| `--color-primary` | `#0E1525` | Primary action CTA (`Add to Cart`, `Confirm COD Order`) |
| `--color-primary-contrast` | `#FFFFFF` | Text on `--color-primary` (`18.1:1`) |
| `--color-accent` | `#C87D20` | Warm Amber active nav underline, badges, hover highlights |
| `--color-accent-ink` | `#9A5D12` | High-contrast amber text on light `#FFFFFF` / `#FAF8F5` (`5.14:1`) |
| `--color-fb` | `#0866FF` | Used strictly for the official "Order via Facebook Inbox" action paired with `#FFFFFF` text (`4.65:1`) |
| `--color-danger` | `#B91C1C` | Form validation error & cancelled order state (`6.47:1` on `#FFFFFF`) |
| `--color-success` | `#15803D` | COD confirmed / delivered state (`5.13:1` on `#FFFFFF`) |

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
- **Spacing Unit:** `4px` (`0.25rem`) base. Product grid gaps: `12px` mobile (`gap-3`), `16px` desktop (`gap-4`).
- **Grid Architecture:**
  - Desktop (`>= 1280px`): **5 columns** (`grid-cols-5`)
  - Small Desktop / Laptop (`1024px–1279px`): **4 columns** (`grid-cols-4`)
  - Tablet (`640px–1023px`): **3 columns** (`grid-cols-3`)
  - Mobile (`< 640px`): **2 columns** (`grid-cols-2`)
- **Product Card Geometry:**
  - Zero outer card border, zero background box, zero resting shadow.
  - Image frame: strict `aspect-[3/4]` (`3:4` portrait), `object-cover`, `0px` radius, smooth `scale-[1.03]` hover zoom.
  - Below image (`pt-2`):
    1. Interactive circular color swatches (`14px` color dots with active `#0E1525` ring) showing available garment colors.
    2. Single-line truncated product title (`truncate`, `text-[13px] font-medium text-[#0E1525]`).
    3. Price + Quick-Add row (`flex items-center justify-between gap-2 mt-1`):
       - Left: Bold price (`font-bold text-[14px] tabular-nums`, e.g., `৬৫০ টাকা` / `650 Tk`, or `ইনবক্সে দাম জানুন`).
       - Right: Compact pill quick-add button (`h-7 px-2.5 rounded-full border border-[#E5E2DC] bg-white hover:border-[#0E1525]`).
- **Radii (Max 3 Steps — Sharp Retail Geometry):**
  - `--radius-none`: `0px` (product images, mega-menu panel, header search box)
  - `--radius-sm`: `2px–4px` (buttons, HeroUI inputs, selects, modal/drawer frames, variant chips)
  - `--radius-pill`: `9999px` (circular color swatches, mega-menu circular thumbnails, quick-add pill icon button)
- **Depth Model:**
  - Resting surfaces: `0` shadow; separated by `1px solid var(--color-border)`.
  - Floating layers only (Mega-menu dropdown, Cart Drawer, Modals): `--shadow-overlay: 0 4px 16px rgba(14, 21, 37, 0.10)` + `1px solid #E5E2DC`.
- **Motion (`framer-motion`):**
  - Micro-interactions: `150ms–240ms cubic-bezier(0.22, 1, 0.36, 1)` on `transform` and `opacity` only.
  - Navbar shared-element `layoutId="nav-active-bar"` warm-amber underline gliding between hovered/active categories.
  - Mega-menu `AnimatePresence` drop-reveal with `0.03s` stagger on circular category thumbnails.
  - Full `useReducedMotion()` and `@media (prefers-reduced-motion: reduce)` disablement of spatial transforms.
- **Browser Craft Floor:**
  - `::selection` -> `#0E1525` background, `#FFFFFF` text.
  - `caret-color` -> `#0E1525`.
  - `:focus-visible` -> `2px solid #0E1525`, `outline-offset: 2px`.
  - Minimum `44px x 44px` touch targets for primary mobile buttons and header icon triggers.

---

## 5. Graphic Language (Micrographics)
- **Source world:** Bangladeshi garment tailoring & woven hangtags — crisp `1px` sizing rules, flat stitched borders, geometric `1•+` hangtag mark, and hairline fabric swatch dividers.
- **Construction:** `--stroke-icon: 1.5px` on a `24px` grid; round caps and joins; `currentColor` only.
- **Icon family:** `lucide-react` (`^1.91.0`) exclusively — plus the single custom `BrandLogo` (`tailor-tag-1plus`) SVG mark drawn on the same `24x24` grid with `1.5px` stroke and `currentColor`.
- **Sizes:** `--icon-sm: 16px`, `--icon-md: 20px`, `--icon-lg: 24px`.
- **Motif inventory:**
  1. `tailor-tag-1plus`: Minimal geometric notched hangtag SVG enclosing `1•+` emblem in `BrandLogo.tsx`.
  2. `garment-frame`: Neutral `3:4` warm-ivory/stone placeholder frame with woven-tag center icon + `"Upload Real Photo"` label for pending owner photography.
  3. `cod-seal`: Flat `1px`-bordered rectangular trust stamp (`সারা দেশে ক্যাশ অন ডেলিভারি · ৮০ / ১২০ টাকা`).
  4. `quality-tick`: Single-stroke check + `"ডেলিভারির আগে কোয়ালিটি চেক"` badge rule.
  5. `fb-inbox-mark`: Facebook Inbox vector icon paired with `"ফেসবুক ইনবক্সে অর্ডার করুন"`.
  6. `fabric-swatch-rule`: Hairline horizontal divider separating fabric specification rows (`Cotton`, `Pique`, `Linen`, `Silk`, `Wool`, `Fleece`).
- **Never:** Sparkles, 3D blobs, AI-generated garment renders, confetti, emoji icons, or gradient badges.

---

## 6. 6-Block Direction Contract (Storefront Summary)
- **THESIS:** A Dhaka-first menswear & babywear retail brand (`One Point Plus`) combining Midnight Navy authority, Warm Amber tailoring accents, and Warm Ivory editorial lookbook pacing with real garment photography and 2-tap COD / Facebook Inbox ordering.
- **OWN-WORLD:** Deep navy storefront masthead (`#0E1525`), warm ivory editorial bands (`#FAF8F5`), crisp white 5-column catalog sheet (`#FFFFFF`), `3:4` garment frames, interactive color swatch dots, and tabular `Tk` typography.
- **FIRST VIEWPORT:** Sticky Midnight Navy header + Bangla category bar opening directly into an asymmetric `7/5` Lookbook Hero (Bangla seasonal headline + dual `3:4` featured garment showcase for Winter Hoodie `950 Tk` and Pique Polo `650 Tk`) and the 5-column product grid right below.
- **STATES & A11Y:** Explicit neutral placeholders, empty filter reset state, `:focus-visible` outlines, `16px` mobile inputs, `useReducedMotion()` / `prefers-reduced-motion`.
- **SEO & GEO:** Single `<h1>` per route, Schema.org `ClothingStore` + `Product` + `Article` JSON-LD, per-product Open Graph (`BDT`) for Facebook sharing.
- **FINISH:** Zero `P0`/`P1` findings from `detect_slop.py`, `npm run build` clean, verified across `1440x900` and `390x844`.
