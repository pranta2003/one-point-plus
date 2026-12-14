"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, MessageCircle } from "lucide-react";
import type { Product } from "@/types";
import { useStore } from "@/context/StoreProvider";
import { formatPriceTk } from "@/lib/format";
import { getFacebookPageUrl } from "@/lib/facebook";
import { RealPhotoSlot } from "@/components/catalog/RealPhotoSlot";

interface LookbookHeroProps {
  slides: Product[];
}

export function LookbookHero({ slides }: LookbookHeroProps) {
  const { locale, settings } = useStore();
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);
  const featuredList = slides.slice(0, 4);

  useEffect(() => {
    if (featuredList.length <= 1 || isPaused || prefersReducedMotion) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featuredList.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [featuredList.length, isPaused, prefersReducedMotion]);

  const currentProduct = featuredList[activeIndex] ?? featuredList[0];
  const secondaryProduct =
    featuredList[(activeIndex + 1) % Math.max(1, featuredList.length)];

  return (
    <section
      aria-label={locale === "bn" ? "মৌসুমি লুকবুক" : "Seasonal Lookbook"}
      className="bg-[var(--color-ivory)] border-b border-[var(--color-border)]"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-8 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left 7 columns: Bangla-first seasonal headline + promise + single primary CTA */}
          <div className="lg:col-span-7 space-y-4">
            <h1 className="text-[28px] sm:text-[36px] lg:text-[42px] font-bold leading-[1.18] tracking-[-0.02em] text-[var(--color-text)] text-balance">
              {locale === "bn"
                ? "শীতের আরামদায়ক স্টাইল ও প্রতিদিনের নির্ভরযোগ্য পোশাক"
                : "Winter Warmth & Everyday Menswear Built for Bangladesh"}
            </h1>

            <p className="text-[16px] leading-relaxed text-[var(--color-text-muted)] max-w-[54ch]">
              {locale === "bn"
                ? "নতুন পেজ, নতুন শুরু, কিন্তু আমাদের প্রতিশ্রুতি একটাই: ভালো মানের পোশাক, সঠিক দামে, নিশ্চিন্তে কেনাকাটা।"
                : "Good-quality clothing, at the right price, worry-free Cash on Delivery shopping nationwide."}
            </p>

            <p className="text-[13px] font-medium text-[var(--color-text)] tabular-nums">
              {locale === "bn"
                ? `সারা দেশে ক্যাশ অন ডেলিভারি · ঢাকার ভিতরে ${settings.delivery_inside_dhaka_tk} টাকা · ঢাকার বাইরে ${settings.delivery_outside_dhaka_tk} টাকা`
                : `Cash on Delivery Nationwide · ${settings.delivery_inside_dhaka_tk} Tk Inside Dhaka · ${settings.delivery_outside_dhaka_tk} Tk Outside Dhaka`}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/shop/winter-collection"
                className="inline-flex items-center justify-center gap-2 h-11 px-6 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[var(--radius-sm)] hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150 ease-out"
              >
                <span>
                  {locale === "bn"
                    ? "উইন্টার কালেকশন দেখুন"
                    : "Shop Winter Collection"}
                </span>
                <ArrowRight
                  className="h-4 w-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>

              <a
                href={fbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-11 px-5 border border-[var(--color-border-strong)] bg-[var(--color-bg)] text-[var(--color-text)] text-[14px] font-semibold rounded-[var(--radius-sm)] hover:bg-[var(--color-surface)] transition-[background-color] duration-150 ease-out"
              >
                <MessageCircle
                  className="h-4 w-4 text-[var(--color-fb)]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>
                  {locale === "bn"
                    ? "ফেসবুক ইনবক্সে অর্ডার"
                    : "Order via Facebook Inbox"}
                </span>
              </a>
            </div>
          </div>

          {/* Right 5 columns: Auto-swapping 2-card editorial 3:4 lookbook */}
          <div
            className="lg:col-span-5"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-2 gap-3 sm:gap-4"
              >
                {[currentProduct, secondaryProduct].map(
                  (item, idx) =>
                    item && (
                      <Link
                        key={`${item.id}-${idx}`}
                        href={`/products/${item.slug}`}
                        className="group block"
                      >
                        <RealPhotoSlot
                          url={item.images.find((i) => i.url)?.url ?? ""}
                          alt={locale === "bn" ? item.name_bn : item.name_en}
                          productName={
                            locale === "bn" ? item.name_bn : item.name_en
                          }
                          fabric={item.fabric}
                          priority
                        />
                        <div className="mt-2 flex items-baseline justify-between gap-2">
                          <span className="text-[13px] font-medium text-[var(--color-text)] truncate group-hover:underline">
                            {locale === "bn" ? item.name_bn : item.name_en}
                          </span>
                          <span className="text-[13px] font-bold text-[var(--color-pine)] shrink-0 tabular-nums">
                            {formatPriceTk(item.price_tk, locale)}
                          </span>
                        </div>
                      </Link>
                    )
                )}
              </motion.div>
            </AnimatePresence>

            {/* Minimal clickable slide indicators */}
            {featuredList.length > 1 && (
              <div
                className="mt-4 flex items-center justify-end gap-2"
                role="tablist"
                aria-label={
                  locale === "bn" ? "লুকবুক স্লাইড" : "Lookbook slides"
                }
              >
                {featuredList.map((slide, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={
                        locale === "bn"
                          ? `স্লাইড ${idx + 1}: ${slide.name_bn}`
                          : `Slide ${idx + 1}: ${slide.name_en}`
                      }
                      onClick={() => setActiveIndex(idx)}
                      className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ease-out ${
                        active
                          ? "w-7 bg-[var(--color-pine)]"
                          : "w-3 bg-[var(--color-border)] hover:bg-[var(--color-text-muted)]"
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
