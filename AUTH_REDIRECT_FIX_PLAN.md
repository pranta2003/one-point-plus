# One Point Plus — Same-Origin Firebase Auth Redirect & Console 404 Fix Plan

**Date:** 2027-01-02  
**Scope:** `E:\one-point-plus` (Next.js 16 Storefront) & `E:\one-point-plus-backend` (Express + Prisma API)  
**On Hold:** Employee / delivery-man login & Agora-style live order tracking remain untouched.

---

## 1. Root Cause Analysis — Silent `getRedirectResult()` Return (`null`)

1. **Cross-Origin Storage Partitioning:**  
   Previously, Firebase Auth used `authDomain: "one-point-plus.firebaseapp.com"`, sending OAuth callbacks to `https://one-point-plus.firebaseapp.com/__/auth/handler` before redirecting back to `https://one-point-plus.vercel.app/profile`. Modern Chrome, Safari, Edge, and Firefox partition third-party storage across origins, causing Firebase's pending redirect state stored on `.firebaseapp.com` to become inaccessible to `.vercel.app` so `getRedirectResult(auth)` silently resolves to `null`.
2. **Backend Token Exchange & Timeout Resilience:**  
   - `lib/api.ts` previously enforced a 3,500 ms `AbortController` timeout on all requests and silently swallowed failures inside `api.firebaseAuth()` by minting an unverified local `opp-fb-token-*` fallback string instead of retrying or surfacing the real HTTP error.
   - `E:\one-point-plus-backend\src\routes\auth.ts` exposed `POST /api/auth/firebase` without a `POST /api/auth/google` alias, and did not attach `firebase_uid` when matching an existing customer by `email`.
3. **Console 404 Noise:**  
   `FooterLinkColumns.tsx` links to `/privacy-policy` and `/terms`, causing Next.js RSC prefetch requests (`GET /privacy-policy?_rsc=...` and `GET /terms?_rsc=...`) to log 404 errors on every page load.

---

## 2. Same-Origin Firebase Auth Proxy (`next.config.ts`, `lib/firebase.ts`)

1. **`next.config.ts`:**
   - Add `rewrites()` proxying Firebase Auth strictly same-origin on Vercel:
     - `/__/auth/:path*` → `https://one-point-plus.firebaseapp.com/__/auth/:path*`
     - `/__/firebase/init.json` → `https://one-point-plus.firebaseapp.com/__/firebase/init.json`
   - Add `Cross-Origin-Opener-Policy: same-origin-allow-popups` on `/:path*` so popup OAuth also operates cleanly whenever `window.open` is available, while preserving `Cache-Control: public, max-age=31536000, immutable` on `/images/:path*`.
2. **`lib/firebase.ts`:**
   - On non-localhost browser origins (`hostname !== "localhost" && hostname !== "127.0.0.1"`), resolve `authDomain: window.location.host` (`one-point-plus.vercel.app`) so `/__/auth/handler` executes strictly same-origin.
   - Retain `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` for SSR and `localhost`.
   - Enforce `browserLocalPersistence` via `setPersistence(auth, browserLocalPersistence)` so redirect credentials survive the OAuth round-trip reliably.
   - Persist a short-lived `opp_google_redirect_pending` flag in `sessionStorage` before calling `signInWithRedirect`, plus `opp_auth_redirect` for safe post-login navigation (e.g. `/checkout`).

---

## 3. Single-Consumer `getRedirectResult(auth)` & Backend Profile Upsert

1. **Single-Consumer Guard (`context/StoreProvider.tsx`):**
   - Call `getRedirectResult(auth)` in **one single place** (`StoreProvider.tsx` on mount) guarded by a module-level singleton promise so React 19 Strict Mode never double-consumes or drops the redirect credential.
   - Fall back to `auth.currentUser.getIdToken(true)` if Firebase already hydrated `currentUser` after redirect while app JWT (`authToken`) is still absent.
   - Expose `googleRedirectLoading` and `googleAuthError` from `StoreProvider` so `app/profile/page.tsx` renders a calm verification spinner (`"Google অ্যাকাউন্ট যাচাই হচ্ছে..."` / `"Completing Google sign-in..."`) instead of flashing an empty login form, and displays clear BN/EN error banners with logged status codes on failure.
2. **Backend Token Exchange & Neon Upsert (`lib/api.ts`, `E:\one-point-plus-backend/src/routes/auth.ts`):**
   - Expose both `POST /api/auth/google` and `POST /api/auth/firebase` in `auth.ts`, verifying the Firebase ID token, upserting/linking `firebase_uid`, `full_name`, `email`, and validated `avatar_url` in Neon PostgreSQL, and returning `{ token, user }`.
   - Call `POST /api/auth/google` with an 18-second timeout and 1 automatic retry (handling Render cold starts), sync guest cart items immediately after sign-in, and redirect safely via `opp_auth_redirect` (strictly `/` relative paths, never `//`).

---

## 4. Legal Routes to Eliminate Console 404s

Create Sunlit Editorial bilingual (`BN` / `EN`) pages matching the `#FFFBF4` / `#16221F` / `#0F4C4B` design system:
- `app/privacy-policy/page.tsx` + `components/content/PrivacyPolicyView.tsx`
- `app/terms/page.tsx` + `components/content/TermsView.tsx`

Both routes will return HTTP `200` with zero console 404s across desktop and mobile.
