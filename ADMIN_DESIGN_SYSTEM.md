# One Point Plus — Admin Command Center Design System (Anti-AI-Slop)

> **Scope:** Visual, layout, typography, and component contract for the Phase 2 Admin Command Center mounted exclusively at `/opp-hq-9x4m`.
> **Ethos:** **Sunlit Editorial Operations** — high-legibility operational clarity modeled after bespoke Dhaka apparel studio ledgers and tailoring order books. Zero generic SaaS dark-mode tropes, zero AI-slop widgets.

---

## 1. Anti-AI-Slop Refusals (Hard Bans)

The Admin UI MUST NOT contain:
- Purple/indigo/cyan gradients, neon glows, blurred orbs, or glassmorphism (`backdrop-blur`).
- Storefront shell leakage: **100% isolated** from the storefront `<Header>`, announcement ribbon, mega-menu, cart drawer, `<Footer>`, and customer AI chat widget.
- AI-slop navigation clutter — the following legacy/low-value tabs are **permanently removed** from the Admin Command Center:
  - `Abandoned Carts`
  - `Logs & Growth`
  - `Customer Messages`
- Resting card shadows (`shadow-lg`, `shadow-xl`), floating emoji icons, fake sparklines, or invented analytics benchmarks.
- Hidden logout buttons buried inside collapsed dropdown menus.

---

## 2. Sunlit Editorial Color Tokens

| Role | Token | Hex | Usage |
|---|---|---|---|
| Sidebar Surface | `--admin-sidebar` | `#16221F` | Deep Pine-Charcoal navigation rail (desktop fixed `248px`, mobile slide-over drawer) |
| Sidebar Text | `--admin-sidebar-text` | `#F5F1E8` | Nav labels, brand wordmark, operator role badge |
| Sidebar Active | `--admin-sidebar-active` | `#0F4C4B` | Active nav item fill / left `3px` indicator accent |
| Workspace Canvas | `--admin-canvas` | `#FFFBF4` | Sunlit Warm Paper page canvas |
| Card / Table Surface | `--admin-surface` | `#FFFFFF` | KPI cards, order tables, CRM rows, modal dialogs |
| Hairline Border | `--admin-border` | `#D8CEBD` | `1px solid #D8CEBD` structural borders, table dividers, input outlines |
| Primary Accent | `--admin-accent` | `#0F4C4B` | Primary CTAs, active tabs, focus rings, Pathao readiness badges |
| Accent Hover | `--admin-accent-hover` | `#0B3A39` | Primary button hover state |
| Primary Ink | `--admin-ink` | `#16221F` | Headings, order codes, BDT amounts, customer names |
| Muted Ink | `--admin-ink-muted` | `#5B6561` | Table headers, timestamps, secondary metadata |
| Danger / Cancelled | `--admin-danger` | `#B42318` | Destructive actions, Logout hover, `CANCELLED` badge, lockout alert |
| Warning / Pending | `--admin-warning` | `#B54708` | `PENDING` orders, low-stock alerts, Turnstile-pending notice |
| Success / Delivered | `--admin-success` | `#067647` | `DELIVERED` orders, 2FA Active badge, COD collected state |

---

## 3. Typography & Numeric Precision

- **Display / English UI & Data:** `Inter` (`font-variant-numeric: tabular-nums` enforced on all prices `৳`, order codes `OPP-XXXX`, phone numbers, dates, and stock counts).
- **Bangla Support:** `Hind Siliguri` for Bangla product titles and customer addresses.
- **Scale:**
  - Page Title (`<h1>`): `22px` (`1.375rem`), `font-weight: 600`, tracking `-0.02em`, `#16221F`.
  - Section Heading (`<h2>`): `16px` (`1rem`), `font-weight: 600`, `#16221F`.
  - KPI Metric Value: `28px` (`1.75rem`), `font-weight: 700`, `tabular-nums`.
  - Table Header: `11px` (`0.6875rem`), uppercase, `font-weight: 600`, tracking `0.06em`, `#5B6561`.
  - Body / Table Cell: `14px` (`0.875rem`) desktop, `16px` floor on all `<input>` / `<select>` controls to prevent iOS Safari zoom.

---

## 4. Layout Shell & Navigation Architecture

### Desktop (`>= 1024px`, verified at `1440×900`)
- **Fixed Left Pine Sidebar (`248px`, `#16221F`):**
  - Top wordmark: `One Point Plus` + subtle `HQ` monogram (single `lucide-react` icon grammar, `1.5px` stroke).
  - Exactly **5 primary navigation items**:
    1. `Overview`
    2. `Orders` (with live pending count pill)
    3. `Products`
    4. `Customers CRM`
    5. `Settings & Security`
  - Bottom operator footer: signed-in admin name + `OWNER` role + 2FA status dot.
- **Sticky Top Command Bar (`56px`, `#FFFFFF`, `1px solid #D8CEBD` bottom border):**
  - Left: Active tab title + live sync indicator (`15s` polling status).
  - Right: **Always-visible Logout button** (`LogOut` icon + `Logout` label, high-contrast `#16221F` border, `#B42318` hover state — never hidden in a dropdown).

### Mobile (`390×844`)
- Sidebar collapses into an accessible slide-over drawer triggered by a `44×44px` menu button on the left of the top bar.
- Top-right **Logout button remains always visible** (`min-h-[44px]`).
- Orders and CRM tables switch cleanly to stacked card rows with zero horizontal page overflow.

---

## 5. Geometry, Surfaces & Status Pill Grammar

- **Radii:** `4px` (`rounded`) on buttons/inputs/badges, `6px` (`rounded-md`) on cards/panels, `0px` on full-bleed table rows.
- **Borders over Shadows:** Every card uses `bg-[#FFFFFF] border border-[#D8CEBD]` with `0` resting shadow. Only modal dialogs and drawers use a restrained overlay shadow (`0 12px 32px rgba(22, 34, 31, 0.12)`).
- **5 Canonical Order Status Pills:**
  - `PENDING` — `#FEF0C7` fill / `#B54708` text / `#F7D68E` border
  - `CONFIRMED` — `#E0F2FE` fill / `#075985` text / `#BAE6FD` border
  - `SHIPPED` — `#E6F4F1` fill / `#0F4C4B` text / `#A7D7D2` border
  - `DELIVERED` — `#DCFCE7` fill / `#067647` text / `#86EFAC` border
  - `CANCELLED` — `#FEE2E2` fill / `#B42318` text / `#FCA5A5` border
- **Iconography:** Exclusively `lucide-react` at `16px` (`w-4 h-4`) and `18px` (`w-[18px] h-[18px]`), `strokeWidth={1.75}`. Zero mixed icon libraries.

---

## 6. Security Gate Screen (`/opp-hq-9x4m` Unauthenticated View)

- Centered single-column editorial card (`max-w-[420px]`) on `#FFFBF4` canvas with `1px solid #D8CEBD` border and `#FFFFFF` surface.
- Step 1: Email + Password + Cloudflare Turnstile widget (rendered automatically when `GET /api/admin/auth/security-config` returns `turnstileEnabled: true`).
- Step 2 (when `requiresTwoFactor: true`): Focused 6-digit TOTP numeric input (`inputMode="numeric"`, `autoComplete="one-time-code"`) + toggle for single-use backup recovery code.
- Lockout state (`429`): Displays exact countdown timer using `retryAfterSeconds` in crisp warning typography.
