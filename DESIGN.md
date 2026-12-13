# Design System: One Point Plus

## 1. Visual Thesis & Anti-References
- **THESIS:** High-density, sharp-edged Bangladeshi apparel retail catalog where real garment photography and unmistakable `Tk` pricing sit on a stark `#FFFFFF` merchandising canvas anchored by an authoritative `#000000` navigation bar.
- **OWN-WORLD:** Dhaka apparel showroom & folded knitwear table under clean daylight—crisp white garment tags, black woven neck labels, sharp `1px` size-chart rules, cotton/pique/wool textures, and direct Messenger/COD order slips.
- **Color Strategy:** **Restrained Monochrome Retail + Signal Accents** — Pure `#000000` top bar and primary retail CTAs on `#FFFFFF` catalog canvas, subtle `#F6F6F6` surface steps, `#111111` ink, and warm terracotta-amber `#B45309` reserved strictly for seasonal winter callouts / COD confirmation accents (high contrast `>= 4.5:1`).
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
| `--color-surface` | `#F6F6F6` | Neutral placeholder frames, subtle table stripes, mega-menu left rail |
| `--color-surface-raised` | `#FFFFFF` | Floating drawers, modals, mega-menu panel (separated by `1px` border + `--shadow-overlay`) |
| `--color-header` | `#000000` | Top navigation bar background (matches Screenshot 1) |
| `--color-header-text` | `#FFFFFF` | Header wordmark & icon contrast (`21:1` on `#000000`) |
| `--color-text` | `#111111` | Primary product titles, prices, headings (`18.8:1` on `#FFFFFF`) |
| `--color-text-muted` | `#555555` | Secondary metadata, fabric tags, captions (`7.4:1` on `#FFFFFF`) |
| `--color-border` | `#E5E5E5` | `1px` structural hairlines, dividers, input borders |
| `--color-border-strong` | `#111111` | Active variant chip border, focus ring, primary button border |
| `--color-primary` | `#111111` | Primary action CTA (`Add to Cart`, `Confirm COD Order`) |
| `--color-primary-contrast` | `#FFFFFF` | Text on `--color-primary` (`18.8:1`) |
| `--color-accent` | `#B45309` | Seasonal winter indicator & active focus highlight (`5.02:1` on `#FFFFFF`) |
| `--color-fb` | `#0866FF` | Used strictly for the official "Order via Facebook Inbox" action when paired with `#FFFFFF` text (`4.65:1`) |
| `--color-danger` | `#B91C1C` | Form validation error & cancelled order state (`6.47:1` on `#FFFFFF`) |
| `--color-success` | `#15803D` | COD confirmed / delivered state (`5.13:1` on `#FFFFFF`) |

---

## 3. Typography (2 Families Max, 3 Body Steps)
- **Bangla UI & Body Family (`--font-bn`):** `Hind Siliguri` (loaded via `next/font/google`, weights `400`, `500`, `600`, `700`), `font-variant-numeric: tabular-nums`.
- **English Brand, Prices & Numerals (`--font-en`):** `Inter` (loaded via `next/font/google`, weights `400`, `500`, `600`, `700`), `font-variant-numeric: tabular-nums`.
- **Scale (3 body steps below Hero):**
  - `--text-display`: `clamp(1.75rem, 3vw, 2.5rem)` (`28px–40px`, `font-weight: 700`, tracking `-0.025em`) — page/hero `<h1>`
  - `--text-heading`: `clamp(1.25rem, 2vw, 1.5rem)` (`20px–24px`, `font-weight: 600`, tracking `-0.015em`) — section `<h2>`
  - `--text-body`: `1rem` (`16px` mobile floor; prevents iOS zoom on inputs, used for copy & editorial prose at `45ch–68ch`)
  - `--text-sm`: `0.8125rem` (`13px` — product card title, price row, metadata, category strip links)
  - *Note:* Dense admin tables may use `0.75rem` (`12px`) for secondary timestamps/SKU metadata only.

---

## 4. Spatial, Radius & Depth Rules (HeroUI Override Contract)
- **Spacing Unit:** `4px` (`0.25rem`) base. Product grid gaps: `12px` mobile (`gap-3`), `16px` desktop (`gap-4`).
- **Grid Architecture (Match Screenshot 2):**
  - Desktop (`>= 1280px`): **5 columns** (`grid-cols-5`)
  - Small Desktop / Laptop (`1024px–1279px`): **4 columns** (`grid-cols-4`)
  - Tablet (`640px–1023px`): **3 columns** (`grid-cols-3`)
  - Mobile (`< 640px`): **2 columns** (`grid-cols-2`)
