"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import type { Product } from "@/types";
import { useStore } from "@/context/StoreProvider";
import { formatPriceTk } from "@/lib/format";
import { getFacebookPageUrl } from "@/lib/facebook";

interface LookbookHeroProps {
  slides: Product[];
}

interface HeroCampaignSlide {
  id: string;
  product: Product;
  headline_bn: string;
  headline_en: string;
  sub_bn: string;
  sub_en: string;
  cta_bn: string;
  cta_en: string;
  href: string;
}

export function LookbookHero({ slides }: LookbookHeroProps) {
  const { locale, settings } = useStore();
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const canAnimate = mounted && !prefersReducedMotion;
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);

  const campaigns: HeroCampaignSlide[] = slides.slice(0, 4).map((product, idx) => {
    const copy = [
      {
        headline_bn: "শীতের নতুন অনুভূতি",
        headline_en: "A New Feel For Winter",
        sub_bn: "ফ্লিস লাইনিং উইন্টার হুডি ৯৫০ টাকা · সারা দেশে ক্যাশ অন ডেলিভারি",
        sub_en: "Fleece-lined Winter Hoodies at 950 Tk · Cash on Delivery nationwide",
        cta_bn: "উইন্টার কালেকশন দেখুন",
        cta_en: "Shop Winter Collection",
        href: "/shop/winter-collection",
      },
      {
        headline_bn: "ক্লাসিক পিকে পোলো রেঞ্জ",
        headline_en: "Everyday Pique & Linen Polos",
        sub_bn: "One Point Plus লঞ্চ কালেকশন ৬৫০ টাকা · অফিস ও প্রতিদিনের আরাম",
        sub_en: "One Point Plus launch polos at 650 Tk · Crisp breathable collar fit",
        cta_bn: "পোলো কালেকশন দেখুন",
        cta_en: "Shop Polo Shirts",
        href: "/shop/polo-t-shirts",
      },
      {
        headline_bn: "প্রিমিয়াম কটন টি-শার্ট",
        headline_en: "Soft Cotton Everyday Tees",
        sub_bn: "রোজকার লুকটা হোক একটু বেশি ফ্রেশ · দাম মাত্র ৬০০ টাকা",
        sub_en: "Clean cotton comfort for office, travel, and daily wear at 600 Tk",
        cta_bn: "টি-শার্ট দেখুন",
        cta_en: "Shop T-Shirts",
        href: "/shop/t-shirts",
      },
      {
        headline_bn: "বেবি উইন্টার ও কটন সেট",
        headline_en: "Gentle Baby Winter & Cotton",
        sub_bn: "শিশুদের কোমল ত্বকের জন্য আরামদায়ক কটন ও ফ্লিস কালেকশন",
        sub_en: "Soft fleece and breathable cotton sets for little ones · Order by Inbox",
        cta_bn: "বেবি কালেকশন দেখুন",
        cta_en: "Shop Baby's Clothing",
        href: "/shop/babys-clothing",
      },
    ][idx % 4];

    return {
      id: product.id,
      product,
      ...copy,
    };
  });

  useEffect(() => {
    if (campaigns.length <= 1 || isHovered) {
      return;
    }
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % campaigns.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [campaigns.length, isHovered, activeIndex]);

  const currentSlide = campaigns[activeIndex] ?? campaigns[0];
  if (!currentSlide) return null;

  const goPrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + campaigns.length) % campaigns.length);
  };

  const goNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % campaigns.length);
  };

  const imageUrl = currentSlide.product.images.find((i) => i.url)?.url ?? "";

  return (
    <section
      aria-label={locale === "bn" ? "মৌসুমি ক্যাম্পেইন ব্যানার" : "Seasonal Campaign Banner"}
      className="relative w-full min-h-[460px] lg:min-h-[540px] bg-[var(--color-pine)] overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={currentSlide.id}
          initial={
            canAnimate
              ? { opacity: 0.4, x: direction > 0 ? 32 : -32 }
              : false
          }
          animate={{ opacity: 1, x: 0 }}
          exit={
            canAnimate
              ? { opacity: 0.4, x: direction > 0 ? -32 : 32 }
              : undefined
          }
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full min-h-[460px] lg:min-h-[540px] flex items-center"
        >
          {/* Full-bleed background editorial photography */}
          {imageUrl && (
            <motion.img
              src={imageUrl}
              alt={
                locale === "bn"
                  ? currentSlide.headline_bn
                  : currentSlide.headline_en
              }
              width={1600}
              height={900}
              loading="eager"
              initial={canAnimate ? { scale: 1.08, opacity: 0 } : false}
              animate={{ scale: 1, opacity: 1 }}
              transition={
                canAnimate
                  ? { duration: 3.5, ease: "easeOut" }
                  : { duration: 0 }
              }
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
          )}

          {/* Left dark scrim band for guaranteed WCAG contrast on white editorial type */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#16221F]/90 via-[#16221F]/45 to-transparent"
          />

          {/* Editorial Overlay Content */}
          <div className="relative z-10 mx-auto max-w-[1440px] w-full px-5 sm:px-10 pt-14 pb-24 lg:pt-20 lg:pb-24">
            <div className="max-w-[540px] space-y-4 text-[var(--color-primary-contrast)]">
              <motion.p
                initial={canAnimate ? { y: 18, opacity: 0 } : false}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.45, delay: 0, ease: [0.22, 1, 0.36, 1] }}
                className="text-[13px] font-semibold tracking-wide text-[var(--color-primary-contrast)]/90 tabular-nums"
              >
                {locale === "bn" ? currentSlide.product.name_bn : currentSlide.product.name_en}
                {" · "}
                {formatPriceTk(currentSlide.product.price_tk, locale)}
              </motion.p>

              <motion.h1
                initial={canAnimate ? { y: 18, opacity: 0 } : false}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="text-[32px] sm:text-[44px] lg:text-[52px] font-bold leading-[1.12] tracking-[-0.02em] text-balance"
              >
                {locale === "bn"
                  ? currentSlide.headline_bn
                  : currentSlide.headline_en}
              </motion.h1>

              <motion.p
                initial={canAnimate ? { y: 18, opacity: 0 } : false}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="text-[16px] leading-relaxed text-[var(--color-primary-contrast)]/90 max-w-[46ch]"
              >
                {locale === "bn" ? currentSlide.sub_bn : currentSlide.sub_en}
              </motion.p>

              <motion.div
                initial={canAnimate ? { y: 18, opacity: 0 } : false}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.45, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-wrap items-center gap-3 pt-2"
              >
                <Link
                  href={currentSlide.href}
                  className="inline-flex items-center justify-center gap-2 h-11 px-6 bg-[var(--color-bg)] text-[var(--color-pine)] text-[14px] font-bold rounded-[2px] hover:bg-[var(--color-ivory)] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-out"
                >
                  <span>
                    {locale === "bn"
                      ? currentSlide.cta_bn
                      : currentSlide.cta_en}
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
                  className="inline-flex items-center justify-center gap-2 h-11 px-5 border border-[var(--color-primary-contrast)]/60 bg-[var(--color-pine)]/70 text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[2px] hover:bg-[var(--color-pine)] transition-[background-color] duration-150 ease-out"
                >
                  <MessageCircle
                    className="h-4 w-4"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>
                    {locale === "bn"
                      ? "ফেসবুক ইনবক্সে অর্ডার"
                      : "Order via Facebook Inbox"}
                  </span>
                </a>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Bottom controls: progress indicators bottom-left, prev/next arrows bottom-right */}
      {campaigns.length > 1 && (
        <>
          <div
            className="absolute bottom-4 left-5 sm:left-10 z-20 flex items-center gap-2"
            role="tablist"
            aria-label={locale === "bn" ? "লুকবুক স্লাইড" : "Lookbook slides"}
          >
            {campaigns.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={
                    locale === "bn"
                      ? `স্লাইড ${idx + 1}: ${slide.headline_bn}`
                      : `Slide ${idx + 1}: ${slide.headline_en}`
                  }
                  onClick={() => {
                    setDirection(idx > activeIndex ? 1 : -1);
                    setActiveIndex(idx);
                  }}
                  className={`relative h-1.5 rounded-full overflow-hidden transition-[width] duration-200 ease-out ${
                    active
                      ? "w-12 bg-[var(--color-primary-contrast)]/35"
                      : "w-3 bg-[var(--color-primary-contrast)]/45 hover:bg-[var(--color-primary-contrast)]/75"
                  }`}
                >
                  {active && (
                    <motion.span
                      key={`hero-bar-${activeIndex}-${isHovered ? "paused" : "run"}`}
                      initial={canAnimate ? { scaleX: 0 } : false}
                      animate={{ scaleX: 1 }}
                      transition={
                        !canAnimate || isHovered
                          ? { duration: 0 }
                          : { duration: 3.5, ease: "linear" }
                      }
                      style={{ transformOrigin: "left" }}
                      className="block h-full w-full bg-[var(--color-primary-contrast)]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="absolute bottom-4 right-5 sm:right-10 z-20 flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label={locale === "bn" ? "আগের স্লাইড" : "Previous slide"}
              className="inline-flex h-11 w-11 rounded-full bg-[var(--color-bg)]/90 border border-[var(--color-border)] items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-bg)] active:scale-[0.97] transition-[background-color,transform] duration-150 ease-out"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={locale === "bn" ? "পরের স্লাইড" : "Next slide"}
              className="inline-flex h-11 w-11 rounded-full bg-[var(--color-bg)]/90 border border-[var(--color-border)] items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-bg)] active:scale-[0.97] transition-[background-color,transform] duration-150 ease-out"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
