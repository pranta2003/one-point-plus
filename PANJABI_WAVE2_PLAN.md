# One Point Plus — Panjabi Wave 2 Launch Plan & Architecture

## 1. Asset Verification (Confirmed on Disk)

All 9 new Wave 2 assets are verified present in `public/images/panjabi/` (all saved as `.jpeg`):

| Asset / SKU | Slug | Verified Disk Paths |
|---|---|---|
| Hero Slide 0 Campaign | — | `/images/panjabi/hero-panjabi-campaign.jpeg` |
| Product 5 — Crimson Red Gold Embroidered Panjabi | `festive-crimson-gold-panjabi` | `/images/panjabi/panjabi-5-crimson-gold-main.jpeg`, `/images/panjabi/panjabi-5-crimson-gold-angle.jpeg` |
| Product 6 — Royal Butter Yellow Floral Panjabi | `royal-butter-yellow-panjabi` | `/images/panjabi/panjabi-6-butter-yellow-main.jpeg`, `/images/panjabi/panjabi-6-butter-yellow-angle.jpeg` |
| Product 7 — Royal Navy Gold Embroidered Panjabi | `royal-navy-gold-panjabi` | `/images/panjabi/panjabi-7-royal-navy-main.jpeg`, `/images/panjabi/panjabi-7-royal-navy-angle.jpeg` |
| Product 8 — Sultan Golden Jacquard Panjabi | `sultan-golden-mustard-panjabi` | `/images/panjabi/panjabi-8-golden-mustard-main.jpeg`, `/images/panjabi/panjabi-8-golden-mustard-angle.jpeg` |

---

## 2. Neon Seed Plan — 4 New `৳1,299` Panjabis (`E:\one-point-plus-backend`)

- Upsert all 4 new active Men's Panjabi products under `cat-panjabi` (`slug: "panjabi"`, `parent_slug: "men"`) in `src/scripts/seed-panjabis.ts` and `prisma/seed.ts`.
- **Pricing**: `price_tk: 1299`, `original_price_tk: 1625`, `discount_percent: 20` (`20% OFF` / `২০% ছাড়`).
- **Gallery**: Each SKU stores 2 `ProductImage` rows (`main` + `angle`, `crop_position: "object-top"`).
- **Variants**: `colors: []` (`Variant` rows with `colour: ""` so color selector stays completely hidden), full sizes `S`, `M`, `L`, `XL`, `XXL` with `ProductVariant.stock_qty = 25`.
- **Homepage 2-Row Ordering**:
  - **Row 1 (Cards 1–4)**: Existing 4 Panjabis (`৳১,২৫০` / `৳১,৫৬০`, `২০% ছাড়`).
  - **Row 2 (Cards 5–8)**: 4 new Wave 2 Panjabis (`৳১,২৯৯` / `৳১,৬২৫`, `২০% ছাড়`).
  - Rendered in `grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5` with inline Sunlit Editorial sub-label: `২০% ছাড় · সারা বাংলাদেশে ফ্রি ডেলিভারি` / `20% Off · Free Nationwide Delivery`.

---

## 3. End-to-End Free Nationwide Panjabi Delivery Rule

Shared helper (`lib/panjabi.ts`):
- `isPanjabiProduct(item)`: returns `true` when `category?.slug === "panjabi"`, `category_id === "cat-panjabi"`, or `slug.toLowerCase().includes("panjabi")`.
- `hasPanjabiInCart(items)`: returns `true` if any item in the cart satisfies `isPanjabiProduct`.

Applied consistently across the entire order flow:
1. **Backend `POST /api/orders` (`src/routes/orders.ts`)**:
   - Inspects each validated `Product` (including `category`). If any ordered item is a Panjabi (`category.slug === "panjabi"` or `category_id === "cat-panjabi"` or `slug.includes("panjabi")`), overrides `delivery_charge_tk = 0` for **both** `inside_dhaka` and `outside_dhaka`. Otherwise applies `StoreSetting` rates (`80` / `120`).
2. **`ProductDetailView.tsx`**:
   - For Panjabi products, replaces the `80 / 120 Tk` delivery line with `"সারা বাংলাদেশে ফ্রি ডেলিভারি (ক্যাশ অন ডেলিভারি)"` (BN) / `"Free Nationwide Delivery (Cash on Delivery)"` (EN) highlighted cleanly in `#0F4C4B`.
3. **`CartModal.tsx`**:
   - When `hasPanjabiInCart(cart)` is true: displays inline notice (`"পাঞ্জাবি অর্ডারে সারা বাংলাদেশে ডেলিভারি চার্জ সম্পূর্ণ ফ্রি"` / `"Free nationwide delivery unlocked for your Panjabi order"`), shows `ফ্রি (৳০)` / `FREE (৳0)` with subtle crossed-out `৳৮০` / `৳১২০` on both Inside Dhaka and Outside Dhaka buttons, sets `deliveryCharge = 0`, and computes exact `Total`.
   - When no Panjabi is in cart: retains standard `৮০` / `১২০` rates plus a quiet 1-line hint (`"পাঞ্জাবি যোগ করলে সারা বাংলাদেশে ডেলিভারি ফ্রি"` / `"Add a Panjabi for free nationwide delivery"`).