- **Product Card Geometry:**
  - Zero outer card border, zero background box, zero resting shadow.
  - Image frame: strict `aspect-[3/4]` (`3:4` portrait), `object-cover`, `0px` radius (or `2px` max).
  - Below image (`pt-2`):
    1. Single-line truncated product title (`truncate`, `text-[13px] font-normal text-[#111111]`).
    2. Price + Quick-Add row (`flex items-center justify-between gap-2 mt-1`):
       - Left: Bold price (`font-bold text-[14px] tabular-nums`, e.g., `৳650` / `650 Tk`, or `ইনবক্সে দাম জানুন` in `#555555` medium weight).
       - Right: Compact pill quick-add button (`h-7 px-2.5 rounded-full border border-[#D4D4D4] bg-white hover:border-[#111111]`, containing `ShoppingBag` + `+` or `ShoppingCart` icon, matching Screenshot 2).
- **Radii (Max 3 Steps — Sharp Retail Geometry):**
  - `--radius-none`: `0px` (product images, mega-menu panel, header search box)
  - `--radius-sm`: `2px–4px` (buttons, HeroUI inputs, selects, modal/drawer frames, variant chips)
  - `--radius-pill`: `9999px` (strictly for mega-menu circular category thumbnails and the card quick-add pill icon button)
- **Depth Model:**
  - Resting surfaces: `0` shadow; separated by `1px solid var(--color-border)`.
  - Floating layers only (Mega-menu dropdown, Cart Drawer, Modals): `--shadow-overlay: 0 4px 16px rgba(0, 0, 0, 0.08)` + `1px solid #E5E5E5`.
- **Motion:**
  - Micro-interactions: `140ms cubic-bezier(0.23, 1, 0.32, 1)` on `transform`, `opacity`, `border-color`, `background-color`.
  - Tactile button press: `active:scale-[0.98]`.
  - Full `@media (prefers-reduced-motion: reduce)` disablement of spatial transforms.
- **Browser Craft Floor:**
  - `::selection` -> `#111111` background, `#FFFFFF` text.
  - `caret-color` -> `#111111`.
  - `:focus-visible` -> `2px solid #111111`, `outline-offset: 2px` (never HeroUI glowing blue ring).
  - Minimum `44px × 44px` touch targets for primary mobile buttons and header icon triggers.

---

## 5. Graphic Language (Micrographics)
- **Source world:** Bangladeshi garment tailoring & woven hangtags — crisp `1px` sizing rules, flat stitched borders, geometric hanger/tag silhouettes, and clean hairline dividers.
- **Construction:** `--stroke-icon: 1.5px` on a `24px` grid; round caps and joins; `currentColor` only.
- **Icon family:** `lucide-react` (`^1.91.0`) exclusively — never mix icon libraries or use raw emojis.
- **Sizes:** `--icon-sm: 16px`, `--icon-md: 20px`, `--icon-lg: 24px`.
- **Motif inventory:**
  1. `garment-frame`: Neutral `3:4` `1px` dashed/hairline placeholder frame with subtle woven-tag center icon + `"Upload Real Photo"` label for pending owner photography.
  2. `cod-seal`: Flat `1px`-bordered rectangular trust stamp (`COD Nationwide · 80 / 120 Tk`).
  3. `quality-tick`: Single-stroke check + `"Quality Checked Before Dispatch"` badge rule.
  4. `fb-inbox-mark`: Monochrome / official Facebook Messenger/MessageCircle vector icon paired with `"Order via Facebook Inbox"`.
  5. `fabric-swatch-rule`: Hairline horizontal divider separating fabric specification rows (`Cotton`, `Pique`, `Linen`, `Silk`, `Wool`, `Fleece`).
- **Never:** Sparkles, 3D blobs, AI-generated garment renders, confetti, emoji icons, or gradient badges.

---

## 6. 6-Block Direction Contract (Storefront Summary)
- **THESIS:** An established, high-density Bangladeshi menswear & babywear catalog (`One Point Plus`) built around real garment photos, instant Tk/inbox clarity, and 2-tap COD or Facebook Inbox ordering.
- **OWN-WORLD:** Crisp white catalog sheet (`#FFFFFF`), solid black storefront masthead (`#000000`), `3:4` garment portrait frames, tabular `Tk` typography, and woven fabric spec tables.
- **FIRST VIEWPORT:** Sticky black header + scrollable category bar (`y = 0`) opening directly into a tight, zero-bloat seasonal Winter banner strip (`<= 20` words, single CTA) and the 5-column product grid immediately visible above the fold.
- **STATES & A11Y:** Explicit skeleton placeholders (neutral `#F6F6F6` pulse-free static or subtle shimmer), empty filter reset state, inline API fallback indicator if backend offline, `:focus-visible` outlines, `16px` mobile inputs, `prefers-reduced-motion`.
- **SEO & GEO:** Single `<h1>` per route, Schema.org `Organization` + `Product` + `Article` JSON-LD, per-product Open Graph (`og:title`, `og:description`, `og:image`, `product:price:amount` in `BDT`) for Facebook link previews.
- **FINISH:** Zero `P0`/`P1` findings from `detect_slop.py`, `npm run build` clean, verified across `1440x900` and `390x844`.
