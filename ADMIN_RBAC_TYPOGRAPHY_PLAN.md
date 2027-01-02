# Admin Console RBAC (`OWNER` vs `MANAGER`) & Editorial Typography Upgrade Plan

**Scope:** `E:\one-point-plus` (Next.js App Router Operations Console at `/opp-hq-9x4m`) and `E:\one-point-plus-backend` (Express + Prisma + Neon PostgreSQL + Redis).  
**Out of Scope (On Hold):** Live Pathao Merchant API booking calls and Agora-style live delivery-man tracking remain on hold.

---

## 1. Strict RBAC Permission Matrix (`OWNER` vs `MANAGER`)

The `AdminUser` model (`role: AdminRole` with `OWNER | MANAGER | SUPPORT`, `is_active: Boolean`) already exists in Neon PostgreSQL. `requireAdmin` verifies the JWT (`scope: "opp_admin"`) and checks `adminUser.is_active === true` against PostgreSQL on every request, guaranteeing an **instant kill-switch** when an account is suspended.

A strict `requireOwner` middleware returns **HTTP `403` (`OWNER_REQUIRED`: `"Owner permission required"`)** for any authenticated non-`OWNER` admin.

| Capability / Endpoint | `OWNER` | `MANAGER` | Enforcement |
| :--- | :---: | :---: | :--- |
| Sign in & verify own 2FA (`POST /api/admin/auth/login`, `/verify-2fa`) | Allowed | Allowed (if `is_active`) | Inactive accounts blocked (`403` on login, `401` on existing JWT) |
| View own profile (`GET /api/admin/auth/me`) | Allowed | Allowed | `requireAdmin` |
| Change **own** password (`POST /api/admin/auth/change-password`) | Allowed | Allowed | Scoped strictly to `req.admin.id` |
| Configure **own** TOTP 2FA (`POST /api/admin/auth/2fa/setup`, `/enable`, `/disable`) | Allowed | Allowed | Scoped strictly to `req.admin.id` |
| View Overview KPIs & recent orders (`GET /api/admin/overview`) | Allowed | Allowed | `requireAdmin` |
| View, search, filter, inspect, print receipts, Copy for Pathao (`GET /api/admin/orders*`) | Allowed | Allowed | `requireAdmin` |
| Update order status, payment status & Pathao courier fields (`PATCH /api/admin/orders/:id*`) | Allowed | Allowed | `requireAdmin` + audit logged under manager's username |
| View & inspect Customers CRM (`GET /api/admin/customers*`) | Allowed | Allowed | `requireAdmin` |
| View Products & Inventory (`GET /api/admin/products`) | Allowed | Allowed (Read-Only) | `requireAdmin`; UI hides Add/Edit/Delete/Stock mutation controls |
| **Create / Edit / Delete Products & Variant Stock** (`POST`/`PATCH`/`PUT`/`DELETE /api/admin/products*`, `/admin/variants/:id`) | Allowed | **BLOCKED (`403`)** | `requireAdmin` + `requireOwner`; UI buttons hidden |
| **Create / Edit / Delete Posts** (`POST`/`PATCH`/`DELETE /api/admin/posts*`) | Allowed | **BLOCKED (`403`)** | `requireAdmin` + `requireOwner` |
| **Edit Live Storefront Settings** (`PATCH`/`PUT /api/admin/settings`) | Allowed | **BLOCKED (`403`)** | `requireAdmin` + `requireOwner`; Settings card hidden for `MANAGER` |
| **Clear IP / Email Lockouts** (`POST /api/admin/auth/lockout/clear`) | Allowed | **BLOCKED (`403`)** | `requireAdmin` + `requireOwner` |
| **List Team Accounts** (`GET /api/admin/team`) | Allowed | **BLOCKED (`403`)** | `requireAdmin` + `requireOwner`; never returns `password_hash` or `two_factor_secret` |
| **Create `MANAGER` Account** (`POST /api/admin/team`) | Allowed | **BLOCKED (`403`)** | `requireAdmin` + `requireOwner`; always forces `role: "MANAGER"`, min 12-char password, rejects duplicate emails |
| **Suspend / Activate `MANAGER`** (`PATCH /api/admin/team/:id/status`) | Allowed | **BLOCKED (`403`)** | `requireAdmin` + `requireOwner`; forbids targeting `OWNER` (`400`) |
| **Reset `MANAGER` Password / Disable Lost 2FA** (`POST /api/admin/team/:id/reset-password`) | Allowed | **BLOCKED (`403`)** | `requireAdmin` + `requireOwner`; min 12-char password, forbids targeting `OWNER` (`400`) |
| **Delete `MANAGER` Account** (`DELETE /api/admin/team/:id`) | Allowed | **BLOCKED (`403`)** | `requireAdmin` + `requireOwner`; forbids deleting `OWNER` (`400`) |

