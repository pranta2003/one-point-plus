# One Point Plus — Clean Panjabi Checkout, Single-Page Luxury Receipt & Admin Live Order Alerts Plan

## Scope & Guardrails
- **Repositories:** `E:\one-point-plus` (Next.js frontend) and `E:\one-point-plus-backend` (Express + Prisma + Neon PostgreSQL backend).
- **Untouched Files:** Never modify `.env`, `.env.local`, `.kilo/`, `.kilocodeignore`, `.rooignore`, `contact.html`, or `portfolio.html`. Never run `git add .` — stage only modified/added source files.
- **On Hold (Out of Scope):** Employee/delivery-man login, Agora-style live order tracking, and Pathao Merchant API integration remain on hold for a future phase.

---

## 1. Clean Free-Delivery UX Rule (Panjabi Orders)

When `hasPanjabiInCart(cart)` is `true` (or an existing order has `delivery_charge_tk === 0`), delivery is unconditionally free nationwide across Bangladesh. Showing Inside/Outside Dhaka fee selectors or a `ডেলিভারি চার্জ: ৳০` line adds redundant cognitive noise.

### `components/layout/CartModal.tsx`
- **When `hasPanjabiInCart(cart)` is `true`:**
  - Completely **remove** the `"ডেলিভারি জোন নির্বাচন করুন"` / `"Select Delivery Zone"` label and the Inside Dhaka / Outside Dhaka toggle buttons.
  - Completely **remove** the separate `"ডেলিভারি চার্জ: ফ্রি (৳০)"` row from the price summary.
  - Show **one** calm, understated single-line confirmation note (`"সারা বাংলাদেশে ফ্রি ডেলিভারি"` / `"Free Nationwide Delivery"`), followed directly by `"সর্বমোট"` (`Total`) and the Checkout CTA.
  - Mobile sticky footer shows `"সর্বমোট"` (`Total`) without redundant delivery-charge wording.
- **When `hasPanjabiInCart(cart)` is `false`:**
  - Keep the standard Inside Dhaka (`৳৮০`) / Outside Dhaka (`৳১২০`) zone selector and the `ডেলিভারি চার্জ` summary row unchanged.

### `components/checkout/CheckoutView.tsx`
- **When `hasPanjabiInCart(cart)` is `true`:**
  - Completely **hide** the `"ডেলিভারি জোন *"` selector from the shipping form.
  - Silently derive `delivery_zone` for backend courier records from `district` (`"dhaka"` / `"ঢাকা"` → `"inside_dhaka"`, otherwise `"outside_dhaka"`, defaulting to `"inside_dhaka"` when blank).
  - In the Order Summary card, **remove** the `"ডেলিভারি চার্জ: ফ্রি (৳০)"` row and display a subtle `"সারা বাংলাদেশে ফ্রি ডেলিভারি"` / `"Free Nationwide Delivery"` confirmation note cleanly beneath `"সর্বমোট"` (`Total Payable`).
- **When `hasPanjabiInCart(cart)` is `false`:**
  - Preserve standard Inside/Outside Dhaka zone buttons and `৳৮০` / `৳১২০` fee display.

---

## 2. Single-Viewport Luxury Order Receipt Redesign

Redesign `OrderConfirmationView.tsx`, `ReceiptHeader.tsx`, `ReceiptBody.tsx`, and `@media print` rules in `app/globals.css` in One Point Plus's **Sunlit Editorial** visual language (`#FFFBF4`, `#16221F`, `#0F4C4B`, `#D8CEBD`, `Cormorant Garamond` / `Plus Jakarta Sans` / `Hind Siliguri`), inspired by Apple / Stripe / luxury atelier invoices.

### Layout & Viewport Budget
- **Desktop (`1440×900`):** Header occupies `~149px`; the entire `#order-receipt-card` (header, 2-column metadata strip, item table, total row, footer note, Print button, and primary bottom CTA buttons) fits comfortably within `~520–620px` so the complete receipt + actions are 100% visible above the fold with zero `Ctrl -` zoom-out or clipping.
- **Mobile (`390×844`):** Clean vertical hierarchy with compact padding (`p-4`), zero horizontal overflow, and readable tabular numbers.
- **Single-Page A4 Print (`@media print`):**
  - `@page { size: A4; margin: 12mm; }`
  - Hide site header, footer, floating utility rail, overlays, and `.print:hidden` action buttons.
  - Ensure `#order-receipt-card` fits cleanly on **1 single A4 page** with crisp borders and zero awkward page breaks.

