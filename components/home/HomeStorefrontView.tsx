"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [quickFilter, setQuickFilter] = useState<HomeQuickFilter>("all");

  useEffect(() => {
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
      "mens-winter-jacket",
      "mens-casual-premium-t-shirt",
    ];
    const picked = slugs
      .map((s) => products.find((p) => p.slug === s))
      .filter((p): p is Product => Boolean(p));
    return picked.length >= 2 ? picked : products.slice(0, 4);
  }, [products]);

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

  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);

  return (
    <div>
      {/* 1. Editorial Lookbook Hero */}
      <LookbookHero slides={lookbookSlides} />

      {/* 2. Quick Category Strip */}
      <section
        aria-label={locale === "bn" ? "ক্যাটাগরি শর্টকাট" : "Quick Categories"}
        className="border-b border-[var(--color-border)] bg-[var(--color-bg)]"
      >
        <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {SEED_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop/${cat.slug}`}
                className="shrink-0 h-10 px-4 border border-[var(--color-border)] bg-[var(--color-bg)] hover:border-[var(--color-accent)] hover:bg-[var(--color-ivory)] text-[13px] font-semibold text-[var(--color-text)] inline-flex items-center rounded-[var(--radius-sm)] transition-[border-color,background-color] duration-150 ease-out"
              >
                {locale === "bn" ? cat.name_bn : cat.name_en}
              </Link>
            ))}
            <Link
              href="/fabric-guide"
              className="shrink-0 h-10 px-4 border border-[var(--color-border)] bg-[var(--color-ivory)] hover:border-[var(--color-accent)] text-[13px] font-semibold text-[var(--color-accent-ink)] inline-flex items-center rounded-[var(--radius-sm)] transition-[border-color] duration-150 ease-out"
            >
              {locale === "bn" ? "ফ্যাব্রিক গাইড" : "Fabric Guide"}
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Dense 5-Column Winter & Launch Product Grid */}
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

      {/* 4. Interactive Fabric Guide Teaser */}
      <FabricGuideTeaser />

      {/* 5. COD & Quality Check Summary Bar */}
      <section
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
      </section>
    </div>
  );
}
