# One Point Plus — Performance, Image Optimization, Auth Resilience & Security Audit Plan

**Date:** 2027-01-02  
**Scope:** `E:\one-point-plus` (Next.js 16 Storefront) & `E:\one-point-plus-backend` (Express + Prisma + Redis API)  
**On Hold:** Employee / delivery-man login & Agora-style live order tracking remain untouched.

---

## 1. Image Optimization Pipeline (`sharp`) & Swapped Wave 2 Photo Fix

### Baseline Findings (`public/images/panjabi/*`)
Total unoptimized Panjabi + Hero asset payload is **~89.2 MB** across 18 files, causing slow top-to-bottom mobile rendering and browser main-thread pressure:
- `panjabi-5-crimson-gold-main.jpeg`: 14,754 KB (14.4 MB)
- `panjabi-6-butter-yellow-main.jpeg`: 14,727 KB (14.4 MB) — **SWAPPED (shows Sultan Golden Mustard red tag)**
- `panjabi-7-royal-navy-main.jpeg`: 13,708 KB (13.4 MB)
- `panjabi-8-golden-mustard-main.jpeg`: 10,848 KB (10.6 MB) — **SWAPPED (shows Royal Brand Butter Yellow white tag)**
- `panjabi-6-butter-yellow-angle.jpeg`: 2,760 KB — **SWAPPED (shows Sultan Golden Mustard)**
- `panjabi-8-golden-mustard-angle.jpeg`: 3,810 KB — **SWAPPED (shows Royal Brand Butter Yellow)**
- `hero-panjabi-campaign.jpeg`: 2,660 KB
- Remaining Wave 1 & Wave 2 angles/mains: 576 KB – 3,988 KB each

### Implementation Plan
1. **Correct the Swap (Visual Verification Confirmed):**
   - Map `panjabi-8-golden-mustard-main.jpeg` & `panjabi-8-golden-mustard-angle.jpeg` (Royal Brand Butter Yellow white tag) → `panjabi-6-butter-yellow-main.webp` & `panjabi-6-butter-yellow-angle.webp`.
   - Map `panjabi-6-butter-yellow-main.jpeg` & `panjabi-6-butter-yellow-angle.jpeg` (Sultan Golden Jacquard red tag) → `panjabi-8-golden-mustard-main.webp` & `panjabi-8-golden-mustard-angle.webp`.
2. **Compress All 18 Panjabi & Hero Assets to `.webp` via `sharp`:**
   - Product card/gallery images: `resize({ width: 900, withoutEnlargement: true })`, `.webp({ quality: 82, effort: 5 })` (adaptive quality step-down if needed so every single file is **`<= 110 KB`** with crisp detail).
   - Hero campaign image (`hero-panjabi-campaign.webp`): `resize({ width: 1600, withoutEnlargement: true })`, `.webp({ quality: 82, effort: 5 })`, target **`<= 200 KB`**.
3. **Update References, Re-Seed & Cache Headers:**
   - Update `lib/mock-data.ts`, `components/home/LookbookHero.tsx`, `components/home/PanjabiPromoModal.tsx`, and `E:\one-point-plus-backend\src\scripts\seed-panjabis.ts` to `.webp`.
   - Re-run Neon Panjabi seed (`npx tsx src/scripts/seed-panjabis.ts`) and flush Redis `opp:products*` / `opp:product:*` keys.
   - Add immutable caching headers for `/images/:path*` (`Cache-Control: public, max-age=31536000, immutable`) in `next.config.ts`.
   - Apply `loading="eager"` + `fetchPriority="high"` strictly to Hero Slide 0 and top 4 above-the-fold Panjabi cards; apply `loading="lazy" decoding="async"` to below-the-fold images.

---

## 2. Left-to-Right Shimmer Skeleton Image Loader

### Architecture
- **`app/globals.css`:** Add `.opp-shimmer` and `@keyframes opp-shimmer` (`1.35s linear infinite`) using warm Sunlit Editorial tones (`#EFE7DA` base with a smooth `#FFFBF4` / `rgba(255,255,255,0.7)` left-to-right gradient sweep), disabling sweep animation under `prefers-reduced-motion: reduce`.
- **`components/ui/ShimmerImage.tsx`:** Reusable image component wrapping `<img>` inside a warm shimmer container:
  - Renders `opacity-0` until `onLoad` fires, then transitions cleanly (`transition-opacity duration-300 opacity-100`).
  - Checks `imgRef.current?.complete && imgRef.current.naturalWidth > 0` on mount/src change so browser-cached images paint immediately without flash.
  - Supports `aspectClassName`, `priority` (`loading="eager" fetchPriority="high"` vs `loading="lazy" decoding="async"`), `imgClassName`, `imgStyle`, and fallback handling.
- **Integration Points:**
  - `components/catalog/RealPhotoSlot.tsx` (used by `ProductCard`, `QuickViewModal`, `ProductDetailView`)
  - `components/catalog/ProductCard.tsx` (secondary hover image)
  - `components/catalog/QuickViewModal.tsx` (mobile viewer & thumbnails)
  - `components/catalog/ProductDetailView.tsx` (thumbnails)
  - `components/home/PanjabiPromoModal.tsx` (promo visual)
  - `components/catalog/ProductGridSkeleton.tsx` wired into `HomeStorefrontView.tsx` & `ShopCatalogView.tsx` during initial product fetch hydration when loading from live API.

