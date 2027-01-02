# One Point Plus — Admin Security Architecture (4-Layer Defense Fortress)

> **Scope:** Hardened security specification for the One Point Plus Admin Command Center (`E:\one-point-plus` + `E:\one-point-plus-backend`).
> **Deferred / On Hold:** Employee & delivery-man multi-role login, Agora-style live order tracking, and live Pathao Merchant API dispatch calls.

---

## 1. Threat Model & Core Isolation Principles

| Risk Vector | Mitigation Layer | Enforcement Point |
|---|---|---|
| Automated scanners probing `/admin`, `/wp-admin`, `/dashboard` | Layer 1 — Secret Admin Portal Route | Next.js App Router (`app/opp-hq-9x4m`, `/admin` returns strict `404`) |
| Credential stuffing & brute-force login attempts | Layer 2 — Redis-backed IP + Email Lockout | `src/lib/adminBruteForce.ts` + `src/routes/adminAuth.ts` |
| Headless bot login floods | Layer 3 — Cloudflare Turnstile | Server-side verification against `challenges.cloudflare.com/turnstile/v0/siteverify` |
| Stolen or reused admin passwords | Layer 4 — Google Authenticator TOTP 2FA | `otplib` / `speakeasy` + `qrcode` + 8 single-use hashed backup codes |
| Cross-portal privilege escalation & account confusion | Hard Auth Isolation + Strict Scope RBAC | Customer auth (`403` for admin emails) + `requireAdmin` (`403` on customer / `admin_mfa` JWTs) |
| Customer Order IDOR (`GET /api/orders/:id`) | Ownership Verification | Authenticated `order.user_id === req.user.id` check |

### Zero-Leakage Rules
- Customer endpoints (`/api/auth/login`, `/api/auth/register`) MUST NEVER reveal the secret admin URL (`/opp-hq-9x4m`) or confirm whether an admin password matched.
- Customer bundles outside the secret admin route MUST NOT import or reference `/opp-hq-9x4m`.
- No API response (`GET /api/admin/customers`, `GET /api/admin/auth/me`, etc.) may ever return `password_hash`, `two_factor_secret`, `two_factor_backup_codes`, or raw tokens.

---

## 2. Layer 1 — Secret Admin Portal Route (`/opp-hq-9x4m`)

- **Canonical Admin URL:** `/opp-hq-9x4m` (and sub-routes under `/opp-hq-9x4m/*` if needed).
- **Legacy `/admin` Route Behavior:** Returns strict HTTP **`404 Not Found`** via Next.js `notFound()`. No redirect to `/opp-hq-9x4m`, no login hint.
- **Search Engine & Crawler Exclusion:**
  - `metadata.robots`: `{ index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } }`.
  - `X-Robots-Tag: noindex, nofollow` response header on `/opp-hq-9x4m`.
  - `robots.txt` MUST NOT list `/opp-hq-9x4m` (listing it discloses the path); keep `/admin` disallowed or unindexed only.
- **Layout Isolation:** Completely detached from the storefront `Header`, announcement ribbon, cart drawer, footer, and AI chat widget.

---

## 3. Layer 2 — Redis-Backed Brute-Force Protection & Lockout

Implemented in `E:\one-point-plus-backend\src\lib\adminBruteForce.ts` on top of existing `ioredis` (`src/lib/redis.ts`) with a bounded in-memory fallback (`Map`, max 500 entries) if Redis is temporarily unavailable.

- **Tracked Keys (normalized lowercase email + client IP from `getClientIp(req)`):**
  - `admin:fail:ip:<ip>`
  - `admin:fail:email:<email>`
  - `admin:lock:ip:<ip>`
  - `admin:lock:email:<email>`
- **Threshold & Lockout Policy:**
  - **5 failed attempts** on either the IP or email counter triggers a **30-minute (`1800s`) lockout**.
  - Lockout applies uniformly to both `POST /api/admin/auth/login` (and `/api/admin/login`) AND `POST /api/admin/auth/verify-2fa`.
  - While locked, requests immediately return HTTP **`429 Too Many Requests`** with header `Retry-After: <seconds>` and JSON payload:
    ```json
    {
      "error": "Too many failed attempts. Locked for 30 minutes.",
      "retryAfterSeconds": 1800
    }
    ```
  - **Reset on Success:** Upon successful password login (or successful 2FA verification when 2FA is enabled), both IP and email failure counters and lock keys are cleared immediately.
  - Database `AdminUser.failed_attempts` and `AdminUser.locked_until` are also synchronized for audit visibility.

---

## 4. Layer 3 — Cloudflare Turnstile Server-Side Verification

