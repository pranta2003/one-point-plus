# One Point Plus — Streamlined Admin Operations Workflow Plan

> **Scope:** Operational workflow across the 5 streamlined Admin Command Center tabs, canonical order lifecycle, Pathao-ready courier metadata, and repaired Customer CRM aggregation.
> **On Hold (Not Implemented Yet):** Employee/delivery-man accounts, Agora live GPS/audio tracking, and live outbound Pathao Merchant API dispatch calls.

---

## 1. Streamlined 5-Tab Navigation Model

Removed legacy clutter (`Abandoned Carts`, `Logs & Growth`, `Customer Messages`) to focus strictly on daily Dhaka apparel e-commerce execution:

| # | Tab | Primary Operator Jobs | Backing Endpoints |
|---|---|---|---|
| 1 | **Overview** | Check today's orders, pending actions, total revenue (`৳`), COD collectible (`৳`), total customers, low-stock alerts, and recent orders | `GET /api/admin/overview` |
| 2 | **Orders** | Filter by status, verify customer phone/address, advance order status, record Pathao parcel/consignment fields, copy formatted Pathao slip, print invoice | `GET /api/admin/orders`, `GET /api/admin/orders/:id`, `PATCH /api/admin/orders/:id/status`, `PATCH /api/admin/orders/:id/courier` |
| 3 | **Products** | Manage garment catalog, BDT pricing, active toggle, and size-level stock (`S / M / L / XL / XXL`) | `GET /api/admin/products`, `POST /api/admin/products`, `PATCH /api/admin/products/:id`, `PATCH /api/admin/variants/:id` |
| 4 | **Customers CRM** | View unified customer ledger with accurate order counts, total spent (`৳`), phone/district/address fallback from latest order, and `missing_fields` hygiene tags | `GET /api/admin/customers`, `GET /api/admin/customers/:id` |
| 5 | **Settings & Security** | Delivery charges, COD toggle, announcement banner, Google Authenticator TOTP 2FA setup/enable/disable, recovery codes, Turnstile status, and password rotation | `GET/PATCH /api/admin/settings`, `/api/admin/auth/security-config`, `/api/admin/auth/2fa/*`, `/api/admin/auth/change-password` |

---

## 2. Canonical 5-Status Order Lifecycle & Legacy DB Mapping

To keep operational decisions crisp while preserving 100% backward compatibility with existing PostgreSQL `OrderStatus` enum rows (`OPP-1001`, `OPP-1002`, etc.):

| Canonical Admin Status | DB `OrderStatus` Values Mapped | Operational Meaning | Stock Effect |
|---|---|---|---|
| **`PENDING`** | `new`, `pending` | Newly placed order awaiting phone confirmation | Already decremented at checkout |
| **`CONFIRMED`** | `confirmed`, `packed` | Phone-verified with customer, packed for pickup | Reserved |
| **`SHIPPED`** | `shipped` | Handed to courier (Pathao / Steadfast / RedX) with tracking/consignment ID | Fulfilled |
| **`DELIVERED`** | `delivered` | Received by customer; COD settled | Revenue realized |
| **`CANCELLED`** | `cancelled`, `returned` | Cancelled or returned parcel | Atomically increments `ProductVariant.stock_qty` once |

- Backend `PATCH /api/admin/orders/:id/status` accepts both uppercase canonical statuses (`PENDING`, `CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED`) and lowercase legacy enum values (`new`, `pending`, `confirmed`, `packed`, `shipped`, `delivered`, `cancelled`, `returned`), normalizing cleanly to Prisma's `OrderStatus` enum (`PENDING` → `pending`, etc.) and rejecting any unknown status with HTTP **`400`**.
- `GET /api/admin/orders?status=PENDING` matches both `new` and `pending`; `status=CONFIRMED` matches `confirmed` and `packed`; `status=CANCELLED` matches `cancelled` and `returned`.

---

## 3. Pathao Merchant API Readiness (Schema & Validation Now, Live API On Hold)

### Database Columns Added to `Order`
- `pathao_city_id Int?`
- `pathao_zone_id Int?`
- `pathao_area_id Int?`
- `consignment_id String?`
- `courier_status String?`
- `parcel_weight_kg Float @default(0.5)`

### Bangladesh Phone Normalization (`src/routes/orders.ts`)
- Every incoming checkout `mobile` (and optional `mfs_sender_number`) is stripped of spaces, hyphens, parentheses, and leading `+88` / `880` prefixes, then normalized to strict 11-digit BD format `01[3-9]XXXXXXXX` (`^01[3-9]\d{8}$`).
- Invalid phone numbers are rejected with HTTP **`400`** before saving.

### Courier Metadata Endpoint (`PATCH /api/admin/orders/:id/courier`)
- Strictly validated via Zod:
  - `courier_name`: optional nullable string (`max 100`)
  - `tracking_code`: optional nullable string (`max 120`)
  - `consignment_id`: optional nullable string (`max 120`)
  - `courier_status`: optional nullable string (`max 64`)
  - `parcel_weight_kg`: optional finite number (`0.1` to `50`)
  - `pathao_city_id`, `pathao_zone_id`, `pathao_area_id`: optional nullable positive integers
- Returns **`400`** on invalid payload, **`404`** on unknown order ID, and writes an `ORDER_COURIER_UPDATED` entry to `AdminAuditLog`.

---

## 4. Customer CRM Aggregation Fix

### Root Cause Diagnosed
Previously, `GET /api/admin/customers` queried orders solely by `where: { mobile: { in: mobiles } }`. Customers who signed in with Google OAuth (such as `Pranta Kumer pandit _390`) had `User.mobile = null` even though their order (`OPP-1002`, `৳5,196`, phone `01793725875`, `Mirpur-2, Dhaka`) carried their `user_id` or matching identity.

### Permanent Fix
1. **Safe Data Backfill:** Link any existing `Order` rows in Neon missing `user_id` where `mobile`, email, or exact `customer_name` cleanly matches a `User` row. Also remove the accidental empty customer `User` row for `admin@onepointplus.bd` (only if `0` orders).
2. **Unified Aggregation in `GET /api/admin/customers` & `GET /api/admin/customers/:id`:**
   - Query orders matching EITHER `user_id IN userIds` OR `mobile IN mobiles`, deduplicated by `order.id`.
   - Compute `order_count` and `total_spent_tk` (also aliased as `lifetime_spent_tk` for backward compatibility, excluding `cancelled` and `returned`).
   - Resolve `phone` (`mobile`), `district`, and `address` from the `User` profile first, falling back cleanly to the customer's most recent order (`latestOrder.mobile`, `latestOrder.district`, `latestOrder.address`).
   - Compute `missing_fields: string[]` (`["email", "phone", "district", "address"]` for any still-blank field after fallback).
   - Never select or return `password_hash`, `firebase_uid` secrets, or tokens.
