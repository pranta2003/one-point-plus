# One Point Plus — Luxury Editorial Motion & Smooth Interaction Plan

**Date:** 2027-01-02  
**Scope:** `E:\one-point-plus` (Next.js 16 Storefront — Mobile `390×844` & Desktop `1440×900`)  
**Principle:** Strictly **60 FPS GPU-composited (`transform` & `opacity` only)** editorial motion. Zero bouncy springs, zero layout-thrashing animations, full `prefers-reduced-motion: reduce` support, and Lenis kept disabled on mobile touch (`data-lenis-status="native-mobile"`).

---

## 1. Motion Tokens (`app/globals.css`)

| Token / Class | Value / Behavior | Purpose |
|---|---|---|
| `--ease-editorial` | `cubic-bezier(0.22, 1, 0.36, 1)` | Primary expo-out curve for enters, drawers, sheets, reveals |
| `--ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Crisp acceleration-out curve for dismissing overlays |
| Micro duration | `150ms – 180ms` | Icon taps (`active:scale-90`), button presses (`active:scale-95`), link presses |
| Exit duration | `240ms – 260ms` | Modal/sheet close, backdrop fade-out, dropdown dismiss |
| Drawer / Sheet enter | `300ms – 320ms` | `MobileNavDrawer` slide-in, mobile bottom-sheet glide-up, promo reveal |
| `.opp-page-enter` | `opacity 0 → 1`, `translateY(8px) → 0`, `240ms var(--ease-editorial)` | Connected route transitions via `app/template.tsx` |
| `.opp-badge-pop` | `scale(1) → scale(1.18) → scale(1)`, `260ms var(--ease-editorial)` | Tactile cart badge feedback on item count increase |

All motion tokens & keyframes respect `@media (prefers-reduced-motion: reduce)`.

---

## 2. Mount / Unmount Lifecycle Strategy (`hooks/useAnimatedPresence.ts`)

Instead of snapping instantly with `if (!isOpen) return null`, overlays use `useAnimatedPresence(isOpen, exitDurationMs = 260)`:
- **Enter:** Sets `shouldRender = true`, then waits a double `requestAnimationFrame` before setting `isVisible = true` so the browser paints the initial off-screen/transparent frame and reliably triggers GPU transitions.
- **Exit:** Sets `isVisible = false` immediately while keeping `shouldRender = true` for `exitDurationMs`, allowing the sheet/drawer and backdrop to glide smoothly out before unmounting.
- **Snapshot Preservation (`QuickViewModal`):** Retains the last non-null `Product` during the 260ms exit window so the sheet slides down cleanly with intact content.

---

## 3. Component Coverage

1. **`components/ui/RevealSection.tsx`:** Lightweight `IntersectionObserver` (`threshold: 0.08`, `once: true`) gently lifting below-the-fold sections (`opacity-0 translate-y-3` → `opacity-100 translate-y-0`, `500ms var(--ease-editorial)`). Above-the-fold Hero & Panjabi Row render immediately with zero delay.
2. **`MobileNavDrawer.tsx`:** `useAnimatedPresence(open, 280)` — backdrop fade (`280ms`), left-edge glide (`-translate-x-full` ↔ `translate-x-0`, `320ms`), crisp staggered link reveal (`20ms` steps, capped at `160ms`), tactile press (`active:bg-[#F3EDE2] active:scale-[0.99]`).
3. **`StoreHeader.tsx` & `MegaMenu.tsx`:**
   - Mobile slide-down search bar powered by `useAnimatedPresence(mobileSearchOpen, 220)` (`opacity` + `-translate-y-2` ↔ `translate-y-0`).
   - Desktop category dropdown smooth `opacity` + `translateY(-4px) → 0` (`200ms var(--ease-editorial)`).
   - Header icon tap feedback (`active:scale-90`) + cart badge `.opp-badge-pop` when `cartCount` increases.
4. **`QuickViewModal.tsx`, `CartModal.tsx`, `PanjabiPromoModal.tsx`:**
   - Powered by `useAnimatedPresence(open, 260)`.
   - Mobile (`< 768px`): True bottom-sheet glide (`translate-y-full` ↔ `translate-y-0`, `320ms` enter / `240ms` exit) with sticky `×` header and sticky CTA footer always inside viewport.
   - Desktop (`>= 768px`): Editorial scale-fade (`opacity-0 scale-[0.97] translate-y-2` ↔ `opacity-100 scale-100 translate-y-0`, `260ms`).
   - `PanjabiPromoModal`: `opacity-0 scale-[0.96] translate-y-3` ↔ `opacity-100 scale-100 translate-y-0` (`300ms`).
   - Smooth `200ms` crossfade when switching product angles/colors in `QuickViewModal`.
5. **`app/template.tsx`, `ProductCard.tsx`, `HomeStorefrontView.tsx`, `FabricGuideTeaser.tsx`:**
   - Route transitions via `app/template.tsx` (`.opp-page-enter`).
   - Tactile card tap (`active:scale-[0.985]`), refined desktop image hover zoom (`duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`), smooth button presses (`active:scale-95`).
   - Below-the-fold sections wrapped in `<RevealSection>` + smooth fabric tab crossfade in `FabricGuideTeaser`.

---

## 4. Verification Checklist (`390×844` & `1440×900`)

- [ ] `npx tsc --noEmit` and `npm run build` pass with `0` errors.
- [ ] `MobileNavDrawer` opens/closes with smooth `translateX` & backdrop `opacity` transitions (no instant snap).
- [ ] `QuickViewModal` & `CartModal` on `390×844` glide smoothly from bottom (`translateY`) with sticky close `×` and primary CTA fully inside viewport.
- [ ] Route navigation `/ → /profile` renders cleanly via `app/template.tsx` with `0` console errors.
- [ ] Preserved invariants: mobile header `<= 90px`, `0` horizontal overflow (`390/390`), `data-lenis-status="native-mobile"`, `0` broken images, and `/checkout` auth redirect intact.