4. **`CheckoutView.tsx` & `OrderConfirmationView.tsx`**:
   - Uses identical `deliveryCharge = hasPanjabiInCart ? 0 : standardCharge` and shows `ফ্রি` / `FREE` in Delivery Zone and Order Summary so client and server totals match to the exact Taka. Mandatory login-before-checkout redirect (`/profile?redirect=/checkout`) remains untouched.

---

## 4. Editorial Hero Slide 0 & Anti-AI-Slop Promo Popup

### Hero Slide 0 (`LookbookHero.tsx`)
- Inserted as Slide 0 (first slide) using `/images/panjabi/hero-panjabi-campaign.jpeg` with `object-cover object-right md:object-[75%_25%]` framing.
- Copy (minimal, zero prices, zero badge clutter):
  - Eyebrow: `PANJABI EDIT · ২০% ছাড়` (BN) / `PANJABI EDIT · 20% OFF` (EN)
  - Headline: `কাশ্মীর পাঞ্জাবি কালেকশন` (BN) / `Kashmir Panjabi Edit` (EN)
  - Subtitle: `২০% ছাড় ও সারা বাংলাদেশে ফ্রি ডেলিভারি` (BN) / `20% Off & Free Delivery Across Bangladesh` (EN)
  - Primary CTA: `পাঞ্জাবি দেখুন` (BN) / `Shop Panjabi` (EN) → `/shop/panjabi`.
- Preserves all existing hero slides right after Slide 0, touch swipe, and `headlineTop > headerBottom + 24`.

### Restrained Editorial Promo Popup (`components/home/PanjabiPromoModal.tsx`)
- Mounted on `/` only; appears once per browser session (`sessionStorage.setItem("opp_panjabi_promo_seen", "1")`) after `1800ms`, ONLY when no other modal (`QuickViewModal`, `CartModal`, `MobileNavDrawer`) is open.
- Strict Sunlit Editorial styling (`max-w-[540px]`, `#FFFFFF`, `border-[#D8CEBD]`, `rounded-[4px]`, zero neon gradients/emojis/pulsing badges):
  - Left editorial crop of `hero-panjabi-campaign.jpeg` (compact top banner on mobile `390×844`).
  - Right column: `#0F4C4B` label (`সীমিত সময়ের অফার` / `LIMITED OFFER`), serif heading (`পাঞ্জাবিতে ২০% ছাড়` / `20% Off Panjabi Edit`), 1-line subtitle (`সারা বাংলাদেশে ডেলিভারি চার্জ সম্পূর্ণ ফ্রি` / `Free delivery anywhere in Bangladesh`), `#16221F` CTA (`পাঞ্জাবি দেখুন →` / `Explore Panjabis →`), quiet `পরে দেখব` / `Maybe later` dismiss link, and `44×44` top-right `×` button.
- Backdrop click + `Escape` + `data-lenis-prevent`; never breaks scroll after dismissal.

---

## 5. Offer Ribbon Update (`40%` → `20%`)

- Update announcement copy everywhere (`StoreHeader.tsx`, `lib/mock-data.ts`, backend `src/scripts/seed-business.ts`, `src/routes/settings.ts`, and live Neon `StoreSetting`):
  - BN: `"পাঞ্জাবি ও শীতকালীন অফার — ২০% ছাড় · পাঞ্জাবিতে সারা বাংলাদেশে ফ্রি ডেলিভারি"`
  - EN: `"Panjabi & Winter Offer — 20% Off · Free Nationwide Panjabi Delivery"`
- Flush Redis `opp:products*`, `opp:product:*`, and `opp:*settings*` keys.

---

## 6. Verification Checklist (Desktop `1440×900` & Mobile `390×844`, BN & EN)

- [ ] `GET /api/products` returns `38` active products (`8` Panjabis; Row 2 Panjabis each have `2` images); `GET /api/settings` shows `২০%` / `20%` and zero `৪০%` / `40%`.
- [ ] Offer ribbon shows `২০%` (BN) / `20%` (EN) with `0` occurrences of `৪০%` / `40%` anywhere on page.
- [ ] Hero Slide 0 loads `hero-panjabi-campaign.jpeg` (`naturalWidth > 0`), `headlineTop > headerBottom + 24`, `0` prices.
- [ ] 8 Panjabi cards render in 2 rows (4 at `৳১,২৫০` + 4 at `৳১,২৯৯` with crossed-out `৳১,৬২৫`), `0` broken images; Row 2 `QuickViewModal` & `ProductDetailView` show 2 working thumbnails, `0` color selectors, sizes `S`–`XXL`, and Free Nationwide Delivery notice.
- [ ] Promo popup appears cleanly once per session, fits `390×844`, dismisses via `×`, and does not reappear on reload.
- [ ] Adding a `৳১,২৯৯` Panjabi to cart shows `ফ্রি` / `FREE` (`৳০`) for both Inside Dhaka and Outside Dhaka with Total = `৳১,২৯৯`.
- [ ] Mobile header `<= 90px`, `0` horizontal overflow at `390×844`, `0` Bangla leaks in EN mode, logged-out `/checkout` redirects to `/profile?redirect=/checkout`, and unauthenticated `POST /api/orders` returns `401`.