### Security Invariants
- `OWNER` never shares their password, email, or Google Authenticator 2FA with staff.
- API never exposes `password_hash`, `two_factor_secret`, or `two_factor_backup_codes` in any `/api/admin/team` response.
- API cannot create additional `OWNER` accounts, cannot suspend/reset/delete an `OWNER` account, and cannot escalate a `MANAGER` role.
- Suspending a `MANAGER` (`is_active: false`) invalidates their active JWT immediately on the very next API call via `requireAdmin`'s live DB check.

---

## 2. Editorial Typography & Readability Upgrade Spec (`/opp-hq-9x4m`)

Eliminate cramped `10px–12px` micro-text across the Operations Console while preserving the warm editorial sunlit palette (`#FFFBF4` canvas, `#FFFFFF` elevated cards, `#16221F` deep pine sidebar/ink, `#0F4C4B` retail teal accent, `#D8CEBD` hairline borders).

### Font Pairing & Optical Scale
- **English Display & Section Headings:** `Playfair Display` / `Cormorant Garamond` via `--font-promo-serif` (`font-editorial-promo`), `text-2xl sm:text-[26px]` (`24px–26px`), tracking `-0.015em`, weight `600`.
- **Bangla Headings & Body:** `Hind Siliguri` (`--font-hind`) with comfortable `leading-relaxed` (`1.6`) so Bengali conjuncts and vowel signs never clip vertically.
- **English UI Body:** `Plus Jakarta Sans` (`--font-jakarta`), crisp legibility across tables, controls, and forms.
- **Numeric Telemetry:** `tabular-nums` (`font-variant-numeric: tabular-nums`) enforced on all `৳` currency totals, order codes, phone numbers, dates, and inventory counts.

### Component Typography Scale

| Element | Previous | Upgraded Target |
| :--- | :--- | :--- |
| Top Bar & Section Headings | `16px–20px` sans | `text-2xl sm:text-[26px]` (`24px–26px`), `font-editorial-promo` (EN) / bold `Hind Siliguri` (BN), `tracking-[-0.015em]` |
| Card / Modal Subheadings | `14px–16px` | `text-[17px] sm:text-[18px] font-semibold` (`font-editorial-promo` in EN) |
| KPI Primary Numbers | `28px` | `text-[30px] sm:text-[34px] font-semibold tabular-nums leading-tight` |
| Sidebar Navigation Items | `13.5px` | `text-[15px] font-medium py-2.5` with `18px` unified stroke icons |
| Table Headers | `11px` | `text-xs` (`12px`) `font-semibold tracking-[0.08em] uppercase text-[#5C6662]` |
| Table / Card Primary Body (Order ID, Customer Name, Product Title, Phone, Total `৳`) | `12.5px–13px` | `text-[14.5px] sm:text-[15px] font-medium text-[#16221F]` (`tabular-nums` on `৳` & phones) |
| Secondary Metadata (Dates, Addresses, Variants, Slugs, Subtitles) | `10.5px–11.5px` | `text-[13px] sm:text-[13.5px] text-[#525E5A] leading-relaxed` |
| Buttons, Selects, Badges, Inputs | `11.5px–13px` | `text-[14px]`, `min-h-[40px]` inputs/selects, `px-3.5 py-2` buttons, tactile `active:scale-[0.98]` & visible `:focus-visible` |

### Orders Search Placeholder Fix (`AdminOrdersTab.tsx`)
- Replace overly long placeholder with concise, zero-clip copy:
  - **EN:** `"Search order, name, phone..."`
  - **BN:** `"অর্ডার কোড, নাম বা মোবাইল..."`
- Filter container flex sizing: `min-w-[240px] flex-1` on the search wrapper so zero characters clip at `1440×900` or `390×844`.

