# Product Context & Specification: One Point Plus (Frontend V1)

> **Status:** Draft for Owner / Lead Review (Spec-Driven Development — Phase 1)  
> **Scope:** Frontend Next.js storefront & owner admin UI. Backend (Neon Postgres + Prisma + REST API) lives in a separate repository and connects via `NEXT_PUBLIC_API_URL`.

---

## 1. Identity & Audience
- **Brand Name:** `One Point Plus` (always written in English, exact casing; wordmark rendered as `ONE POINT PLUS` in the top navigation bar)
- **Facebook Page:** `One Point Plus` (`page_id: 1571746892679063`)
- **Owner:** Ishan (Pranta Kumer Pandit)
- **Market:** Bangladesh nationwide (Dhaka & outside Dhaka)
- **Primary Audience:** Men and parents in Bangladesh shopping from mobile phones (arriving mainly from Facebook) and desktop browsers for everyday, office, winter, and baby clothing—valuing fabric comfort, clear pricing in `Tk`, and worry-free Cash on Delivery (COD).
- **Brand Promise:** *"নতুন পেজ, নতুন শুরু, কিন্তু আমাদের প্রতিশ্রুতি একটাই, ভালো মানের পোশাক, সঠিক দামে, নিশ্চিন্তে কেনাকাটা।"*
- **Seasonal Focus (December 2026):** Winter Collection leads (hoodies, jackets, sweatshirts, wool, fleece) alongside core Polos, Casual T-Shirts, Formal Shirts, and Baby's Clothing.

---

## 2. Surface Modes (Per Route)
| Route | Visitor Mode | Primary Job |
|---|---|---|
| `/` (Home) | **Persuade** | High-density retail discovery: black header + category mega-menu, Winter Collection focus, dense 5-column product grid, Fabric Guide teaser, COD trust strip. |
| `/shop` & `/shop/[category]` | **Persuade / Browse** | Filterable category catalog (category, fabric, price availability, sort) with 5-column desktop / 2-column mobile portrait grid. |
| `/products/[slug]` | **Persuade** | Multi-photo gallery (5–6 real photos / placeholders), colour & size variant selector, Tk price or `"ইনবক্সে দাম জানুন"`, direct COD quick-order / Add to Cart + Facebook Inbox CTA, and Fabric details. |
| `/fabric-guide` & `/fabric-guide/[slug]` | **Read** | Educational fabric articles (`Cotton`, `Pique`, `Linen`, `Silk`, `Wool`, `Fleece`) + selling/marketing posts in a clean `45ch–68ch` reading measure. |
| `/checkout` & `/order-confirmation/[id]` | **Operate** | Frictionless nationwide COD order form (Name, Mobile, Full Address, Inside/Outside Dhaka zone -> live `80 Tk` / `120 Tk` delivery math) + Facebook Inbox alternative + receipt confirmation. |
| `/about`, `/delivery-cod`, `/contact` | **Read** | Transparent brand story, COD & quality-check policy, and Facebook Inbox order help (no invented phone numbers or addresses). |
| `/admin` | **Operate** | Fast owner console (no hero banner): add/edit products & Tk/inbox pricing, manage 5–6 photo slots, update order statuses (`new` / `confirmed` / `shipped` / `delivered` / `cancelled`), and publish/schedule Fabric Guide posts. |

---

## 3. Stack & Constraints
- **Framework:** Next.js `16.5.1` (App Router, `src/` directory), React `19.3.1`, TypeScript `5`
- **Styling & UI Primitives:** Tailwind CSS v4 + `@heroui/react` (`^3.2.9` Drawers, Modals, Inputs, Select, Tabs, Pagination overridden to sharp `0px–4px` flat retail geometry) + `framer-motion` (strictly `140ms–220ms` `ease-out`, `prefers-reduced-motion` respected)
- **Icons:** `lucide-react` only (single library, `1.5px` stroke)
- **Database / Backend Separation:** **Zero Prisma or database code in this repository.** `src/lib/api.ts` communicates with `process.env.NEXT_PUBLIC_API_URL` and falls back cleanly to typed seed data in `src/lib/mock-data.ts` so every route is immediately verifiable.
- **Hydration Safety:** `suppressHydrationWarning` on `<html>` and `<body>` in `src/app/layout.tsx`.
- **Target Viewports & Languages:** Desktop (`1440px`), Tablet (`768px`), Mobile (`390px`); Bangla-first customer copy (`Hind Siliguri`) paired with English brand name and tabular pricing (`Inter`).
- **Performance & Sharing:** Fast load on mid-range Android phones, zero CLS (`3:4` explicit aspect ratios), per-product Open Graph meta tags + Schema.org JSON-LD for Facebook sharing & SEO.

