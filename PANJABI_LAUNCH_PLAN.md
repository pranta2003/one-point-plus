# One Point Plus — Panjabi Collection Launch Plan & Architecture

## 1. Asset Verification (Confirmed on Disk)

All 9 Panjabi product images are verified present in `public/images/panjabi/` with exact filenames:

| Product | Slug | Verified Image Paths |
|---|---|---|
| Product 1 — Kashmir Premium Embroidered Panjabi | `kashmir-embroidered-panjabi` | `/images/panjabi/panjabi-1-olive-main.png`, `/images/panjabi/panjabi-1-olive-angle.jpeg`, `/images/panjabi/panjabi-1-blue-main.png` |
| Product 2 — Royal Mint Green Embroidered Panjabi | `royal-mint-embroidered-panjabi` | `/images/panjabi/panjabi-2-mint-main.jpeg`, `/images/panjabi/panjabi-2-mint-angle.jpeg` |
| Product 3 — Royal White Embroidered Panjabi | `royal-white-embroidered-panjabi` | `/images/panjabi/panjabi-3-white-main.jpeg`, `/images/panjabi/panjabi-3-white-angle.jpeg` |
| Product 4 — Royal Grey Geometric Panjabi | `royal-grey-geometric-panjabi` | `/images/panjabi/panjabi-4-grey-main.jpeg`, `/images/panjabi/panjabi-4-grey-angle.jpeg` |

---

## 2. Database & Prisma Schema / Seed Plan (`E:\one-point-plus-backend`)

- **No destructive schema changes** — uses existing `Category`, `Product`, `ProductImage`, `Variant`, and `ProductVariant` models in `prisma/schema.prisma`.
- **Men's Taxonomy Integration**:
  - Upsert subcategory `cat-panjabi` (`slug: "panjabi"`, `name_bn: "পাঞ্জাবি"`, `name_en: "Panjabi"`, `parent_slug: "men"`, `is_active: true`, `thumbnail_url: "/images/panjabi/panjabi-1-olive-main.png"`).
  - Because `cat-panjabi` is non-baby (`slug !== "babys-clothing"`), all 4 Panjabis automatically belong to Men's Collection (`!isBabyProduct(p)`), while `slug === "panjabi"` allows clean filtering for the Homepage Panjabi Featured Row, Men's filter pills, `/shop?category=men`, `/shop/panjabi`, and `/shop?filter=offers`.
- **Idempotent Seed Script (`src/scripts/seed-panjabis.ts`)**:
  - Upserts all 4 active Panjabis by `slug` without modifying or deactivating existing products or orders.
  - All 4 products set `price_tk: 1250`, `original_price_tk: 1560`, `discount_percent: 20`, `is_featured: true`, `is_winter: false`, `is_active: true`.
  - **Size Variants (`ProductVariant`)**: Upserts full Panjabi sizes `["S", "M", "L", "XL", "XXL"]` with `stock_qty: 25` and `low_stock_threshold: 5` for each of the 4 products (aligned with `seed-business.ts`).
  - **Color Variants (`Variant`)**:
    - Product 1 (`kashmir-embroidered-panjabi`): `Olive Green` (`#556B2F`) and `Royal Blue` (`#1E40AF`) across `S`, `M`, `L`, `XL`, `XXL` (`stock: 25`).
    - Products 2, 3, and 4: Single empty/uncolored size rows (`colour: ""`, `colour_hex: null`) across `S`, `M`, `L`, `XL`, `XXL` (`stock: 25`) so no color selector renders.
  - **Alignment**: Keep `prisma/seed.ts` and `src/scripts/seed-business.ts` aligned so future re-seeds preserve the 4 Panjabis and their `stock_qty: 25` variants.
  - **Cache Flush**: Connect to Redis (when `REDIS_URL` is configured) and flush `opp:products*` and `opp:product:*` keys so `GET /api/products` immediately serves fresh Neon data.

---

## 3. Homepage Section Ordering (`HomeStorefrontView.tsx`)

To capture active Facebook & TikTok ad traffic immediately on landing:

1. **Editorial Lookbook Hero** (`LookbookHero`)
2. **Horizontal Circular Category Strip** (includes Panjabi shortcut)
3. **NEW — Panjabi Featured Row (`পাঞ্জাবি কালেকশন` / `Panjabi Collection`)** — placed **at the very top of product sections**, directly above Special Offers, Men's Collection, and Winter Collection:
   - Subtle `#0F4C4B` badge (`২০% ছাড়` / `20% OFF`) + warm ivory/cream framing.
   - Strict 4-card desktop row (`grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5`) showing Products 1–4 side-by-side.
