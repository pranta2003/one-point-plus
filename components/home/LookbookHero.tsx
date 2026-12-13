"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import type { Product } from "@/types";
import { useStore } from "@/context/StoreProvider";
import { formatPriceTk } from "@/lib/format";
import { getFacebookPageUrl } from "@/lib/facebook";
import { RealPhotoSlot } from "@/components/catalog/RealPhotoSlot";

interface LookbookHeroProps {
  hoodieProduct?: Product;
  poloProduct?: Product;
}

export function LookbookHero({ hoodieProduct, poloProduct }: LookbookHeroProps) {
  const { locale, settings } = useStore();
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);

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
                className="inline-flex items-center justify-center gap-2 h-11 px-6 bg-[var(--color-primary)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[var(--radius-sm)] hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150 ease-out"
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

          {/* Right 5 columns: Curated 2-Card Editorial 3:4 Showcase */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
            {hoodieProduct && (
              <Link
                href={`/products/${hoodieProduct.slug}`}
                className="group block"
              >
                <RealPhotoSlot
                  url={hoodieProduct.images.find((i) => i.url)?.url ?? ""}
                  alt={
                    locale === "bn"
                      ? hoodieProduct.name_bn
                      : hoodieProduct.name_en
                  }
                  productName={
                    locale === "bn"
                      ? hoodieProduct.name_bn
                      : hoodieProduct.name_en
                  }
                  fabric={hoodieProduct.fabric}
                  priority
                />
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="text-[13px] font-medium text-[var(--color-text)] truncate group-hover:underline">
                    {locale === "bn"
                      ? hoodieProduct.name_bn
                      : hoodieProduct.name_en}
                  </span>
                  <span className="text-[13px] font-bold text-[var(--color-accent-ink)] shrink-0 tabular-nums">
                    {formatPriceTk(hoodieProduct.price_tk, locale)}
                  </span>
                </div>
              </Link>
            )}

            {poloProduct && (
              <Link
                href={`/products/${poloProduct.slug}`}
                className="group block"
              >
                <RealPhotoSlot
                  url={poloProduct.images.find((i) => i.url)?.url ?? ""}
                  alt={
                    locale === "bn" ? poloProduct.name_bn : poloProduct.name_en
                  }
                  productName={
                    locale === "bn" ? poloProduct.name_bn : poloProduct.name_en
                  }
                  fabric={poloProduct.fabric}
                  priority
                />
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="text-[13px] font-medium text-[var(--color-text)] truncate group-hover:underline">
                    {locale === "bn" ? poloProduct.name_bn : poloProduct.name_en}
                  </span>
                  <span className="text-[13px] font-bold text-[var(--color-accent-ink)] shrink-0 tabular-nums">
                    {formatPriceTk(poloProduct.price_tk, locale)}
                  </span>
                </div>
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