---

## 4. Seed Catalog & Business Rules (Single Source of Truth)
### Confirmed Pricing
| Product | Price (`price_tk`) | Display | Notes |
|---|---|---|---|
| Men's Polo T-Shirt | `650` | `৬৫০ টাকা` / `650 Tk` | Launch product; pique & linen polo fabrics |
| Men's Winter Hoodie | `950` | `৯৫০ টাকা` / `950 Tk` | Launch product; fleece-lined winter styles |
| Men's Casual / Premium T-Shirt | `600` | `৬০০ টাকা` / `600 Tk` | Soft fabric, multiple colours |
| Formal Shirt | `null` | `ইনবক্সে দাম জানুন` | Office, meeting, special occasions |
| Winter Jacket | `null` | `ইনবক্সে দাম জানুন` | Winter collection |
| Sweatshirt | `null` | `ইনবক্সে দাম জানুন` | Winter collection |
| Silk Shirt (Party Look) | `null` | `ইনবক্সে দাম জানুন` | Featured in fabric-review content |
| Wool Sweater / Fleece Items | `null` | `ইনবক্সে দাম জানুন` | Featured in winter fabric-review content |
| Baby's Clothing (Initial Range) | `null` | `ইনবক্সে দাম জানুন` | Toggle-ready launch category |

### Delivery & Payment Rules
- **Payment Method:** Cash on Delivery (`cod`) nationwide only at launch.
- **Delivery Charges:** `80 Tk` (`inside_dhaka`) · `120 Tk` (`outside_dhaka`), dynamically computed in cart drawer and checkout summary (`subtotal + delivery_charge_tk = total_tk`).
- **Price-by-Inbox Items in Cart/Checkout:** Items with `price_tk === null` cannot be summed into a fixed COD total; UI clearly marks them as `"ইনবক্সে দাম নিশ্চিত করা হবে"` and offers one-click **"Order via Facebook Inbox"** with pre-filled product/colour/size text to copy or open Messenger/Page.

### Hard Content & Anti-Slop Boundaries
- **Always:** Real photos or clearly labeled neutral `3:4` `"Upload Real Photo"` placeholder frames; Bangla-first copy with `"One Point Plus"` in English; exact confirmed prices or `"ইনবক্সে দাম জানুন"`; `run detect_slop.py` after every major page.
- **Ask First:** Adding new categories to default visible nav (beyond Men's + Baby's + Winter/Polo/Formal/Fabric Guide), changing delivery charges or adding online payment (bKash/Nagad), adding phone/WhatsApp/shop address once owner confirms.
- **Never:** Generate AI product images; invent stock counts, discounts, star ratings, customer reviews, phone numbers, physical addresses, or delivery timeframes; commit secrets or Prisma/DB code into this frontend repo.

---

## 5. Out of Scope (Deferred to V2)
- **Women's Clothing Category:** Navigation config (`src/config/navigation.ts`) includes an `enabled: false` entry for `Women's Clothing` so it can be toggled on later with zero structural refactor.
- **Online Payments (bKash / Nagad / SSLCommerz):** Deferred until owner confirms post-launch.
- **Customer Accounts / Order History Login:** Account icon in header opens an Order Status Lookup / Facebook Inbox helper drawer in V1 rather than full auth.
- **Live Courier Tracking API (Steadfast / Pathao):** Deferred to backend V2.

---

## 6. Success Criteria (V1 Done Definition)
1. Header (`#000000` top bar, search bar, right icons, scrollable category strip) and full-width hover mega-menu ("Picks For You" & "Shop By Style" circular thumbnails) match the reference layout architecture cleanly on desktop and collapse cleanly to a drawer on mobile.
2. Home & Shop pages render a dense 5-column desktop (3-column tablet, 2-column mobile) `3:4` portrait grid with zero card borders/shadows, single-line title, Tk / inbox price, and bottom-right quick-add pill button.
3. Full COD flow works end-to-end against `api.ts` (with mock fallback): Variant selection -> Cart Drawer -> Checkout (`80 Tk` / `120 Tk` zone toggle) -> Confirmation screen + Facebook Inbox deep link.
4. Owner Admin UI (`/admin`) supports creating/editing products, managing up to 6 photo URLs/uploads, updating order statuses, and creating Fabric Guide posts.
5. `detect_slop.py` exits clean (`0` P0/P1 findings) on every major page and `npm run build` succeeds with zero TypeScript or hydration errors.
