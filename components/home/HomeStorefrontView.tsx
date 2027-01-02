"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/types";
import { api } from "@/lib/api";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "@/lib/mock-data";
import { useStore } from "@/context/StoreProvider";
import { LookbookHero } from "./LookbookHero";
import { FabricGuideTeaser } from "./FabricGuideTeaser";
import { PanjabiPromoModal } from "./PanjabiPromoModal";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductGridSkeleton } from "@/components/catalog/ProductGridSkeleton";

type MensHomeFilter = "all-men" | "panjabi" | "polo" | "tshirt" | "formal" | "winter" | "discount";

const PANJABI_SLUGS_ORDER = [
  "kashmir-embroidered-panjabi",
  "royal-mint-embroidered-panjabi",
  "royal-white-embroidered-panjabi",
  "royal-grey-geometric-panjabi",
  "festive-crimson-gold-panjabi",
  "royal-butter-yellow-panjabi",
  "royal-navy-gold-panjabi",
  "sultan-golden-mustard-panjabi",
];

export function HomeStorefrontView() {
  const { locale } = useStore();
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [mensFilter, setMensFilter] = useState<MensHomeFilter>("all-men");

  useEffect(() => {
    setMounted(true);
    let active = true;
    api
      .getProducts()
      .then((res) => {
        if (active && res.items.length > 0) {
          setProducts(res.items);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setCatalogLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const lookbookSlides = useMemo(() => {
    const slugs = [
      "mens-winter-hoodie-fleece",
      "mens-pique-polo-t-shirt",
      "mens-casual-premium-t-shirt",
      "baby-winter-fleece-set",
    ];
    const picked = slugs
      .map((s) => products.find((p) => p.slug === s))
      .filter((p): p is Product => Boolean(p));
    return picked.length >= 2 ? picked : products.slice(0, 4);
  }, [products]);

  const circularCategories = useMemo(
    () => [
      ...SEED_CATEGORIES.map((c) => ({
        id: c.id,
        label_bn: c.name_bn,
        label_en: c.name_en,
        href: `/shop/${c.slug}`,
        img: c.thumbnail_url ?? "",
      })),
      {
        id: "cat-wool",
        label_bn: "উল সোয়েটার",
        label_en: "Wool Knitwear",
        href: "/shop/winter-collection?fabric=Wool",
        img: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=400&q=80",
      },
      {
        id: "cat-fabric",
        label_bn: "ফ্যাব্রিক গাইড",
        label_en: "Fabric Guide",
        href: "/fabric-guide",
        img: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=400&q=80",
      },
    ],
    [products]
  );

  const catSlugOf = (p: Product) =>
    p.category?.slug ??
    SEED_CATEGORIES.find((c) => c.id === p.category_id)?.slug ??
    p.category_id;
  const isBabyProduct = (p: Product) => catSlugOf(p) === "babys-clothing";
  const isPanjabiProduct = (p: Product) =>
    catSlugOf(p) === "panjabi" || p.slug.includes("panjabi");

  const panjabiProducts = useMemo(() => {
    const matched = products.filter((p) => isPanjabiProduct(p));
    return [...matched].sort((a, b) => {
      const ia = PANJABI_SLUGS_ORDER.indexOf(a.slug);
      const ib = PANJABI_SLUGS_ORDER.indexOf(b.slug);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [products]);

  const mensProducts = useMemo(() => {
    const mens = products.filter((p) => !isBabyProduct(p));
    switch (mensFilter) {
      case "panjabi":
        return mens.filter((p) => isPanjabiProduct(p));
      case "polo":
        return mens.filter((p) => catSlugOf(p) === "polo-t-shirts");
      case "tshirt":
        return mens.filter((p) => catSlugOf(p) === "t-shirts");
      case "formal":
        return mens.filter((p) => catSlugOf(p) === "formal-shirts");
      case "winter":
        return mens.filter((p) => catSlugOf(p) === "winter-collection");
      case "discount":
        return mens.filter(
          (p) =>
            typeof p.discount_percent === "number" && p.discount_percent > 0
        );
      default:
        return mens;
    }
  }, [products, mensFilter]);

  const offeredProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          typeof p.discount_percent === "number" && p.discount_percent > 0
      ),
    [products]
  );

  const babyProducts = useMemo(
    () => products.filter((p) => isBabyProduct(p)),
    [products]
  );

  const canAnimate = mounted && !prefersReducedMotion;

  return (
    <div>
      {/* 0. Restrained Once-Per-Session Editorial Promo Popup */}
      <PanjabiPromoModal />

      {/* 1. Editorial Lookbook Hero */}
      <LookbookHero slides={lookbookSlides} />

      {/* 2. Horizontal Circular Category Strip */}
      <section
        aria-label={locale === "bn" ? "ক্যাটাগরি শর্টকাট" : "Quick Categories"}
        className="border-b border-[#D8CEBD] bg-[#FFFBF4]"
      >
        <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-6">
          <div className="flex items-start justify-start lg:justify-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar pb-1">
            {circularCategories.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="group shrink-0 flex flex-col items-center text-center w-20 sm:w-24 gap-2"
              >
                <span className="h-20 w-20 rounded-full overflow-hidden ring-1 ring-[#D8CEBD] bg-[#FFF3E6] flex items-center justify-center group-hover:ring-2 group-hover:ring-[#0F4C4B] transition-all duration-200 ease-out">
                  {item.img && (
                    <img
                      src={item.img}
                      alt={locale === "bn" ? item.label_bn : item.label_en}
                      width={80}
                      height={80}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top transition-transform duration-200 ease-out group-hover:scale-[1.06]"
                    />
                  )}
                </span>
                <span className="text-[12px] sm:text-[13px] font-medium text-[var(--color-text)] leading-snug group-hover:text-[var(--color-pine)]">
                  {locale === "bn" ? item.label_bn : item.label_en}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2.5. Featured Panjabi Collection Row — Top of Product Sections (Above Special Offers & Winter) */}
      {panjabiProducts.length > 0 && (
        <section
          aria-label={locale === "bn" ? "পাঞ্জাবি কালেকশন" : "Panjabi Collection"}
          data-section="panjabi-featured"
          className="border-b border-[#D8CEBD] bg-[#FFFBF4]"
        >
          <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-8 sm:py-10">
            <motion.div
              initial={canAnimate ? { opacity: 0, y: 14 } : false}
              whileInView={canAnimate ? { opacity: 1, y: 0 } : undefined}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 lg:pr-14"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span
                    className={`inline-block px-2.5 py-0.5 bg-[#0F4C4B] text-[#FFFBF4] text-[11px] font-bold rounded-[2px] tabular-nums ${
                      locale === "en" ? "uppercase tracking-[0.06em] font-brand" : ""
                    }`}
                  >
                    {locale === "bn"
                      ? "২০% ছাড় · সারা বাংলাদেশে ফ্রি ডেলিভারি"
                      : "20% Off · Free Nationwide Delivery"}
                  </span>
                  <span className="h-[2px] w-8 bg-[#FED90B]" aria-hidden="true" />
                </div>
                <h2 className="text-[20px] sm:text-[24px] font-bold text-[var(--color-text)]">
                  {locale === "bn" ? "পাঞ্জাবি কালেকশন" : "Panjabi Collection"}
                </h2>
                <p className="text-[13px] text-[var(--color-text-muted)] mt-1">
                  {locale === "bn"
                    ? "প্রিমিয়াম এমব্রয়ডারি ও জ্যাকার্ড পাঞ্জাবি — সব সাইজে স্টকে আছে, সারা বাংলাদেশে ফ্রি ক্যাশ অন ডেলিভারি।"
                    : "Premium embroidered & jacquard Panjabis — full size range in stock with free nationwide Cash on Delivery."}
                </p>
              </div>
              <Link
                href="/shop?category=men"
                className="inline-flex items-center gap-1 h-9 px-3 text-[13px] font-semibold text-[var(--color-text)] underline underline-offset-4 hover:text-[var(--color-accent-ink)] shrink-0"
              >
                <span>{locale === "bn" ? "ছেলেদের সব কালেকশন" : "Browse Men's Collection"}</span>
                <ArrowRight
                  className="h-4 w-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
            </motion.div>

            {catalogLoading && panjabiProducts.length === 0 ? (
              <ProductGridSkeleton
                count={4}
                columnsClassName="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
              />
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {panjabiProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    priority={index < 4}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 3. Special Offers — Festive Blush (#FFEFE8) */}
      {offeredProducts.length > 0 && (
        <section
          aria-label={
            locale === "bn" ? "বিশেষ অফার কালেকশন" : "Special Offers"
          }
          className="border-b border-[#D8CEBD] bg-[#FFEFE8]"
        >
          <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-8 sm:py-10">
            <motion.div
              initial={canAnimate ? { opacity: 0, y: 14 } : false}
              whileInView={canAnimate ? { opacity: 1, y: 0 } : undefined}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 lg:pr-14"
            >
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`inline-block px-2.5 py-0.5 bg-[#0F4C4B] text-white text-[11px] font-bold rounded-[2px] ${locale === "en" ? "uppercase tracking-[0.08em] font-brand" : ""}`}>
                    {locale === "bn" ? "বিশেষ ছাড়" : "Limited Offers"}
                  </span>
                  <span className="h-[2px] w-8 bg-[#FED90B]" aria-hidden="true" />
                </div>
                <h2 className="text-[20px] sm:text-[24px] font-bold text-[var(--color-text)]">
                  {locale === "bn"
                    ? "বিশেষ অফার কালেকশন"
                    : "Special Offers"}
                </h2>
                <p className="text-[13px] text-[var(--color-text-muted)] mt-1">
                  {locale === "bn"
                    ? "সীমিত সময়ের ছাড় — আগের দামের পাশে এখনকার অফার দাম দেখুন।"
                    : "Limited-time reductions — compare the strikethrough was-price with today's offer price."}
                </p>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1 h-9 px-3 text-[13px] font-semibold text-[var(--color-text)] underline underline-offset-4 hover:text-[var(--color-accent-ink)] shrink-0"
              >
                <span>{locale === "bn" ? "সব অফার দেখুন" : "View All Offers"}</span>
                <ArrowRight
                  className="h-4 w-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
            </motion.div>

            <ProductGrid products={offeredProducts} priorityCount={0} loading={catalogLoading} />
          </div>
        </section>
      )}

      {/* 4. Men's Collection — dedicated Men's-only section with filter pills */}
      <section
        aria-label={locale === "bn" ? "ছেলেদের কালেকশন" : "Men's Collection"}
        className="mx-auto max-w-[1440px] px-3 sm:px-6 py-8 sm:py-10"
      >
        <motion.div
          initial={canAnimate ? { opacity: 0, y: 14 } : false}
          whileInView={canAnimate ? { opacity: 1, y: 0 } : undefined}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 lg:pr-14"
        >
          <div>
            <h2 className="text-[20px] sm:text-[24px] font-bold text-[var(--color-text)]">
              {locale === "bn" ? "ছেলেদের কালেকশন" : "Men's Collection"}
            </h2>
            <p className="text-[13px] text-[var(--color-text-muted)] mt-1">
              {locale === "bn"
                ? "ছেলেদের সব পোশাক এক জায়গায় — পোলো, টি-শার্ট, ফর্মাল ও উইন্টার কালেকশন।"
                : "All men's clothing in one place — polos, tees, formal shirts and winter layers."}
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-1 h-9 px-3 text-[13px] font-semibold text-[var(--color-text)] underline underline-offset-4 hover:text-[var(--color-accent-ink)] shrink-0"
          >
            <span>{locale === "bn" ? "সব ছেলেদের পোশাক দেখুন" : "View All Men's Clothing"}</span>
            <ArrowRight
              className="h-4 w-4"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </Link>
        </motion.div>

        <div
          role="group"
          aria-label={locale === "bn" ? "ছেলেদের ফিল্টার" : "Men's Filters"}
          className="flex flex-wrap items-center gap-1.5 mb-6"
        >
          {(
            [
              { id: "all-men", bn: "সব ছেলেদের পোশাক", en: "All Men's Clothing" },
              { id: "panjabi", bn: "পাঞ্জাবি", en: "Panjabi" },
              { id: "polo", bn: "পোলো টি-শার্ট", en: "Polo T-Shirts" },
              { id: "tshirt", bn: "টি-শার্ট", en: "T-Shirts" },
              { id: "formal", bn: "ফর্মাল শার্ট", en: "Formal Shirts" },
              { id: "winter", bn: "উইন্টার কালেকশন", en: "Winter Collection" },
              { id: "discount", bn: "ডিসকাউন্ট অফার", en: "Discount Offers" },
            ] as const
          ).map((tab) => {
            const active = mensFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMensFilter(tab.id)}
                aria-pressed={active}
                className={`h-9 px-3 text-[12px] font-semibold border rounded-[var(--radius-sm)] transition-[background-color,border-color,color] duration-150 ease-out ${
                  active
                    ? "bg-[#16221F] text-white border-[#16221F]"
                    : "bg-[#FFFFFF] text-[#16221F] border-[#D8CEBD] hover:border-[#0F4C4B]"
                }`}
              >
                {locale === "bn" ? tab.bn : tab.en}
              </button>
            );
          })}
        </div>

        <ProductGrid
          products={mensProducts}
          onResetFilters={() => setMensFilter("all-men")}
          priorityCount={0}
          loading={catalogLoading}
        />
      </section>

      {/* 5. Baby's Collection — Soft Peach-Cream (#FFF5EA) */}
      <section
        aria-label={locale === "bn" ? "বেবি কালেকশন" : "Baby's Collection"}
        className="border-t border-[#D8CEBD] bg-[#FFF5EA]"
      >
        <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-8 sm:py-10">
          <motion.div
            initial={canAnimate ? { opacity: 0, y: 14 } : false}
            whileInView={canAnimate ? { opacity: 1, y: 0 } : undefined}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 lg:pr-14"
          >
            <div>
              <h2 className="text-[20px] sm:text-[24px] font-bold text-[var(--color-text)]">
                {locale === "bn" ? "বেবি কালেকশন" : "Baby's Collection"}
              </h2>
              <p className="text-[13px] text-[var(--color-text-muted)] mt-1">
                {locale === "bn"
                  ? "শিশুদের নরম ও আরামদায়ক কটন পোশাক — প্রতিদিনের সেট থেকে উইন্টার সেট পর্যন্ত।"
                  : "Soft, gentle clothing for little ones — from everyday cotton sets to winter warmth."}
              </p>
            </div>
            <Link
              href="/shop/babys-clothing"
              className="inline-flex items-center gap-1 h-9 px-3 text-[13px] font-semibold text-[var(--color-text)] underline underline-offset-4 hover:text-[var(--color-accent-ink)] shrink-0"
            >
              <span>
                {locale === "bn"
                  ? "সব বেবি পোশাক দেখুন"
                  : "View All Baby's Clothing"}
              </span>
              <ArrowRight
                className="h-4 w-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </Link>
          </motion.div>

          <ProductGrid products={babyProducts} priorityCount={0} loading={catalogLoading} />
        </div>
      </section>

      {/* 6. Interactive Fabric Guide Teaser — meets #store-footer cleanly */}
      <motion.div
        initial={canAnimate ? { opacity: 0, y: 16 } : false}
        whileInView={canAnimate ? { opacity: 1, y: 0 } : undefined}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="-mb-16"
      >
        <FabricGuideTeaser />
      </motion.div>
    </div>
  );
}