### Visual Bug Fixes & Clean Free-Delivery Display
1. **Fix empty payment-status pill:** Map all backend `PaymentStatus` values (`unpaid`, `pending`, `paid`, `partial`, `refunded`, `verification_pending`, `failed`, `cancelled`) to clean BN/EN labels so `unpaid` COD orders never render an empty grey box.
2. **Clean Free Delivery receipt presentation:** When `order.delivery_charge_tk === 0`:
   - Hide `ঢাকার ভিতরে / বাইরে` clutter and hide the `ডেলিভারি চার্জ: ৳০` line.
   - Show a crisp teal badge (`"ফ্রি ডেলিভারি"` / `"Free Delivery"`) alongside `"ক্যাশ অন ডেলিভারি (COD)"` (or the selected payment method).
   - Go straight from the item rows to the bold **`সর্বমোট`** (`Total`) bar.
3. **Fix stray leading middots (`· S` / `· M`):** Filter out empty/whitespace/default colour values before joining with `·`, rendering clean `S` / `M` when no colour is specified.

---

## 3. Admin Panel (`/admin`) Live Order Notifications & Pathao-Ready Workflow

Upgrade `AdminShell.tsx`, `AdminOrdersTab.tsx`, and `AdminLogin.tsx` (plus backend check on `adminAuth.ts` / `adminOrders.ts`) so the store owner never misses an incoming order.

### Live New-Order Polling & Alerts (`AdminShell.tsx`)
- Auto-poll `GET /api/admin/orders?page=1&limit=20` every **15 seconds** while authenticated on `/admin`.
- Pause polling automatically when `document.visibilityState === "hidden"` and trigger an immediate refresh upon tab visibility/focus return.
- Persist `opp_admin_last_seen_order_at` in `localStorage` to track unread incoming orders:
  - **Top bar & Orders tab badge:** Crisp `"নতুন অর্ডার (X)"` / `"New Orders (X)"` pill badge when unread orders exist (plus live polling status indicator).
  - **Dismissible top alert banner:** Appears whenever new orders arrive (`"নতুন অর্ডার এসেছে: OPP-XXXX — [Customer Name] (৳X,XXX)"`) with a direct **"দেখুন"** (`View`) CTA that switches to the Orders tab, opens that order's inspector drawer, and updates `last_seen`.
  - **Browser Notification + Soft Chime toggle:** `"নোটিফিকেশন অ্যালার্ট চালু/বন্ধ"` toggle using the Web Notification API (requesting permission only on explicit user opt-in) and a lightweight Web Audio API two-tone soft chime (zero external audio files).

### Orders List Upgrade & 1-Click "Copy for Pathao" (`AdminOrdersTab.tsx`)
- Display for every order: Order Code (`OPP-XXXX`), formatted timestamp, Customer Name, clickable `tel:` phone link, full address + district, Payment Method (`COD`, etc.), itemized summary with clean Size/Color/Qty formatting, Total (`৳`), and inline **Status dropdown** (`new`, `pending`, `confirmed`, `packed` [Processing], `shipped`, `delivered`, `cancelled`, `returned`) with instant save and audit logging.
- Add a 1-click **`"কপি (পাঠাও)"` / `"Copy for Pathao"`** button on every order row/card and inside the order detail drawer that copies a structured courier-ready block:
  `Order ID | Name | Phone | Address | District | COD Amount | Items`
  with inline `"কপি হয়েছে"` / `"Copied"` confirmation state.

---

## 4. Strict Admin Credential Security & Verification

- **Repository Security Audit:** Scan both `E:\one-point-plus` and `E:\one-point-plus-backend` (including `README.md`, `components/`, `src/`, and git history checks) to verify **zero** hardcoded admin passwords, default credentials, or client-side admin login shortcuts exist in tracked files or bundles.
- **Private Neon PostgreSQL Admin Account:** Inspect `AdminUser` in Neon PostgreSQL via a one-off local Prisma command (never printing `.env` or secrets), upsert ONE secure owner admin account (`admin@onepointplus.bd` or existing owner account) with a cryptographically random 16-character password hashed via `bcryptjs` (cost 12), clear lockouts, and print ONLY the private admin login URL, email/ID, and password in the local terminal summary — never writing credentials to any file or commit.
- **Live Verification:** Confirm `GET /api/admin/orders` returns `401` without a valid admin JWT, confirm live login succeeds against `https://one-point-plus-backend.onrender.com/api/admin/auth/login`, and verify `/admin` loads all live orders including `OPP-1002`.

---

## 5. Atomic Commit & QA Plan
1. `docs(ux): add Panjabi clean checkout, 1-page receipt, and admin live order alerts plan`
2. `feat(checkout): remove delivery zone and 0-fee clutter for free-delivery Panjabi orders`
3. `feat(receipt): redesign order confirmation receipt into single-viewport A4 editorial invoice`
4. `feat(admin): add 15s live order alerts, Web Audio chime, inline status, and Copy for Pathao`
5. Backend commit only if any backend code adjustment is needed (none fabricated).
6. Run `npx tsc --noEmit` & `npm run build` in both repos, push to `origin main`, deploy frontend to Vercel, verify Render backend, and run live headless Chromium QA at `1440×900` & `390×844` in `BN` & `EN`.