- **Endpoint:** `POST https://challenges.cloudflare.com/turnstile/v0/siteverify`
- **Activation Rule (Zero Owner Lockout):**
  - Enforced strictly whenever `process.env.TURNSTILE_SECRET_KEY` is non-empty.
  - If configured: `POST /api/admin/auth/login` and `/api/admin/login` require `turnstileToken` (string) in the request body, verify it server-side with `secret`, `response`, and `remoteip`, and reject missing/invalid tokens with HTTP **`403 Forbidden`**.
  - If not yet configured: login proceeds without blocking the owner, while the Admin UI displays a "Turnstile Pending Configuration" notice.
- **Public Non-Sensitive Status Endpoint:**
  - `GET /api/admin/auth/security-config` → `{ "turnstileEnabled": boolean }`
  - Never returns `TURNSTILE_SECRET_KEY` or internal environment details.

---

## 5. Layer 4 — Google Authenticator TOTP 2FA & Session Token Scope

### Database Fields (`AdminUser` in `prisma/schema.prisma`)
- `two_factor_enabled Boolean @default(false)`
- `two_factor_secret String?` — Base32 TOTP secret (encrypted at rest when `ADMIN_2FA_ENCRYPTION_KEY` is set, or bound to server-side secret derivation; never returned after setup).
- `two_factor_backup_codes String[] @default([])` — 8 single-use recovery codes stored as SHA-256 salted hashes (`scrypt` / `sha256` with admin ID salt).
- `last_login_at DateTime?` — Updated on every completed login.

### 2-Step Login Flow
1. **Step 1 (`POST /api/admin/auth/login`):**
   - Checks Layer 2 lockout → Layer 3 Turnstile → bcrypt password verification.
   - If `admin.two_factor_enabled === false`: issues full Admin JWT (`scope: "opp_admin"`, 12h expiry) and clears brute-force counters.
   - If `admin.two_factor_enabled === true`: does **NOT** issue full Admin JWT; returns:
     ```json
     { "requiresTwoFactor": true, "mfaToken": "<5-minute signed JWT with scope: admin_mfa>" }
     ```
2. **Step 2 (`POST /api/admin/auth/verify-2fa`):**
   - Accepts `{ mfaToken, code }`.
   - Verifies `mfaToken` signature and `scope === "admin_mfa"` (5-minute expiry).
   - Enforces Layer 2 brute-force lockout per IP and admin email.
   - Accepts either a valid 6-digit TOTP code (`±1` 30-second window) OR a matching unused single-use recovery code (immediately removed from `two_factor_backup_codes` in DB).
   - Issues full Admin JWT (`scope: "opp_admin"`) + admin profile and updates `last_login_at`.

### Authenticated 2FA & Password Management Endpoints (`requireAdmin`)
- `POST /api/admin/auth/2fa/setup` — Generates new Base32 TOTP secret, `otpauth://totp/One%20Point%20Plus%20Admin:<email>?...` URI, and QR code PNG Data URL. Stores pending secret without enabling `two_factor_enabled` until verified.
- `POST /api/admin/auth/2fa/enable` — Verifies a live 6-digit TOTP code against the pending secret, sets `two_factor_enabled = true`, generates 8 single-use recovery codes (format `XXXX-XXXX`), stores hashes in DB, and returns plaintext codes **once**.
- `POST /api/admin/auth/2fa/disable` — Requires `{ password, code }` (current bcrypt password + valid live 6-digit TOTP code or backup code) to disable 2FA and wipe secret/backup codes.
- `POST /api/admin/auth/change-password` — Requires `{ current_password, new_password }` (minimum 12 characters), verifies current bcrypt hash, updates `password_hash` with cost factor `12`, and logs `ADMIN_PASSWORD_CHANGED` audit entry.

---

## 6. Hard RBAC, Customer Portal Isolation & IDOR Prevention

### `requireAdmin` Middleware (`src/lib/adminAuth.ts`)
- Missing or malformed `Authorization: Bearer <token>` → **`401 Unauthorized`**.
- Token signed with `JWT_SECRET` (regular customer JWT) → **`403 Forbidden`** (`Admin privileges required`).
- Token signed with `ADMIN_JWT_SECRET` carrying `scope: "admin_mfa"` (incomplete 2FA) → **`403 Forbidden`** (`Two-factor authentication required`).
- Expired / tampered token → **`401 Unauthorized`**.
- Only tokens with `scope === "opp_admin"` belonging to an active `AdminUser` pass.

### Customer Auth Isolation (`src/routes/auth.ts`)
- On `POST /api/auth/register` and `POST /api/auth/login`, check `prisma.adminUser.findFirst` (case-insensitive match on `username`) before proceeding.
- If matched, reject immediately with HTTP **`403 Forbidden`** and exact generic message:
  `"This email cannot be used on the customer portal"`

### Order IDOR Protection (`src/routes/orders.ts`)
- `POST /api/orders` requires valid customer JWT (`401` if unauthenticated).
- `GET /api/orders/:id` (by UUID or `order_code`) requires valid customer JWT (`401` if unauthenticated) and strictly verifies `order.user_id === req.user.id` (returning `403` / `404` when another customer attempts access).
