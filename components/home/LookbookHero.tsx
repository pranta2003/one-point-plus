"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, MessageCircle, Pause, Play } from "lucide-react";
import type { Product } from "@/types";
import { useStore } from "@/context/StoreProvider";

interface LookbookHeroProps {
  slides: Product[];
}

interface HeroCampaignSlide {
  id: string;
  product?: Product;
  imageUrl: string;
  imageObjectClass?: string;
  eyebrow_bn?: string;
  eyebrow_en?: string;
  headline_bn: string;
  headline_en: string;
  sub_bn: string;
  sub_en: string;
  cta_bn: string;
  cta_en: string;
  href: string;
}

const PANJABI_HERO_SLIDE: HeroCampaignSlide = {
  id: "hero-panjabi-campaign",
  imageUrl: "/images/panjabi/hero-panjabi-campaign.webp",
  imageObjectClass: "object-cover object-right md:object-[75%_25%]",
  eyebrow_bn: "পাঞ্জাবি কালেকশন · ২০% ছাড়",
  eyebrow_en: "PANJABI COLLECTION · 20% OFF",
  headline_bn: "কাশ্মীর পাঞ্জাবি কালেকশন",
  headline_en: "Kashmir Panjabi Collection",
  sub_bn: "২০% ছাড় ও সারা বাংলাদেশে ফ্রি ডেলিভারি",
  sub_en: "20% Off & Free Delivery Across Bangladesh",
  cta_bn: "পাঞ্জাবি দেখুন",
  cta_en: "Shop Panjabi",
  href: "/shop/panjabi",
};

const HERO_SLIDE_IMAGES = [
  "https://images.unsplash.com/photo-1488161628813-04466f872be2?auto=format&fit=crop&w=1920&h=1080&q=80",
  "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1920&h=1080&q=80",
  "https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=1920&h=1080&q=80",
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1920&h=1080&q=80",
];

