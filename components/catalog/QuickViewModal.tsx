"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Modal } from "@heroui/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { formatPriceTk } from "@/lib/format";
import { getFacebookPageUrl } from "@/lib/facebook";
import { RealPhotoSlot } from "./RealPhotoSlot";

const DEFAULT_MENS_SIZES = ["S", "M", "L", "XL", "XXL"];

export function QuickViewModal() {
  const {
    locale,
    settings,
    quickViewProduct,
    closeQuickView,
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useStore();

  const prefersReducedMotion = useReducedMotion();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColour, setSelectedColour] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [qty, setQty] = useState(1);

  const colorOptions = useMemo(() => {
    if (!quickViewProduct) return [];
    const seen = new Map<string, string | null>();
    for (const v of quickViewProduct.variants) {
      if (!seen.has(v.colour)) {
        seen.set(v.colour, v.colour_hex ?? null);
      }
    }
    return Array.from(seen.entries()).map(([colour, colour_hex]) => ({
      colour,
      colour_hex,
    }));
  }, [quickViewProduct]);

  const sizeOptions = useMemo(() => {
    if (!quickViewProduct) return [];
    const isBaby =
      quickViewProduct.category?.slug === "babys-clothing" ||
      quickViewProduct.category_id === "cat-baby";
    const variantSizes = Array.from(
      new Set(quickViewProduct.variants.map((v) => v.size))
    );
    if (isBaby) {
      return variantSizes.length > 0 ? variantSizes : ["0-6M", "6-12M", "1-2Y"];
    }
    const merged = [...DEFAULT_MENS_SIZES];
    for (const s of variantSizes) {
      if (!merged.includes(s)) merged.push(s);
    }
    return merged;
  }, [quickViewProduct]);

  useEffect(() => {
    if (!quickViewProduct) return;
    setActiveImageIdx(0);
    setQty(1);
    setSelectedColour(quickViewProduct.variants[0]?.colour ?? "Default");
    setSelectedSize(quickViewProduct.variants[0]?.size ?? "L");
  }, [quickViewProduct]);

  if (!quickViewProduct) {
    return null;
  }

  const images = quickViewProduct.images.slice(0, 6);
  const activeImage = images[activeImageIdx] ?? images[0];
  const title =
    locale === "bn" ? quickViewProduct.name_bn : quickViewProduct.name_en;
  const wishlisted = isWishlisted(quickViewProduct.id);
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);

  const handleAddToBag = () => {
    addToCart({
      product: quickViewProduct,
      colour: selectedColour || colorOptions[0]?.colour || "Default",
      size: selectedSize || sizeOptions[0] || "L",
      qty,
    });
    closeQuickView();
  };

  return (
    <Modal
      isOpen={Boolean(quickViewProduct)}
      onOpenChange={(open) => {
        if (!open) closeQuickView();
      }}
    >
      <Modal.Backdrop isDismissable>
        <Modal.Container size="lg" placement="center" className="p-3 sm:p-4">
          <Modal.Dialog className="w-full max-w-[860px] p-0 rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] overflow-hidden">
            <Modal.Body className="p-0">
              <div className="grid grid-cols-1 md:grid-cols-12">
                {/* Left Column (55% / 7 cols): Vertical same-garment angle thumbnails + large 3:4 viewer */}
                <div className="md:col-span-7 bg-[var(--color-ivory)] p-4 sm:p-5 flex gap-3 border-b md:border-b-0 md:border-r border-[var(--color-border)]">
                  <div className="flex flex-col gap-2 w-14 sm:w-16 max-h-[420px] overflow-y-auto no-scrollbar shrink-0">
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
                            <img
                              src={img.url}
                              alt={img.alt_text}
                              width={80}
                              height={107}
                              className={`h-full w-full object-cover ${img.cropPosition ?? "object-top"}`}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Large 3:4 Photo Viewer */}
                  <div className="flex-1 min-w-0">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeImage?.id ?? "active-img"}
                        initial={false}
                        animate={{ opacity: 1 }}
                        exit={
                          prefersReducedMotion ? undefined : { opacity: 0.7 }
                        }
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <RealPhotoSlot
                          url={activeImage?.url ?? ""}
                          alt={activeImage?.alt_text ?? title}
                          productName={title}
                          fabric={quickViewProduct.fabric}
                          cropPosition={activeImage?.cropPosition}
                          zoomScale={activeImage?.zoomScale}
                          priority
                        />
                      </motion.div>
                    </AnimatePresence>
                    {activeImage?.alt_text && (
                      <p className="mt-2 text-[12px] text-[var(--color-text-muted)] truncate">
                        {activeImage.alt_text}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Column (45% / 5 cols): Details, Swatches, Sizes, Actions */}
                <div className="md:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <span className="inline-block px-2 py-0.5 bg-[var(--color-ivory)] border border-[var(--color-border)] text-[12px] font-semibold text-[var(--color-pine)] rounded-[2px]">
                          {quickViewProduct.fabric}
                        </span>
                        <Modal.Heading className="text-[18px] sm:text-[20px] font-bold text-[var(--color-text)] leading-snug">
                          {title}
                        </Modal.Heading>
                      </div>
                      <button
                        type="button"
                        onClick={closeQuickView}
                        aria-label={locale === "bn" ? "বন্ধ করুন" : "Close"}
                        className="h-9 w-9 shrink-0 inline-flex items-center justify-center border border-[var(--color-border)] rounded-[2px] text-[var(--color-text)] hover:border-[var(--color-pine)]"
                      >
                        <X
                          className="h-4 w-4"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <p className="text-[20px] font-bold text-[var(--color-pine)] tabular-nums">
                      {formatPriceTk(quickViewProduct.price_tk, locale)}
                    </p>

                    {colorOptions.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-[12px] font-semibold text-[var(--color-text-muted)]">
                          {locale === "bn" ? "রঙ:" : "Colour:"}{" "}
                          <span className="text-[var(--color-text)]">
                            {selectedColour}
                          </span>
                        </p>
                        <div
                          className="flex flex-wrap items-center gap-2"
                          role="group"
                          aria-label={
                            locale === "bn" ? "রঙ বাছাই" : "Select colour"
                          }
                        >
                          {colorOptions.map((opt) => {
                            const active = selectedColour === opt.colour;
                            return (
                              <button
                                key={opt.colour}
                                type="button"
                                onClick={() => setSelectedColour(opt.colour)}
                                title={opt.colour}
                                aria-label={opt.colour}
                                aria-pressed={active}
                                className={`h-6 w-6 rounded-full border border-[var(--color-border)] transition-[transform] duration-150 ease-out ${
                                  active
                                    ? "ring-2 ring-offset-2 ring-[var(--color-pine)] scale-105"
                                    : "hover:scale-105"
                                }`}
                                style={{
                                  backgroundColor:
                                    opt.colour_hex || "var(--color-surface)",
                                }}
                              />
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
                        aria-label={
                          locale === "bn" ? "সাইজ বাছাই" : "Select size"
                        }
                      >
                        {sizeOptions.map((size) => {
                          const active = selectedSize === size;
                          return (
                            <button
                              key={size}
                              type="button"
                              onClick={() => setSelectedSize(size)}
                              aria-pressed={active}
                              className={`h-9 min-w-[42px] px-3 text-[13px] font-semibold border rounded-[2px] transition-[background-color,border-color,color] duration-150 ease-out ${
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

                    <div className="space-y-2">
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
                          <Minus
                            className="h-4 w-4"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </button>
                        <span className="w-10 text-center text-[14px] font-semibold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty((q) => q + 1)}
                          aria-label={
                            locale === "bn"
                              ? "পরিমাণ বাড়ান"
                              : "Increase quantity"
                          }
                          className="h-9 w-9 inline-flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-ivory)]"
                        >
                          <Plus
                            className="h-4 w-4"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-2 border-t border-[var(--color-border)]">
                    <div className="flex items-stretch gap-2">
                      <button
                        type="button"
                        onClick={handleAddToBag}
                        className="flex-1 h-11 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[2px] hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150 ease-out"
                      >
                        {locale === "bn" ? "ব্যাগে যোগ করুন" : "Add to Bag"}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(quickViewProduct.id)}
                        aria-label={
                          locale === "bn"
                            ? "উইশলিস্টে রাখুন"
                            : "Toggle wishlist"
                        }
                        aria-pressed={wishlisted}
                        className="h-11 w-11 shrink-0 border border-[var(--color-border)] rounded-[2px] inline-flex items-center justify-center hover:border-[var(--color-pine)]"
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
                      className="w-full h-10 inline-flex items-center justify-center gap-2 border border-[#122536] text-[#122536] text-[13px] font-semibold rounded-[2px] hover:bg-[#122536] hover:text-[#EAF1F6] transition-[background-color,color] duration-150"
                    >
                      <MessageCircle
                        className="h-4 w-4"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>
                        {locale === "bn"
                          ? "ইন-অ্যাপ মেসেজিংয়ে অর্ডার"
                          : "Order via In-App Messaging"}
                      </span>
                    </Link>

                    <Link
                      href={`/products/${quickViewProduct.slug}`}
                      onClick={closeQuickView}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 text-[13px] font-semibold text-[var(--color-pine)] hover:underline"
                    >
                      <span>
                        {locale === "bn"
                          ? "বিস্তারিত দেখুন"
                          : "View Full Details"}
                      </span>
                      <ArrowRight
                        className="h-4 w-4"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </div>
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
