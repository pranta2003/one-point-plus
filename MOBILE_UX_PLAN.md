# Mobile UX Minimalism & Checkout Auth Gate Plan

## Scope & Constraints
- **Target:** Mobile & Tablet (`<1024px`) layout simplification for an airy, effortless Bangladeshi mobile shopping experience while keeping Desktop (`lg:` / `>=1024px`) visually and functionally unchanged (except Hero copy cleanup and Mandatory Login Before Checkout, which apply to both desktop and mobile).
- **On Hold:** Employee/delivery-man login & live order tracking remain untouched.
- **Protected Files:** `.env`, `.env.local`, `.kilo/`, `.kilocodeignore`, `.rooignore`, `contact.html`, `portfolio.html` untouched.

## 1. Ultra-Minimal Mobile Header & Drawer (`<1024px`)
- **Desktop (`>=1024px`):** Keep `#16221F` Heritage Pine header, `44px` `#FED90B` ribbon, search bar, category nav, `MegaMenu`, and anti-jump hysteresis unchanged.
- **Mobile (`<1024px`):**
  - Slim `32px` single-line `#FED90B` offer strip that slides out cleanly via `transform` on scroll.
  - Single `56px` main bar: Left `☰` (`44×44`) + `1P+` mark (`opp-mark-light.png`); Right Search toggle (`44×44`, reveals slide-down search bar only on tap) + Cart icon (`44×44`) with `#217C76` badge.
  - Hide mobile top-bar `বাং/EN` + Profile/Help/Messages/Wishlist icon row, always-open search bar, and horizontal category strip (`hidden lg:flex` / `hidden lg:block`).
  - Update static spacer & `app/layout.tsx` fallback height (`h-[88px] lg:h-[149px]`).
- **`MobileNavDrawer.tsx`:**
  - Top `বাং | EN` toggle, large tappable Category list, Account & Support links (`আমার প্রোফাইল`, `উইশলিস্ট` with live count, `ডাইরেক্ট মেসেজ`, `অর্ডার হেল্প`, `01793-725875`).
  - `data-lenis-prevent`, `overflow-y-auto overscroll-contain`, backdrop dismiss, and `44×44` close (`×`) button.

## 2. Clean Minimal Hero Copy & Mobile Controls (`LookbookHero.tsx`)
- Remove all prices (`৯৫০`, `৬৫০`, `৬০০`, `টাকা`, `Tk`) from all slides (BN & EN, desktop & mobile).
- Short editorial copy: subtle 1–2 word eyebrow tag, 2–4 word headline, ultra-short calm subtitle (hidden on smallest screens if redundant), 1 primary CTA (`hidden sm:inline-flex` for secondary `মেসেজ করুন`).
- Hide `Play/Pause`, `<`, `>` buttons on mobile (`hidden md:flex`), keep slim bottom-left indicator dots, add horizontal touch swipe (`onTouchStart` / `onTouchEnd`), and balanced mobile height (`min-h-[400px] h-[58svh] max-h-[520px] lg:min-h-[560px]`).

## 3. Mobile Bottom-Sheet & Touch-Scroll Fix (`QuickViewModal.tsx`, `CartModal.tsx`, `SmoothScrollProvider.tsx`)
- Replace non-scrollable / cut-off HeroUI modal layout on mobile with a true flex bottom-sheet (`fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-4`, container `max-h-[92dvh] md:max-h-[88vh] flex flex-col overflow-hidden rounded-t-[12px] md:rounded-[4px]`).
- Sticky top header (`shrink-0`, `44×44` close button), scrollable middle body (`flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y` + `data-lenis-prevent`), sticky bottom action bar (`shrink-0`, safe-area inset bottom padding) so `কার্টে যোগ করুন` and `চেকআউট করুন →` are always inside `390×844`.
- Compact mobile product image in `QuickViewModal` (`max-h-[34dvh]` + horizontal thumbnail strip).
- Escape/backdrop close always unlocks body scroll cleanly; `SmoothScrollProvider` stops Lenis on `[data-blocking-overlay="true"]` without blocking native modal touch scroll.

## 4. Mobile Floating Rail & Footer Clearance (`FloatingUtilityRail.tsx`, `BrandChatbot.tsx`, `StoreFooter.tsx`)
- Hide duplicate Floating Cart FAB and Scroll-to-Top FAB on mobile (`hidden lg:flex`).
- Keep Chat FAB compact on mobile (`w-11 h-11`) and add `pb-20` bottom padding on `#store-footer` mobile so the Chat FAB never overlaps `SSLCommerz`, `COD`, or any payment badge.

## 5. Mandatory Login Before Checkout (Frontend + Backend)
- **Guest Browsing & Cart:** Unauthenticated visitors can browse and add/update items in cart.
- **Frontend Gate:**
  - `CartModal.tsx`: Logged-out click on Checkout closes modal and routes to `/profile?redirect=/checkout`.
  - `CheckoutView.tsx`: Waits for hydration; redirects logged-out users to `/profile?redirect=/checkout` (no guest checkout form rendered) and pre-fills logged-in user `name`, `mobile`, `address`, `district`.
  - `app/profile/page.tsx`: Reads `?redirect=` safely (internal relative `/` paths only, not `//`), shows contextual checkout login banner, and redirects back to `/checkout` immediately after Email/Password Sign-In, Create Account, or Google Sign-In while preserving cart.
  - `lib/api.ts`: Attaches `Authorization: Bearer <token>` on `createOrder` and propagates `401` cleanly.
- **Backend Enforcement (`E:\one-point-plus-backend`):**
  - Add nullable `user_id` FK on `Order` (`prisma/schema.prisma`) and sync schema to Neon.
  - Enforce `authMiddleware` on `POST /api/orders` (returns HTTP `401` when unauthenticated) and persist `user_id: req.user.id`.

## 6. Verification Checklist
- [ ] `npx tsc --noEmit` & `npm run build` pass (`0` errors) in both repos.
- [ ] Mobile (`390×844`): header `<= 92px` expanded, `<= 60px` scrolled; search toggle & drawer work.
- [ ] Desktop (`1440×900`): full header, search bar, category nav, ribbon unchanged, `0` oscillations.
- [ ] Hero: `0` price strings across all slides; mobile hides `||/< />` and secondary CTA.
- [ ] `QuickViewModal` & `CartModal` (`390×844`): close & primary action buttons inside viewport and clickable.
- [ ] Checkout Auth Gate: logged-out `CartModal` checkout & `/checkout` redirect to `/profile?redirect=/checkout`; unauthenticated `POST /api/orders` returns `401`; QA login redirects back to `/checkout` with cart intact; QA user cleaned up from Neon.
- [ ] Mobile Footer (`390×844`): `0` overlaps with payment badges, `0` horizontal overflow.