export function LookbookHero({ slides }: LookbookHeroProps) {
  const { locale } = useStore();
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const [mounted, setMounted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [ctaHovered, setCtaHovered] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const campaigns: HeroCampaignSlide[] = [
    PANJABI_HERO_SLIDE,
    ...slides.slice(0, 4).map((product, idx) => {
      const copy = [
        {
          eyebrow_bn: "শীতকালীন কালেকশন",
          eyebrow_en: "WINTER '26",
          headline_bn: "শীতের নতুন অনুভূতি",
          headline_en: "A New Feel For Winter",
          sub_bn: "নরম ফ্লিস, নিখুঁত ফিটিং",
          sub_en: "Soft fleece, tailored comfort",
          cta_bn: "কালেকশন দেখুন",
          cta_en: "Shop Now",
          href: "/shop/winter-collection",
        },
        {
          eyebrow_bn: "পোলো কালেকশন",
          eyebrow_en: "POLO COLLECTION",
          headline_bn: "ক্লাসিক পিকে পোলো",
          headline_en: "Classic Pique Polos",
          sub_bn: "অফিস ও প্রতিদিনের আরাম",
          sub_en: "Crisp breathable collar fit",
          cta_bn: "কালেকশন দেখুন",
          cta_en: "Shop Now",
          href: "/shop/polo-t-shirts",
        },
        {
          eyebrow_bn: "ডেইলি কটন",
          eyebrow_en: "DAILY COTTON",
          headline_bn: "প্রিমিয়াম কটন টি-শার্ট",
          headline_en: "Premium Cotton Tees",
          sub_bn: "প্রতিদিনের ফ্রেশ লুক",
          sub_en: "Clean everyday cotton comfort",
          cta_bn: "কালেকশন দেখুন",
          cta_en: "Shop Now",
          href: "/shop/t-shirts",
        },
        {
          eyebrow_bn: "মেনস ও বেবি",
          eyebrow_en: "SEASONAL COLLECTION",
          headline_bn: "উইন্টার মেনস কালেকশন",
          headline_en: "Winter Menswear Collection",
          sub_bn: "হুডি, জ্যাকেট ও লেয়ারিং",
          sub_en: "Hoodies, jackets & layers",
          cta_bn: "কালেকশন দেখুন",
          cta_en: "Shop Now",
          href: "/shop/winter-collection",
        },
      ][idx % 4];

      return {
        id: product.id,
        product,
        imageUrl: HERO_SLIDE_IMAGES[idx % HERO_SLIDE_IMAGES.length],
        imageObjectClass: "object-cover object-top",
        ...copy,
      };
    }),
  ];

  useEffect(() => {
    if (!mounted || campaigns.length <= 1 || isPaused || ctaHovered) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % campaigns.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [mounted, campaigns.length, isPaused, ctaHovered]);

  const currentSlide = campaigns[activeIndex] ?? campaigns[0];
  if (!currentSlide) return null;

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + campaigns.length) % campaigns.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % campaigns.length);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartXRef.current;
    const dy = touch.clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const headlineClassName = `text-[28px] sm:text-[42px] lg:text-[50px] font-bold tracking-[-0.02em] text-balance ${
    locale === "bn" ? "leading-[1.22]" : "leading-[1.12]"
  }`;

  return (
    <section
      ref={heroRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label={locale === "bn" ? "মৌসুমি ক্যাম্পেইন ব্যানার" : "Seasonal Campaign Banner"}
      className="relative w-full min-h-[400px] h-[58svh] max-h-[520px] lg:h-auto lg:max-h-none lg:min-h-[560px] bg-[var(--color-pine)] overflow-hidden"
    >
      {/* Continuous glide track: every slide stays mounted so the outgoing
          slide glides out while the incoming slide glides seamlessly in —
          no unmount/remount flash, no gap. */}
      <div
        data-hero-track="true"
        className="flex h-full w-full will-change-transform"
        style={{
          transform: `translate3d(-${activeIndex * 100}%, 0, 0)`,
          transition: "transform 850ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {campaigns.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className="relative w-full min-w-full shrink-0 min-h-[400px] h-[58svh] max-h-[520px] lg:h-auto lg:max-h-none lg:min-h-[560px] flex items-center"
            >
              {/* Full-bleed background editorial photography (all preloaded eager) */}
              <motion.div
                style={
                  mounted && !prefersReducedMotion
                    ? { y: parallaxY }
                    : undefined
                }
                className="absolute inset-0 h-full w-full will-change-transform"
              >
                <img
                  src={slide.imageUrl}
                  alt={
                    locale === "bn" ? slide.headline_bn : slide.headline_en
                  }
                  width={1600}
                  height={900}
                  loading={idx === 0 ? "eager" : "lazy"}
                  decoding={idx === 0 ? "sync" : "async"}
                  fetchPriority={idx === 0 ? "high" : "auto"}
                  style={{ transform: isActive ? "scale(1.04)" : "scale(1)" }}
                  className={`h-full w-full ${slide.imageObjectClass ?? "object-cover object-top"} transition-transform duration-[1200ms] ease-out`}
                />
              </motion.div>

              {/* Left dark scrim band for guaranteed WCAG contrast on white editorial type */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#141414]/90 via-[#141414]/45 to-transparent"
              />

              {/* Editorial Overlay Content — staggered reveal on the active slide */}
              <div
                className={`relative z-10 mx-auto max-w-[1440px] w-full px-5 sm:px-10 pt-10 pb-14 lg:pt-24 lg:pb-24 ${
                  isActive ? "" : "pointer-events-none"
                }`}
              >
                <div className="max-w-[520px] space-y-3 sm:space-y-4 text-[var(--color-primary-contrast)]">
                  <motion.p
                    initial={false}
                    animate={
                      !isActive
                        ? { y: 18, opacity: 0 }
                        : { y: 0, opacity: 1 }
                    }
                    transition={{
                      duration: 0.45,
                      delay: isActive ? 0.15 : 0,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="text-[11.5px] sm:text-[12.5px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary-contrast)]/85"
                  >
                    {locale === "bn" ? slide.eyebrow_bn : slide.eyebrow_en}
                  </motion.p>

                  {isActive ? (
                    <motion.h1
                      initial={{ y: 18, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{
                        duration: 0.45,
                        delay: 0.23,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={headlineClassName}
                    >
                      {locale === "bn" ? slide.headline_bn : slide.headline_en}
                    </motion.h1>
                  ) : (
                    <motion.p
                      initial={false}
                      animate={{ y: 18, opacity: 0 }}
                      transition={{
                        duration: 0.45,
                        delay: 0,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={headlineClassName}
                    >
                      {locale === "bn" ? slide.headline_bn : slide.headline_en}
                    </motion.p>
                  )}

                  <motion.p
                    initial={false}
                    animate={
                      !isActive
                        ? { y: 18, opacity: 0 }
                        : { y: 0, opacity: 1 }
                    }
                    transition={{
                      duration: 0.45,
                      delay: isActive ? 0.31 : 0,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="text-[13.5px] sm:text-[16px] font-normal leading-relaxed text-[var(--color-primary-contrast)]/90 max-w-[40ch]"
                  >
                    {locale === "bn" ? slide.sub_bn : slide.sub_en}
                  </motion.p>

                  <motion.div
                    initial={false}
                    animate={
                      !isActive
                        ? { y: 18, opacity: 0 }
                        : { y: 0, opacity: 1 }
                    }
                    transition={{
                      duration: 0.45,
                      delay: isActive ? 0.39 : 0,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    onMouseEnter={() => setCtaHovered(true)}
                    onMouseLeave={() => setCtaHovered(false)}
                    onFocus={() => setCtaHovered(true)}
                    onBlur={() => setCtaHovered(false)}
                    className="flex flex-wrap items-center gap-3 pt-1.5 sm:pt-2"
                  >
                    <Link
                      href={slide.href}
                      tabIndex={isActive ? 0 : -1}
                      className="inline-flex items-center justify-center gap-2 h-11 px-6 bg-[#FFFFFF] text-[#141414] border border-[#FFFFFF] text-[14px] font-semibold rounded-[2px] hover:bg-[#FED90B] hover:border-[#FED90B] active:scale-[0.98] transition-[background-color,border-color,transform] duration-150 ease-out"
                    >
                      <span>
                        {locale === "bn" ? slide.cta_bn : slide.cta_en}
                      </span>
                      <ArrowRight
                        className="h-4 w-4"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </Link>

                    <Link
                      href="/messages"
                      tabIndex={isActive ? 0 : -1}
                      className="hidden sm:inline-flex items-center justify-center gap-2 h-11 px-5 border border-[var(--color-primary-contrast)]/60 bg-[var(--color-pine)]/70 text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[2px] hover:bg-[var(--color-pine)] transition-[background-color] duration-150 ease-out"
                    >
                      <MessageCircle
                        className="h-4 w-4"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>
                        {locale === "bn" ? "মেসেজ করুন" : "Message Us"}
                      </span>
                    </Link>
                  </motion.div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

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
                      key={`hero-bar-${activeIndex}-${isPaused || ctaHovered ? "paused" : "run"}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={
                        isPaused || ctaHovered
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

          <div className="hidden md:flex absolute bottom-4 right-20 sm:right-24 z-20 items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-pressed={isPaused}
              aria-label={
                isPaused
                  ? locale === "bn"
                    ? "স্লাইড শো চালু করুন"
                    : "Play slideshow"
                  : locale === "bn"
                    ? "স্লাইড শো থামান"
                    : "Pause slideshow"
              }
              className="inline-flex h-11 w-11 rounded-full bg-[var(--color-bg)]/90 border border-[var(--color-border)] items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-bg)] active:scale-[0.97] transition-[background-color,transform] duration-150 ease-out"
            >
              {isPaused ? (
                <Play className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Pause className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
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