4. **Special Offers** (Festive Blush `#FFEFE8`)
5. **Men's Collection** (with `পাঞ্জাবি` / `Panjabi` filter pill alongside Polo, T-Shirts, Formal, Winter, Discount Offers)
6. **Baby's Collection**
7. **Fabric Guide Teaser**

**Fallback & Catalog Parity**:
- Add all 4 Panjabis to `lib/mock-data.ts` (`SEED_CATEGORIES` + `SEED_PRODUCTS`) so SSR, static generation (`/products/[slug]`), and cold-start loads never flash missing items.
- Support `/shop?category=men`, `/shop/panjabi`, and `/shop?filter=offers` in `ShopCatalogView.tsx`.

---

## 4. Smart Color-Variant & Multi-Angle Gallery UX Rules

- **Strict Color-Selector Visibility (`QuickViewModal.tsx`, `ProductDetailView.tsx`)**:
  - Derive `colorOptions` from non-empty distinct variant colours.
  - If `colorOptions.length <= 1` (Products 2, 3, and 4), **completely omit** the Color section and color pills — display only Size selector (`S`, `M`, `L`, `XL`, `XXL`) and Quantity stepper.
  - On **Product 1 (`kashmir-embroidered-panjabi`)**, display localized Color pills:
    - `Olive Green` (`অলিভ গ্রিন` in BN, `#556B2F`) → switches active gallery image to `panjabi-1-olive-main.png`.
    - `Royal Blue` (`রয়্যাল ব্লু` in BN, `#1E40AF`) → switches active gallery image to `panjabi-1-blue-main.png`.
  - Pass selected `colour`, `size`, and active color `imageUrl` into `addToCart` so the Cart drawer and Checkout order summary reflect the exact chosen color and thumbnail.
- **Multi-Angle Gallery Thumbnails**:
  - Product 1 shows all 3 thumbnails (`olive-main`, `olive-angle`, `blue-main`).
  - Products 2, 3, and 4 show both thumbnails (`main` + AI studio `angle`).
  - Thumbnails remain clearly tappable in both desktop modal, mobile bottom-sheet, and full product detail page.

---

## 5. Pricing & Readable Strikethrough Typography Spec

Applied consistently across `ProductCard.tsx`, `QuickViewModal.tsx`, and `ProductDetailView.tsx`:

- **Sale Price**: Bold `৳১,২৫০` (BN) / `৳1,250` (EN) in `#16221F` (`tabular-nums`).
- **Original Price (High-Legibility Strikethrough)**: `৳১,৫৬০` (BN) / `৳1,560` (EN) styled with:
  ```text
  line-through decoration-[#574D43]/75 decoration-[1.25px] text-[#574D43] text-xs sm:text-sm tabular-nums
  ```
  ensuring every digit remains crisp and legible beneath the strikethrough line.
- **Discount Badge**: Crisp `#0F4C4B` badge with white text showing `২০% ছাড়` (BN) / `20% OFF` (EN) on cards, quick-view modal, and product detail view.

---

## 6. Verification Checklist

- [ ] `npx tsx src/scripts/seed-panjabis.ts` upserts all 4 Panjabis + `ProductVariant` (`stock_qty: 25`) + flushes Redis cache.
- [ ] Live API `GET https://one-point-plus-backend.onrender.com/api/products` returns all 4 Panjabis with `price_tk: 1250`, `original_price_tk: 1560`, `discount_percent: 20`.
- [ ] `npx tsc --noEmit` and `npm run build` pass with `0` errors in both repositories.
- [ ] Desktop (`1440×900`) live check on `/`: Panjabi 4-card row renders above Special Offers & Winter Collection, all 4 images load (`naturalWidth > 0`, `0` broken images), `৳১,২৫০` + `৳১,৫৬০` strikethrough + `২০% ছাড়` visible.
- [ ] Product 1 (`QuickViewModal` + `/products/kashmir-embroidered-panjabi`): 3 thumbnails, 2 Color options (Olive Green & Royal Blue), selecting Royal Blue switches main photo to `panjabi-1-blue-main.png`, all 5 sizes selectable.
- [ ] Products 2, 3, and 4: 2 thumbnails each, `0` color selector UI, all 5 sizes selectable.
- [ ] Mobile (`390×844`) live check: bottom-sheet modal scrolls smoothly with sticky Close (`×`) and `Add to Cart` inside viewport, `0` horizontal overflow, `0` Bangla leaks in `EN` mode, logged-out checkout routes to `/profile?redirect=/checkout`.
