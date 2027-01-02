"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  X,
} from "lucide-react";
import type { Product } from "@/types";
import { useStore } from "@/context/StoreProvider";
import { useAnimatedPresence } from "@/hooks/useAnimatedPresence";
import { formatPriceTk, toBanglaDigits } from "@/lib/format";
import { RealPhotoSlot } from "./RealPhotoSlot";
import { ShimmerImage } from "@/components/ui/ShimmerImage";

const DEFAULT_MENS_SIZES = ["S", "M", "L", "XL", "XXL"];

function getLocalizedColorLabel(colour: string, locale: "bn" | "en"): string {
  if (locale !== "bn") return colour;
  const key = colour.trim().toLowerCase();
  if (key === "olive green") return "অলিভ গ্রিন";
  if (key === "royal blue") return "রয়্যাল ব্লু";
  return colour;
}

function findImageIndexForColor(
  images: Array<{ url: string; alt_text: string }>,
  colour: string
): number {
  const c = colour.trim().toLowerCase();
  if (!c) return -1;
  if (c.includes("blue")) {
    const idx = images.findIndex(
      (img) =>
        img.url.toLowerCase().includes("blue") ||
        img.alt_text.toLowerCase().includes("blue")
    );
    if (idx >= 0) return idx;
  }
  if (c.includes("olive") || c.includes("green")) {
    const idx = images.findIndex(
      (img) =>
        img.url.toLowerCase().includes("olive-main") ||
        img.url.toLowerCase().includes("olive") ||
        img.alt_text.toLowerCase().includes("olive")
    );
    if (idx >= 0) return idx;
  }
  return -1;
}