---

## 3. Mobile Main-Thread Hang Audit, Redis Cache & Prisma Latency Audit

### Mobile Scroll Hang Fix (`components/layout/SmoothScrollProvider.tsx`)
- Disable `Lenis` smooth-scroll RAF loop on touch/mobile viewports (`window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 1024`) and set `data-lenis-status="native-mobile"`.
- Mobile devices retain 100% native GPU-accelerated scrolling with zero per-frame JS overhead.

### Backend Redis Cache & Prisma Audit (`E:\one-point-plus-backend`)
- **Baseline Live Measurement (`GET /api/products`):**
  - Call 1: `2579 ms`, `172 KB`, no `Cache-Control` header, no `X-Cache` header.
  - Call 2: `1155 ms`, `172 KB`, no `Cache-Control` header.
- **Identified Bottlenecks & Fixes:**
  1. **Redis Client Resilience (`src/lib/redis.ts`):** Add short timeouts (`connectTimeout: 2500`, `commandTimeout: 1500`, `enableOfflineQueue: false`), track `ready`/`close`/`end` events accurately so degraded Redis fails fast instead of stalling requests, and guard `getCache`/`setCache` with non-blocking timeout fallback.
  2. **Eliminate Redundant DB Count (`src/routes/products.ts`):** `GET /api/products` fetches all matching items without pagination, so running `prisma.product.count({ where })` alongside `findMany` wasted a full Postgres round-trip on every cache miss; compute `total = items.length`.
  3. **Cache Observability & CDN Headers (`src/routes/products.ts`, `src/routes/settings.ts`):**
     - Emit `X-Cache: HIT` or `X-Cache: MISS` on `GET /api/products`, `GET /api/products/:slug`, `GET /api/settings`, and `GET /api/settings/public`.
     - Set `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` on public catalog/settings GET routes.
  4. **Security Sanity Check (Verified):**
     - `helmet()` enabled with `crossOriginResourcePolicy: "cross-origin"`.
     - Strict production CORS allowlist (`FRONTEND_URL`, `https://one-point-plus.vercel.app`, localhost).
     - `hpp()`, `badBotFilter`, `requestSanitizer`, and tiered `express-rate-limit` (`generalLimiter` 120/15m, `writeLimiter` 20/15m, `adminLimiter` 300/15m) active in `src/index.ts`.
     - `POST /api/orders` enforces JWT authentication via `requireAuth` (returns `401` unauthenticated) and computes prices/delivery server-side inside `prisma.$transaction`.
     - `/api/admin/*` routes enforce `requireAdmin` JWT/session validation + audit logging.

---

## 4. Firebase Google Sign-In Resilience (`window.open is not a function`)

### Root Cause
In production, browser privacy extensions, in-app webviews, or strict popup blockers override/remove `window.open`, causing `signInWithPopup(auth, provider)` to throw raw JS `window.open is not a function`.

### Implementation Plan (`lib/firebase.ts`, `context/StoreProvider.tsx`, `app/profile/page.tsx`)
1. Detect `canUsePopup = typeof window !== "undefined" && typeof window.open === "function" && !isMobileBrowser()`.
2. Persist safe `?redirect=` path via `sessionStorage.setItem("opp_auth_redirect", safeRedirect)` prior to redirect fallback.
3. If `canUsePopup` is false — or if `signInWithPopup` throws `window.open`, `auth/popup-blocked`, `auth/popup-closed-by-user` (handled cleanly), `auth/operation-not-supported-in-this-environment`, or popup-window `TypeError` — automatically fall back to `signInWithRedirect(auth, provider)`.
4. On `/profile` mount, call `getRedirectResult(auth)` once, complete backend `/api/auth/firebase` token exchange, restore & clear `opp_auth_redirect`, and redirect seamlessly (e.g., to `/checkout`).
5. Map all Firebase auth errors to localized, customer-friendly BN/EN messages so raw JS/SDK errors never surface in the UI.

---

## 5. Editorial Typography, `"Edit"` Removal & Offer Ribbon Polish

1. **`app/layout.tsx` & `app/globals.css`:** Load `Playfair_Display` (`weight: ["500", "600", "700"]`, `style: ["normal", "italic"]`, `display: "swap"`) via `next/font/google` as `--font-playfair` for the luxury editorial promo heading.
2. **`components/home/PanjabiPromoModal.tsx`:** Remove `"Edit"` completely → EN `"20% Off Panjabi Collection"` / BN `"পাঞ্জাবিতে ২০% ছাড়"`, styled in refined editorial serif (`tracking-[-0.02em] leading-[1.12]`), using `ShimmerImage` with `hero-panjabi-campaign.webp`.
3. **`components/home/LookbookHero.tsx`:** Remove `"Edit"` / `"EDIT"` from Slide 0 →
   - EN Eyebrow: `PANJABI COLLECTION · 20% OFF` | EN Headline: `Kashmir Panjabi Collection`
   - BN Eyebrow: `পাঞ্জাবি কালেকশন · ২০% ছাড়` | BN Headline: `কাশ্মীর পাঞ্জাবি কালেকশন`
4. **`components/layout/StoreHeader.tsx`:** Replace cramped `leading-none` in the `#FED90B` yellow offer ribbon with `leading-normal py-1.5` so Bangla descenders render cleanly without vertical clipping while keeping desktop `44px` and mobile compact.