### OWNER-Only Team Access UI (`AdminSettingsTab.tsx`, `AdminShell.tsx`, `AdminProductsTab.tsx`)
- **For `OWNER`:**
  - Dedicated **"Team / Staff Access" (`টিম অ্যাক্সেস — ম্যানেজার`)** card in `AdminSettingsTab.tsx` displaying all team members (`OWNER` & `MANAGER` role badges, Active/Suspended indicator, 2FA badge, last login timestamp) and 1-click **Suspend / Activate**, **Reset Password** (inline modal/panel with optional 2FA reset), and **Remove** actions strictly on `MANAGER` rows.
  - Inline **`+ Add Manager`** form (`Full Name`, `Email`, `Temporary Password` with show/hide toggle and 1-click **Copy Credentials** button).
- **For `MANAGER`:**
  - Sidebar footer displays crisp `MANAGER` role badge.
  - `AdminSettingsTab.tsx` hides `Live Storefront Settings` and `Team / Staff Access`, displaying only their own `Change Password`, `Google Authenticator 2FA`, and `Security Shield Status`.
  - `AdminProductsTab.tsx` renders in read-only inventory mode (hides `+ Add Product`, `Edit`, `Delete`, active toggle mutations, and variant stock mutation buttons).

---

## 3. Live SQA Verification Matrix

### A. Backend RBAC Security & Kill-Switch Suite (Live Render API)
Using a temporary `sqa-manager@onepointplus.bd` account (permanently deleted before concluding SQA):
1. `OWNER` creates temporary `MANAGER` via `POST /api/admin/team` → **HTTP `201`**; response contains zero `password_hash` or `two_factor_secret`.
2. `GET /api/admin/team` as `OWNER` → **HTTP `200`**; response contains zero sensitive fields.
3. Temporary `MANAGER` logs in via `POST /api/admin/auth/login` → **HTTP `200`** with valid JWT.
4. `MANAGER` calls allowed operational endpoints: `GET /api/admin/overview`, `GET /api/admin/orders`, `GET /api/admin/customers`, `GET /api/admin/products` → **HTTP `200`**.
5. `MANAGER` privilege-escalation attempts (all MUST return **HTTP `403`**):
   - `GET /api/admin/team` → **`403`**
   - `POST /api/admin/team` → **`403`**
   - `PATCH /api/admin/settings` → **`403`**
   - `POST /api/admin/products` → **`403`**
   - `DELETE /api/admin/products/<id>` → **`403`**
   - `POST /api/admin/auth/lockout/clear` → **`403`**
6. `OWNER` attempts to suspend/delete `OWNER` → **HTTP `400`**.
7. **Instant Kill-Switch:** `OWNER` suspends `MANAGER` via `PATCH /api/admin/team/:id/status` (`{ is_active: false }`) → **HTTP `200`**. `MANAGER`'s **existing JWT** calling `GET /api/admin/orders` immediately returns **HTTP `401`** (`ADMIN_DISABLED`), and fresh login returns **HTTP `403`** (`ACCOUNT_DISABLED`).
8. **Cleanup:** `OWNER` deletes `sqa-manager@onepointplus.bd` via `DELETE /api/admin/team/:id` → **HTTP `200`**, verified absent in subsequent `GET /api/admin/team`.

### B. Live Chromium Typography, Layout & Role UI Verification (`1440×900` & `390×844`, `BN` & `EN`)
1. Computed `fontSize` assertions across Overview, Orders, Products, Customers, and Settings:
   - Primary table/card cells `>= 14px`
   - Secondary metadata `>= 13px`
   - Sidebar navigation items `>= 14.5px`
   - KPI numbers `>= 28px`
2. Orders search input placeholder verified with `0` visual clipping (`scrollWidth <= clientWidth` / full string visible).
3. `0px` horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`) on desktop (`1440×900`) and mobile (`390×844`) across both `BN` and `EN`.
4. `Team / Staff Access` card renders cleanly for `OWNER`; zero console errors or uncaught page errors.

### C. Storefront Regression Check
1. `GET /admin` → **HTTP `404`**.
2. `GET /` (Panjabi collection grid) → **HTTP `200`**, zero broken images/errors.
3. `GET /__/auth/handler` → **HTTP `200`**.
