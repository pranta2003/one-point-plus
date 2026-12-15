"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, MessageCircle, Truck } from "lucide-react";
import type { Product } from "@/types";
import { api } from "@/lib/api";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "@/lib/mock-data";
import { getFacebookPageUrl } from "@/lib/facebook";
import { useStore } from "@/context/StoreProvider";
import { LookbookHero } from "./LookbookHero";
import { FabricGuideTeaser } from "./FabricGuideTeaser";
import { ProductGrid } from "@/components/catalog/ProductGrid";

type HomeQuickFilter = "all" | "winter" | "priced" | "inbox";

export function HomeStorefrontView() {
  const { locale, settings } = useStore();
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [quickFilter, setQuickFilter] = useState<HomeQuickFilter>("all");

  useEffect(() => {
    setMounted(true);
    api
      .getProducts()
      .then((res) => {
        if (res.items.length > 0) {
          setProducts(res.items);
        }
      })
      .catch(() => undefined);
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
        img:
          products.find((p) => p.slug === "mens-wool-sweater")?.images[0]
            ?.url ?? "",
      },
      {
        id: "cat-fabric",
        label_bn: "ফ্যাব্রিক গাইড",
        label_en: "Fabric Guide",
        href: "/fabric-guide",
        img:
          products.find((p) => p.slug === "mens-premium-formal-shirt")
            ?.images[0]?.url ?? "",
      },
    ],
    [products]
  );

  const orderedProducts = useMemo(() => {
    // Seasonal rule (December): Winter items lead, then remaining active catalog
    const sorted = [...products].sort((a, b) => {
      if (a.is_winter_focus !== b.is_winter_focus) {
        return a.is_winter_focus ? -1 : 1;
      }
      return 0;
    });

    if (quickFilter === "winter") {
      return sorted.filter((p) => p.is_winter_focus);
    }
    if (quickFilter === "priced") {
      return sorted.filter((p) => p.price_tk !== null);
    }
    if (quickFilter === "inbox") {
      return sorted.filter((p) => p.price_tk === null);
    }
    return sorted;
  }, [products, quickFilter]);

  const offeredProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          typeof p.discount_percent === "number" && p.discount_percent > 0
      ),
    [products]
  );

  const forYouProducts = useMemo(() => {
    const slugs = [
      "baby-soft-cotton-everyday-set",
      "mens-linen-polo-t-shirt",
      "mens-wool-sweater",
      "baby-winter-fleece-set",
      "mens-silk-party-shirt",
      "mens-winter-sweatshirt",
      "baby-everyday-onesie-set",
      "mens-premium-formal-shirt",
      "mens-pique-polo-t-shirt",
      "baby-soft-knit-set",
    ];
    const picked = slugs
      .map((s) => products.find((p) => p.slug === s))
      .filter((p): p is Product => Boolean(p));
    if (picked.length >= 10) return picked.slice(0, 10);
    const rest = products.filter((p) => !picked.includes(p));
    return [...picked, ...rest].slice(0, 10);
  }, [products]);

  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);
  const canAnimate = mounted && !prefersReducedMotion;

  return (
    <div>
      {/* 1. Editorial Lookbook Hero */}
      <LookbookHero slides={lookbookSlides} />

      {/* 2. Horizontal Circular Category Strip (SHEIN Reference Style in Bangla) */}
      <section
        aria-label={locale === "bn" ? "ক্যাটাগরি শর্টকাট" : "Quick Categories"}
        className="border-b border-[var(--color-border)] bg-[var(--color-bg)]"
      >
        <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-6">
          <div className="flex items-start justify-start lg:justify-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar pb-1">
            {circularCategories.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="group shrink-0 flex flex-col items-center text-center w-20 sm:w-24 gap-2"
              >
                <span className="h-20 w-20 rounded-full overflow-hidden border border-[var(--color-border)] bg-[var(--color-ivory)] flex items-center justify-center group-hover:border-[var(--color-pine)] transition-[border-color] duration-150 ease-out">
                  {item.img && (
                    <img
                      src={item.img}
                      alt={locale === "bn" ? item.label_bn : item.label_en}
                      width={80}
                      height={80}
                      loading="eager"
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

      {/* 3. Special Offers — discounted garments with top-left % offer badges */}
      {offeredProducts.length > 0 && (
        <section
          aria-label={
            locale === "bn" ? "বিশেষ অফার কালেকশন" : "Special Offers"
          }
          className="border-b border-[var(--color-border)] bg-[var(--color-ivory)]"
        >
          <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-8 sm:py-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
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
            </div>

            <ProductGrid products={offeredProducts} priorityCount={5} />
          </div>
        </section>
      )}

      {/* 4. Dense 5-Column Winter & Launch Product Grid */}
      <section
        aria-label={
          locale === "bn" ? "সব কালেকশন গ্রিড" : "Winter & Launch Products"
        }
        className="mx-auto max-w-[1440px] px-3 sm:px-6 py-8 sm:py-10"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-[20px] sm:text-[24px] font-bold text-[var(--color-text)]">
              {locale === "bn"
                ? "উইন্টার ও লঞ্চ কালেকশন"
                : "Winter & Launch Collection"}
            </h2>
            <p className="text-[13px] text-[var(--color-text-muted)] mt-1">
              {locale === "bn"
                ? "পছন্দের রঙ বেছে নিন এবং সরাসরি ব্যাগে যোগ করুন অথবা বিস্তারিত দেখুন।"
                : "Select a colour swatch to preview variants or quick-add directly to your COD bag."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label={locale === "bn" ? "দ্রুত ফিল্টার" : "Quick Filter"}
              className="flex flex-wrap items-center gap-1.5"
            >
              {(
                [
                  { id: "all", bn: "সব পণ্য", en: "All" },
                  { id: "winter", bn: "উইন্টার", en: "Winter" },
                  { id: "priced", bn: "নির্ধারিত দাম", en: "Fixed Price" },
                  { id: "inbox", bn: "ইনবক্স দাম", en: "Inbox Price" },
                ] as const
              ).map((tab) => {
                const active = quickFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setQuickFilter(tab.id)}
                    aria-pressed={active}
                    className={`h-9 px-3 text-[12px] font-semibold border rounded-[var(--radius-sm)] transition-[background-color,border-color,color] duration-150 ease-out ${
                      active
                        ? "bg-[var(--color-primary)] text-[var(--color-primary-contrast)] border-[var(--color-primary)]"
                        : "bg-[var(--color-bg)] text-[var(--color-text)] border-[var(--color-border)] hover:border-[var(--color-border-strong)]"
                    }`}
                  >
                    {locale === "bn" ? tab.bn : tab.en}
                  </button>
                );
              })}
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center gap-1 h-9 px-3 text-[13px] font-semibold text-[var(--color-text)] underline underline-offset-4 hover:text-[var(--color-accent-ink)]"
            >
              <span>{locale === "bn" ? "সব ফিল্টার সহ শপ" : "Full Shop"}</span>
              <ArrowRight
                className="h-4 w-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        <ProductGrid
          products={orderedProducts}
          onResetFilters={() => setQuickFilter("all")}
          priorityCount={5}
        />
      </section>

      {/* 5. Just For You — mixed Men's & Baby's discovery grid */}
      <section
        aria-label={
          locale === "bn" ? "আপনার জন্য বাছাই" : "Just For You"
        }
        className="mx-auto max-w-[1440px] px-3 sm:px-6 py-8 sm:py-10"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-[20px] sm:text-[24px] font-bold text-[var(--color-text)]">
              {locale === "bn" ? "আপনার জন্য বাছাই" : "Just For You"}
            </h2>
            <p className="text-[13px] text-[var(--color-text-muted)] mt-1">
              {locale === "bn"
                ? "ছেলেদের ও বেবি পোশাকের মিশ্র হাইলাইট — নতুন কিছু আবিষ্কার করুন।"
                : "A mixed Menswear & Baby's highlights edit — discover something new."}
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 h-9 px-3 text-[13px] font-semibold text-[var(--color-text)] underline underline-offset-4 hover:text-[var(--color-accent-ink)] shrink-0"
          >
            <span>{locale === "bn" ? "সব পণ্য দেখুন" : "View All Products"}</span>
            <ArrowRight
              className="h-4 w-4"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </Link>
        </div>

        <ProductGrid products={forYouProducts} priorityCount={0} />
      </section>

      {/* 6. Interactive Fabric Guide Teaser */}
      <motion.div
        initial={canAnimate ? { opacity: 0, y: 16 } : false}
        whileInView={canAnimate ? { opacity: 1, y: 0 } : undefined}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <FabricGuideTeaser />
      </motion.div>

      {/* 7. COD & Quality Check Summary Bar */}
      <motion.section
        initial={canAnimate ? { opacity: 0, y: 16 } : false}
        whileInView={canAnimate ? { opacity: 1, y: 0 } : undefined}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        aria-label={
          locale === "bn" ? "ক্যাশ অন ডেলিভারি নিশ্চয়তা" : "COD Promise"
        }
        className="mx-auto max-w-[1440px] px-3 sm:px-6 py-8 sm:py-10"
      >
        <div className="border border-[var(--color-border)] bg-[var(--color-ivory)] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 text-[14px]">
            <div className="flex items-center gap-2.5">
              <Truck
                className="h-5 w-5 text-[var(--color-pine)] shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span className="font-medium text-[var(--color-text)]">
                {locale === "bn"
                  ? "সারা দেশে ক্যাশ অন ডেলিভারি: পণ্য হাতে পেয়ে পেমেন্ট"
                  : "Nationwide Cash on Delivery: Pay on hand"}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <CheckCircle2
                className="h-5 w-5 text-[var(--color-pine)] shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span className="font-medium text-[var(--color-text)]">
                {locale === "bn"
                  ? "পাঠানোর আগে প্রতিটি পোশাক কোয়ালিটি চেক"
                  : "Every piece quality checked before dispatch"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/delivery-cod"
              className="inline-flex items-center justify-center h-11 px-5 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[13px] font-semibold rounded-[var(--radius-sm)] hover:opacity-90 transition-[opacity] duration-150 ease-out"
            >
              {locale === "bn" ? "ডেলিভারি নীতি জানুন" : "Delivery & COD Policy"}
            </Link>
            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 h-11 px-5 bg-[var(--color-fb)] text-[var(--color-primary-contrast)] text-[13px] font-semibold rounded-[var(--radius-sm)] hover:opacity-95 transition-[opacity] duration-150 ease-out"
            >
              <MessageCircle
                className="h-4 w-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>
                {locale === "bn" ? "ফেসবুক পেজ ইনবক্স" : "Facebook Inbox"}
              </span>
            </a>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