export function QuickViewModal() {
  const {
    locale,
    quickViewProduct,
    closeQuickView,
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useStore();

  const prefersReducedMotion = useReducedMotion();
  const [cachedProduct, setCachedProduct] = useState<Product | null>(
    quickViewProduct
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColour, setSelectedColour] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (quickViewProduct) {
      setCachedProduct(quickViewProduct);
    }
  }, [quickViewProduct]);

  const isOpen = Boolean(quickViewProduct);
  const { shouldRender, isVisible } = useAnimatedPresence(isOpen, 260);
  const activeProduct = quickViewProduct ?? cachedProduct;

  const colorOptions = useMemo(() => {
    if (!activeProduct) return [];
    const seen = new Map<string, string | null>();
    for (const v of activeProduct.variants) {
      const colour = (v.colour || "").trim();
      if (!colour) continue;
      if (!seen.has(colour)) {
        seen.set(colour, v.colour_hex ?? null);
      }
    }
    return Array.from(seen.entries()).map(([colour, colour_hex]) => ({
      colour,
      colour_hex,
    }));
  }, [activeProduct]);

  const showColorSelector = colorOptions.length > 1;

  const sizeOptions = useMemo(() => {
    if (!activeProduct) return [];
    const isBaby =
      activeProduct.category?.slug === "babys-clothing" ||
      activeProduct.category_id === "cat-baby";
    const variantSizes = Array.from(
      new Set(activeProduct.variants.map((v) => v.size))
    );
    if (isBaby) {
      return variantSizes.length > 0 ? variantSizes : ["0-6M", "6-12M", "1-2Y"];
    }
    const merged = [...DEFAULT_MENS_SIZES];
    for (const s of variantSizes) {
      if (!merged.includes(s)) merged.push(s);
    }
    return merged;
  }, [activeProduct]);

  useEffect(() => {
    if (!quickViewProduct) return;
    setActiveImageIdx(0);
    setQty(1);
    const firstNonEmptyColour =
      quickViewProduct.variants.find((v) => (v.colour || "").trim().length > 0)
        ?.colour ?? "";
    setSelectedColour(firstNonEmptyColour);
    setSelectedSize(quickViewProduct.variants[0]?.size ?? "L");
  }, [quickViewProduct]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQuickView();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, closeQuickView]);

  if (!shouldRender || !activeProduct) {
    return null;
  }

  const images = activeProduct.images.slice(0, 6);
  const activeImage = images[activeImageIdx] ?? images[0];
  const title =
    locale === "bn" ? activeProduct.name_bn : activeProduct.name_en;
  const wishlisted = isWishlisted(activeProduct.id);

  const handleSelectColor = (colour: string) => {
    setSelectedColour(colour);
    const matchedIdx = findImageIndexForColor(images, colour);
    if (matchedIdx >= 0) {
      setActiveImageIdx(matchedIdx);
    }
  };

  const handleAddToBag = () => {
    addToCart({
      product: activeProduct,
      colour: showColorSelector
        ? selectedColour || colorOptions[0]?.colour || ""
        : "",
      size: selectedSize || sizeOptions[0] || "L",
      qty,
      imageUrl: activeImage?.url,
    });
    closeQuickView();
  };

  const hasDiscount =
    typeof activeProduct.original_price_tk === "number" &&
    activeProduct.original_price_tk > 0 &&
    activeProduct.price_tk !== null &&
    activeProduct.original_price_tk > activeProduct.price_tk;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-blocking-overlay="true"
      data-quickview-modal="true"
      data-open={isVisible ? "true" : "false"}
      data-lenis-prevent
      className={`fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-4 ${
        isVisible ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      {/* Smooth Backdrop */}
      <div
        aria-hidden="true"
        data-quickview-backdrop="true"
        onClick={closeQuickView}
        className={`fixed inset-0 bg-black/55 backdrop-blur-[2px] transition-opacity duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Mobile Bottom Sheet / Desktop Editorial Modal */}
      <div
        data-quickview-panel="true"
        data-lenis-prevent
        className={`relative z-10 w-full md:max-w-[860px] max-h-[92dvh] md:max-h-[88vh] flex flex-col overflow-hidden rounded-t-[12px] md:rounded-[4px] border border-[#D8CEBD] bg-[#FFFFFF] shadow-2xl will-change-[transform,opacity] transition-[transform,opacity] ${
          isVisible
            ? "translate-y-0 opacity-100 md:scale-100 duration-[320ms] md:duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            : "translate-y-full md:translate-y-2 md:scale-[0.97] md:opacity-0 duration-[240ms] ease-[cubic-bezier(0.4,0,1,1)]"
        }`}
      >
        {/* Sticky Top Header Bar (mobile always visible; desktop uses right-col close button) */}
        <div className="md:hidden shrink-0 flex items-center justify-between gap-3 px-4 py-2.5 border-b border-[#D8CEBD] bg-[#FFFBF4]">
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-bold text-[#16221F] truncate">
              {title}
            </p>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-[14px] font-bold text-[#16221F] tabular-nums">
                {formatPriceTk(activeProduct.price_tk, locale)}
              </span>
              {hasDiscount && (
                <span className="line-through decoration-[#574D43]/75 decoration-[1.25px] text-[#574D43] text-xs sm:text-sm tabular-nums font-medium">
                  {formatPriceTk(activeProduct.original_price_tk, locale)}
                </span>
              )}
              {typeof activeProduct.discount_percent === "number" &&
                activeProduct.discount_percent > 0 && (
                  <span className="bg-[#0F4C4B] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] tabular-nums">
                    {locale === "bn"
                      ? `${toBanglaDigits(activeProduct.discount_percent)}% ছাড়`
                      : `${activeProduct.discount_percent}% OFF`}
                  </span>
                )}
            </div>
          </div>
          <button
            type="button"
            onClick={closeQuickView}
            data-quickview-close="true"
            aria-label={locale === "bn" ? "বন্ধ করুন" : "Close"}
            className="min-w-[44px] min-h-[44px] -mr-1.5 shrink-0 inline-flex items-center justify-center rounded-[4px] text-[#16221F] hover:bg-[#EFE8DC] active:scale-90 transition-[background-color,transform] duration-150"
          >
            <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Middle Body */}
        <div
          data-lenis-prevent
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y"
        >
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Image Column: Compact horizontal strip on mobile, 3:4 + vertical thumbs on desktop */}
            <div className="md:col-span-7 bg-[var(--color-ivory)] p-3.5 sm:p-5 flex flex-col md:flex-row gap-3 border-b md:border-b-0 md:border-r border-[var(--color-border)]">
              {/* Desktop Vertical Thumbnails */}
              <div className="hidden md:flex flex-col gap-2 w-16 max-h-[420px] overflow-y-auto no-scrollbar shrink-0">
                {images.map((img, idx) => {
                  const isActive = idx === activeImageIdx;
                  return (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      aria-label={img.alt_text}
                      aria-pressed={isActive}
                      className={`aspect-[3/4] w-full overflow-hidden border transition-[border-color] duration-150 ease-out ${
                        isActive
                          ? "border-[var(--color-pine)] ring-1 ring-[var(--color-pine)]"
                          : "border-[var(--color-border)] opacity-75 hover:opacity-100"
                      }`}
                    >
                      <div
                        className="h-full w-full"
                        style={
                          img.zoomScale && img.zoomScale > 1
                            ? { transform: `scale(${img.zoomScale})` }
                            : undefined
                        }
                      >
                        <ShimmerImage
                          src={img.url}
                          alt={img.alt_text}
                          width={80}
                          height={107}
                          containerClassName="h-full w-full"
                          imgClassName={`h-full w-full object-cover ${img.cropPosition ?? "object-top"}`}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Photo Viewer */}
              <div className="flex-1 min-w-0">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeImage?.id ?? "active-img"}
                    initial={prefersReducedMotion ? false : { opacity: 0.35 }}
                    animate={{ opacity: 1 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0.35 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="max-h-[34dvh] md:max-h-none overflow-hidden flex items-center justify-center bg-[#FFF3E6] rounded-[4px] md:rounded-none transition-opacity duration-200"
                  >
                    {/* Mobile compact image */}
                    <ShimmerImage
                      src={activeImage?.url ?? ""}
                      alt={activeImage?.alt_text ?? title}
                      priority
                      containerClassName="md:hidden h-[32dvh] max-h-[260px] w-full"
                      imgClassName={`h-full w-full object-cover ${activeImage?.cropPosition ?? "object-top"}`}
                    />
                    {/* Desktop full 3:4 RealPhotoSlot */}
                    <div className="hidden md:block w-full">
                      <RealPhotoSlot
                        url={activeImage?.url ?? ""}
                        alt={activeImage?.alt_text ?? title}
                        productName={title}
                        fabric={activeProduct.fabric}
                        cropPosition={activeImage?.cropPosition}
                        zoomScale={activeImage?.zoomScale}
                        priority
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>
                {activeImage?.alt_text && (
                  <p className="hidden md:block mt-2 text-[12px] text-[var(--color-text-muted)] truncate">
                    {activeImage.alt_text}
                  </p>
                )}
              </div>

              {/* Mobile Horizontal Thumbnail Strip */}
              {images.length > 1 && (
                <div
                  className="flex md:hidden items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
                  data-quickview-thumbs-mobile="true"
                >
                  {images.map((img, idx) => {
                    const isActive = idx === activeImageIdx;
                    return (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        aria-label={img.alt_text}
                        aria-pressed={isActive}
                        className={`h-14 w-11 shrink-0 overflow-hidden border rounded-[2px] ${
                          isActive
                            ? "border-[#16221F] ring-2 ring-[#0F4C4B]"
                            : "border-[#D8CEBD] opacity-80"
                        }`}
                      >
                        <ShimmerImage
                          src={img.url}
                          alt={img.alt_text}
                          width={44}
                          height={56}
                          containerClassName="h-full w-full"
                          imgClassName={`h-full w-full object-cover ${img.cropPosition ?? "object-top"}`}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Column (45% / 5 cols): Details, Swatches, Sizes, Quantity */}
            <div className="md:col-span-5 p-4 sm:p-6 flex flex-col justify-between gap-4 md:gap-5">
              <div className="space-y-3.5 md:space-y-4">
                {/* Desktop header & close button */}
                <div className="hidden md:flex items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <span className="inline-block px-2 py-0.5 bg-[var(--color-ivory)] border border-[var(--color-border)] text-[12px] font-semibold text-[var(--color-pine)] rounded-[2px]">
                      {activeProduct.fabric}
                    </span>
                    <h2 className="text-[20px] font-bold text-[var(--color-text)] leading-snug">
                      {title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={closeQuickView}
                    aria-label={locale === "bn" ? "বন্ধ করুন" : "Close"}
                    className="h-9 w-9 shrink-0 inline-flex items-center justify-center border border-[var(--color-border)] rounded-[2px] text-[var(--color-text)] hover:border-[var(--color-pine)] active:scale-90 transition-[border-color,transform] duration-150"
                  >
                    <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>

                {/* Mobile fabric badge */}
                <div className="flex md:hidden items-center justify-between gap-2">
                  <span className="inline-block px-2 py-0.5 bg-[var(--color-ivory)] border border-[var(--color-border)] text-[11.5px] font-semibold text-[var(--color-pine)] rounded-[2px]">
                    {activeProduct.fabric}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(activeProduct.id)}
                    aria-label={
                      locale === "bn" ? "উইশলিস্টে রাখুন" : "Toggle wishlist"
                    }
                    aria-pressed={wishlisted}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#16221F] active:scale-95 transition-transform duration-150"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        wishlisted
                          ? "fill-[var(--color-pine)] text-[var(--color-pine)]"
                          : "text-[#16221F]"
                      }`}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{locale === "bn" ? "উইশলিস্ট" : "Wishlist"}</span>
                  </button>
                </div>

                <div className="hidden md:flex items-baseline gap-2.5 flex-wrap">
                  <span className="text-[22px] font-bold text-[#16221F] tabular-nums">
                    {formatPriceTk(activeProduct.price_tk, locale)}
                  </span>
                  {hasDiscount && (
                    <span className="line-through decoration-[#574D43]/75 decoration-[1.25px] text-[#574D43] text-xs sm:text-sm tabular-nums font-medium">
                      {formatPriceTk(activeProduct.original_price_tk, locale)}
                    </span>
                  )}
                  {typeof activeProduct.discount_percent === "number" &&
                    activeProduct.discount_percent > 0 && (
                      <span className="bg-[#0F4C4B] text-white text-[11px] font-bold px-2 py-0.5 rounded-[2px] tabular-nums">
                        {locale === "bn"
                          ? `${toBanglaDigits(activeProduct.discount_percent)}% ছাড়`
                          : `${activeProduct.discount_percent}% OFF`}
                      </span>
                    )}
                </div>

                {showColorSelector && (
                  <div className="space-y-2" data-color-selector="true">
                    <p className="text-[12px] font-semibold text-[var(--color-text-muted)]">
                      {locale === "bn" ? "রঙ:" : "Colour:"}{" "}
                      <span className="text-[var(--color-text)]">
                        {getLocalizedColorLabel(selectedColour, locale)}
                      </span>
                    </p>
                    <div
                      className="flex flex-wrap items-center gap-2"
                      role="group"
                      aria-label={locale === "bn" ? "রঙ বাছাই" : "Select colour"}
                    >
                      {colorOptions.map((opt) => {
                        const active = selectedColour === opt.colour;
                        const label = getLocalizedColorLabel(opt.colour, locale);
                        return (
                          <button
                            key={opt.colour}
                            type="button"
                            onClick={() => handleSelectColor(opt.colour)}
                            title={label}
                            aria-label={label}
                            aria-pressed={active}
                            className={`inline-flex items-center gap-2 h-9 px-3 rounded-[2px] border text-[12px] font-semibold transition-[border-color,background-color,color] duration-150 ease-out ${
                              active
                                ? "border-[#0F4C4B] bg-[#FFFBF4] text-[#16221F] ring-1 ring-[#0F4C4B]"
                                : "border-[#D8CEBD] bg-[#FFFFFF] text-[#16221F] hover:border-[#0F4C4B]"
                            }`}
                          >
                            <span
                              className="h-4 w-4 rounded-full border border-black/15 shrink-0"
                              style={{
                                backgroundColor:
                                  opt.colour_hex || "var(--color-surface)",
                              }}
                              aria-hidden="true"
                            />
                            <span>{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <p className="text-[12px] font-semibold text-[var(--color-text-muted)]">
                    {locale === "bn" ? "সাইজ:" : "Size:"}{" "}
                    <span className="text-[var(--color-text)]">
                      {selectedSize}
                    </span>
                  </p>
                  <div
                    className="flex flex-wrap gap-2"
                    role="group"
                    aria-label={locale === "bn" ? "সাইজ বাছাই" : "Select size"}
                  >
                    {sizeOptions.map((size) => {
                      const active = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          aria-pressed={active}
                          className={`h-9 min-w-[44px] px-3 text-[13px] font-semibold border rounded-[2px] transition-[background-color,border-color,color] duration-150 ease-out ${
                            active
                              ? "bg-[var(--color-pine)] text-[var(--color-primary-contrast)] border-[var(--color-pine)]"
                              : "bg-[var(--color-bg)] text-[var(--color-text)] border-[var(--color-border)] hover:border-[var(--color-pine)]"
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between md:block md:space-y-2">
                  <p className="text-[12px] font-semibold text-[var(--color-text-muted)]">
                    {locale === "bn" ? "পরিমাণ" : "Quantity"}
                  </p>
                  <div className="inline-flex items-center border border-[var(--color-border)] rounded-[2px]">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label={
                        locale === "bn" ? "পরিমাণ কমান" : "Decrease quantity"
                      }
                      className="h-9 w-9 inline-flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-ivory)]"
                    >
                      <Minus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                    <span className="w-10 text-center text-[14px] font-semibold tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => q + 1)}
                      aria-label={
                        locale === "bn" ? "পরিমাণ বাড়ান" : "Increase quantity"
                      }
                      className="h-9 w-9 inline-flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-ivory)]"
                    >
                      <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Mobile quick link to full details */}
                <Link
                  href={`/products/${activeProduct.slug}`}
                  onClick={closeQuickView}
                  className="md:hidden inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--color-pine)] hover:underline pt-1"
                >
                  <span>
                    {locale === "bn" ? "বিস্তারিত দেখুন" : "View Full Details"}
                  </span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>

              {/* Desktop inline actions (hidden on mobile because mobile uses sticky bottom bar) */}
              <div className="hidden md:block space-y-2.5 pt-2 border-t border-[var(--color-border)]">
                <div className="flex items-stretch gap-2">
                  <button
                    type="button"
                    onClick={handleAddToBag}
                    className="flex-1 h-11 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[2px] hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150 ease-out"
                  >
                    {locale === "bn" ? "কার্টে যোগ করুন" : "Add to Cart"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(activeProduct.id)}
                    aria-label={
                      locale === "bn" ? "উইশলিস্টে রাখুন" : "Toggle wishlist"
                    }
                    aria-pressed={wishlisted}
                    className="h-11 w-11 shrink-0 border border-[var(--color-border)] rounded-[2px] inline-flex items-center justify-center hover:border-[var(--color-pine)] active:scale-95 transition-[border-color,transform] duration-150"
                  >
                    <Heart
                      className={`h-5 w-5 ${
                        wishlisted
                          ? "fill-[var(--color-pine)] text-[var(--color-pine)]"
                          : "text-[var(--color-text)]"
                      }`}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <Link
                  href="/messages"
                  onClick={closeQuickView}
                  className="w-full h-10 inline-flex items-center justify-center gap-2 border border-[#141414] text-[#141414] text-[13px] font-semibold rounded-[2px] hover:bg-[#141414] hover:text-[#F5F1EA] transition-[background-color,color] duration-150"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  <span>
                    {locale === "bn"
                      ? "ইন-অ্যাপ মেসেজিংয়ে অর্ডার"
                      : "Order via In-App Messaging"}
                  </span>
                </Link>

                <Link
                  href={`/products/${activeProduct.slug}`}
                  onClick={closeQuickView}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 text-[13px] font-semibold text-[var(--color-pine)] hover:underline"
                >
                  <span>
                    {locale === "bn" ? "বিস্তারিত দেখুন" : "View Full Details"}
                  </span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Bottom Action Bar on Mobile (always inside viewport & 100% tappable) */}
        <div className="md:hidden shrink-0 border-t border-[#D8CEBD] bg-[#FFFFFF] px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={handleAddToBag}
            data-quickview-add="true"
            className="w-full h-12 bg-[#16221F] hover:bg-[#0F4C4B] text-[#FFFFFF] text-[15px] font-semibold rounded-[3px] active:scale-[0.99] transition-colors"
          >
            {locale === "bn" ? "কার্টে যোগ করুন" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
