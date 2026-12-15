"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Eye, Heart, ShoppingCart } from "lucide-react";
import type { Product } from "@/types";
import { useStore } from "@/context/StoreProvider";
import { formatPriceTk, toBanglaDigits } from "@/lib/format";
import { RealPhotoSlot } from "./RealPhotoSlot";

interface ProductCardProps {
  product: Product;
  index?: number;
  priority?: boolean;
}

export function ProductCard({
  product,
  index = 0,
  priority = false,
}: ProductCardProps) {
  const { locale, openQuickView, toggleWishlist, isWishlisted } = useStore();
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [isCardHovered, setIsCardHovered] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const canAnimate = mounted && !prefersReducedMotion;

  const colorOptions = useMemo(() => {
    const seen = new Map<string, string | null>();
    for (const variant of product.variants) {
      if (!seen.has(variant.colour)) {
        seen.set(variant.colour, variant.colour_hex ?? null);
      }
    }
    return Array.from(seen.entries()).map(([colour, colour_hex]) => ({
      colour,
      colour_hex,
    }));
  }, [product.variants]);

  const [selectedColour, setSelectedColour] = useState<string>(
    colorOptions[0]?.colour ?? "Default"
  );

  const validImages = product.images.filter((img) => Boolean(img.url));
  const primaryImage = validImages[0];
  const secondaryImage = validImages[1];
  const showSecondary = isCardHovered && Boolean(secondaryImage?.url);

  const title = locale === "bn" ? product.name_bn : product.name_en;
  const wishlisted = isWishlisted(product.id);

  return (
    <motion.article
      initial={canAnimate ? { opacity: 0, y: 12 } : false}
      whileInView={canAnimate ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.22,
        delay: canAnimate ? Math.min(index, 9) * 0.025 : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group flex flex-col min-w-0 bg-[var(--color-surface)] border border-[var(--color-border)] p-2.5 rounded-[var(--radius-sm)] hover:-translate-y-1.5 hover:border-[var(--color-pine)]/40 transition-[transform,border-color] duration-200"
    >
      {/* Strict 3:4 Portrait Container: Same-garment detail crossfade + slide-up Quick View + top-right Wishlist */}
      <div
        className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--color-surface)]"
        onMouseEnter={() => setIsCardHovered(true)}
        onMouseLeave={() => setIsCardHovered(false)}
      >
        <Link
          href={`/products/${product.slug}`}
          className="block h-full w-full relative"
          aria-label={title}
        >
          <RealPhotoSlot
            url={primaryImage?.url ?? ""}
            alt={title}
            productName={title}
            fabric={product.fabric}
            cropPosition={primaryImage?.cropPosition}
            zoomScale={primaryImage?.zoomScale}
            priority={priority}
          />

          {secondaryImage?.url && (
            <div
              className={`absolute inset-0 h-full w-full overflow-hidden transition-opacity duration-300 ease-out pointer-events-none ${
                showSecondary ? "opacity-100" : "opacity-0"
              }`}
            >
              <div
                className="h-full w-full"
                style={{
                  transform: `scale(${secondaryImage.zoomScale ?? 1.25})`,
                }}
              >
                <img
                  src={secondaryImage.url}
                  alt={`${title} - ${locale === "bn" ? "কাপড়ের ডিটেইল" : "Fabric Detail"}`}
                  width={600}
                  height={800}
                  loading={priority ? "eager" : "lazy"}
                  className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] ${secondaryImage.cropPosition ?? "object-center"}`}
                />
              </div>
            </div>
          )}
        </Link>

        {/* Offer Percentage Badge — top-left, opposite the wishlist heart */}
        {typeof product.discount_percent === "number" &&
          product.discount_percent > 0 && (
            <span className="absolute top-2.5 left-2.5 z-10 bg-[#B85D3B] text-white text-[11px] font-bold px-2 py-1 rounded-[2px] tabular-nums pointer-events-none">
              {locale === "bn"
                ? `${toBanglaDigits(product.discount_percent)}% ছাড়`
                : `-${product.discount_percent}%`}
            </span>
          )}

        {/* Wishlist Heart Button strictly inside top-right of 3:4 image */}
        <motion.button
          type="button"
          whileTap={canAnimate ? { scale: 0.94 } : undefined}
          onClick={() => toggleWishlist(product.id)}
          aria-label={
            locale === "bn"
              ? `${title} উইশলিস্টে ${wishlisted ? "সরান" : "যোগ করুন"}`
              : `${wishlisted ? "Remove from" : "Add to"} wishlist: ${title}`
          }
          aria-pressed={wishlisted}
          className="absolute top-2.5 right-2.5 z-20 h-8 w-8 rounded-full bg-[var(--color-bg)]/90 border border-[var(--color-border)] inline-flex items-center justify-center text-[var(--color-text)] hover:border-[var(--color-border-strong)] transition-[border-color,color] duration-150 ease-out"
        >
          <Heart
            className={`h-4 w-4 ${
              wishlisted
                ? "fill-[var(--color-pine)] text-[var(--color-pine)]"
                : "text-[var(--color-text)]"
            }`}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </motion.button>

        {/* Slide-up Floating Quick View Bar from bottom edge on hover */}
        <motion.button
          type="button"
          onClick={() => openQuickView(product)}
          initial={false}
          animate={
            canAnimate
              ? {
                  y: isCardHovered ? "0%" : "100%",
                  opacity: isCardHovered ? 1 : 0,
                }
              : { opacity: isCardHovered ? 1 : 0, y: 0 }
          }
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          whileTap={canAnimate ? { scale: 0.98 } : undefined}
          aria-label={
            locale === "bn" ? `${title} কুইক ভিউ` : `Quick view ${title}`
          }
          className="hidden sm:flex absolute bottom-0 left-0 right-0 z-10 h-10 bg-[var(--color-bg)]/95 border-t border-[var(--color-border)] items-center justify-center gap-1.5 text-[12px] font-semibold text-[var(--color-pine)] hover:bg-[var(--color-ivory)]"
        >
          <Eye className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          <span>{locale === "bn" ? "কুইক ভিউ" : "Quick View"}</span>
        </motion.button>
      </div>

      {/* Product Metadata Row Below Image (Zero Overlap) */}
      <div className="pt-2.5 flex flex-col">
        {colorOptions.length > 0 && (
          <div
            className="flex items-center gap-1.5 min-h-[20px]"
            role="group"
            aria-label={locale === "bn" ? "উপলব্ধ রঙ" : "Available colours"}
          >
            {colorOptions.map((opt) => {
              const isSelected = selectedColour === opt.colour;
              return (
                <motion.button
                  key={opt.colour}
                  type="button"
                  whileTap={canAnimate ? { scale: 0.96 } : undefined}
                  onClick={() => setSelectedColour(opt.colour)}
                  title={opt.colour}
                  aria-label={
                    locale === "bn"
                      ? `রঙ বাছাই: ${opt.colour}`
                      : `Select colour: ${opt.colour}`
                  }
                  aria-pressed={isSelected}
                  className={`h-3.5 w-3.5 rounded-full border border-[var(--color-border)] shrink-0 transition-[transform] duration-150 ease-out ${
                    isSelected
                      ? "ring-1 ring-offset-1 ring-[var(--color-pine)] scale-110"
                      : "hover:scale-110"
                  }`}
                  style={{
                    backgroundColor: opt.colour_hex || "var(--color-surface)",
                  }}
                />
              );
            })}
            <span className="text-[12px] text-[var(--color-text-muted)] truncate ml-1">
              {selectedColour}
            </span>
          </div>
        )}

        {/* Single-line Truncated Title */}
        <Link
          href={`/products/${product.slug}`}
          className="mt-1.5 text-[13px] font-medium text-[var(--color-text)] truncate hover:underline"
          title={title}
        >
          {title}
        </Link>

        {/* Price + Quick-View / Buy Pill Button Row */}
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span
            className={`tabular-nums truncate ${
              product.price_tk !== null
                ? "text-[14px] font-bold text-[var(--color-pine)]"
                : "text-[12px] font-semibold text-[var(--color-accent)]"
            }`}
          >
            {formatPriceTk(product.price_tk, locale)}
            {typeof product.original_price_tk === "number" &&
              product.original_price_tk > 0 &&
              product.price_tk !== null &&
              product.original_price_tk > product.price_tk && (
                <span className="ml-1.5 text-[12px] font-medium text-[var(--color-text-muted)] line-through">
                  {formatPriceTk(product.original_price_tk, locale)}
                </span>
              )}
          </span>

          <motion.button
            type="button"
            whileTap={canAnimate ? { scale: 0.96 } : undefined}
            onClick={() => openQuickView(product)}
            aria-label={
              locale === "bn"
                ? `${title} কুইক ভিউ ও অর্ডার`
                : `Quick view and buy ${title}`
            }
            className="h-7 px-2.5 shrink-0 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-pine)] text-[var(--color-primary-contrast)] inline-flex items-center justify-center hover:bg-[var(--color-accent)] hover:border-[var(--color-accent)] transition-[border-color,background-color] duration-150 ease-out"
          >
            <ShoppingCart
              className="h-4 w-4"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
