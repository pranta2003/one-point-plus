# One Point Plus — Admin Security, API & UI SQA Checklist

> **Purpose:** Release-gate verification matrix covering Phase 1 (Backend 4-Layer Security, Schema, CRM, IDOR) and Phase 2 (Anti-AI-Slop Admin UI at `/opp-hq-9x4m`).

---

## 1. Phase 1 — Live Backend Security & Auth Matrix

| ID | Test Case | Expected Status | Verification Criteria |
|---|---|---|---|
| **SEC-01** | Unauthenticated `GET /api/admin/overview` | `401` | Rejected with `UNAUTHORIZED` |
| **SEC-02** | Unauthenticated `GET /api/admin/orders` | `401` | Rejected with `UNAUTHORIZED` |
| **SEC-03** | Unauthenticated `GET /api/admin/customers` | `401` | Rejected with `UNAUTHORIZED` |
| **SEC-04** | Unauthenticated `POST /api/admin/auth/2fa/setup` | `401` | Rejected with `UNAUTHORIZED` |
| **SEC-05** | Unauthenticated `POST /api/admin/auth/change-password` | `401` | Rejected with `UNAUTHORIZED` |
| **SEC-06** | Unauthenticated `POST /api/orders` | `401` | Rejected before DB write |
| **SEC-07** | Regular customer JWT → `GET /api/admin/orders` | `403` | Rejected with `FORBIDDEN` (not `200`, not `500`) |
| **SEC-08** | Regular customer JWT → `GET /api/admin/customers` | `403` | Rejected with `FORBIDDEN` |
| **SEC-09** | `admin_mfa` scoped JWT → `GET /api/admin/orders` | `403` | Incomplete 2FA token strictly rejected |
| **SEC-10** | Customer `POST /api/auth/login` with `admin@onepointplus.bd` | `403` | Generic message `"This email cannot be used on the customer portal"`; zero leak of `/opp-hq-9x4m` |
| **SEC-11** | Customer `POST /api/auth/register` with `admin@onepointplus.bd` | `403` | Same generic message; cannot create shadow customer account |
| **SEC-12** | Brute-force lockout on `POST /api/admin/auth/login` (fake email `bruteforce-sqa@test.invalid`) | `401` (×5) → `429` (#6) | Attempt #6 returns `429`, `Retry-After` header, and `retryAfterSeconds > 0`; test keys flushed after check |
| **SEC-13** | Turnstile config endpoint `GET /api/admin/auth/security-config` | `200` | Returns `{ turnstileEnabled: boolean }` with zero secret values |
| **SEC-14** | Order IDOR check: Customer A JWT → `GET /api/orders/<Customer B order>` | `403` / `404` | Customer A cannot read Customer B's order details |

---

## 2. Phase 1 — Functional, CRM & Pathao Schema Matrix

| ID | Test Case | Expected Status | Verification Criteria |
|---|---|---|---|
| **API-01** | Valid Admin login (`admin@onepointplus.bd`) | `200` | Returns Admin JWT + admin profile (`two_factor_enabled` present, `password_hash` absent) |
| **API-02** | `GET /api/admin/overview` | `200` | Returns KPIs (`total_orders`, `pending_orders`, `total_revenue_tk`, `cod_due_tk`, `total_customers`, `low_stock_count`) + `recent_orders` |
| **API-03** | `GET /api/admin/orders` | `200` | Contains `OPP-1002` and `OPP-1001` with Pathao fields (`pathao_city_id`, `pathao_zone_id`, `pathao_area_id`, `consignment_id`, `courier_status`, `parcel_weight_kg`) |
| **API-04** | `GET /api/admin/customers` | `200` | `Pranta Kumer pandit _390` shows `order_count >= 1`, `total_spent_tk >= 5196`, non-empty phone (`01793725875`), district/address populated, `missing_fields` array present, `0` `password_hash` leaks |
| **API-05** | `POST /api/admin/auth/2fa/setup` | `200` | Returns `otpauthUrl` (`otpauth://totp/...`) and `qrCodeDataUrl` (`data:image/png;base64,...`); leaves `two_factor_enabled = false` until `/2fa/enable` |
| **API-06** | `PATCH /api/admin/orders/:id/status` with invalid status `"FLYING"` | `400` | Strict Zod validation error |
| **API-07** | `PATCH /api/admin/orders/nonexistent-id-sqa/status` | `404` | Clean `NOT_FOUND` response |
| **API-08** | `PATCH /api/admin/orders/nonexistent-id-sqa/courier` | `404` | Clean `NOT_FOUND` response |
| **API-09** | `PATCH /api/admin/orders/:id/courier` with invalid weight `-5` | `400` | Strict Zod validation error |
| **API-10** | Customer DB cleanup verification | DB Check | No accidental `User` row with `email = admin@onepointplus.bd` exists; `AdminUser` row intact |
| **API-11** | BD Phone normalization (`+88 01793-725875`) | Unit / Zod | Normalizes cleanly to `01793725875`; rejects malformed phone with `400` |

---

## 3. Phase 2 — Browser & Visual SQA Criteria (Desktop `1440×900` & Mobile `390×844`)

- **Route Security:**
  - Visiting `/admin` returns HTTP `404` (never redirects to `/opp-hq-9x4m`).
  - `/opp-hq-9x4m` HTML `<head>` includes `<meta name="robots" content="noindex, nofollow">`.
- **Shell Isolation:**
  - Zero storefront header, announcement ribbon, cart drawer, footer, or AI chat bubble rendered on `/opp-hq-9x4m`.
  - Sidebar uses `#16221F`, canvas uses `#FFFBF4`, cards use `#FFFFFF` with `1px solid #D8CEBD`, primary accents use `#0F4C4B`.
- **Navigation Hygiene:**
  - Exactly 5 tabs visible: `Overview`, `Orders`, `Products`, `Customers CRM`, `Settings & Security`.
  - Top-right `Logout` button visible without opening any menu at both `1440×900` and `390×844`.
- **Responsive Integrity (`390×844`):**
  - Zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`).
  - All tap targets `>= 44×44px`; all input fonts `>= 16px`.
  - Zero console errors and zero uncaught network `5xx` errors across all 5 tabs.
