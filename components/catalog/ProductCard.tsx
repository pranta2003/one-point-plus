"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Eye, Heart, ShoppingCart } from "lucide-react";
import type { Product } from "@/types";
import { useStore } from "@/context/StoreProvider";
import { formatPriceTk, toBanglaDigits } from "@/lib/format";
import { RealPhotoSlot } from "./RealPhotoSlot";
import { ShimmerImage } from "@/components/ui/ShimmerImage";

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
      className="group flex flex-col h-full min-w-0 bg-[#FFFFFF] border border-[#D8CEBD] rounded-[4px] overflow-hidden shadow-[0_2px_10px_-4px_rgba(22,34,31,0.08)] hover:border-[#0F4C4B] hover:shadow-[0_12px_28px_-12px_rgba(22,34,31,0.18)] sm:hover:-translate-y-1 active:scale-[0.985] sm:active:scale-100 transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
    >
      {/* Strict 3:4 Portrait Container */}
      <div
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#FFF3E6] border-b border-[#EFE8DC]"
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
                <ShimmerImage
                  src={secondaryImage.url}
                  alt={`${title} - ${locale === "bn" ? "কাপড়ের ডিটেইল" : "Fabric Detail"}`}
                  width={600}
                  height={800}
                  priority={false}
                  containerClassName="h-full w-full"
                  imgClassName={`h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035] ${secondaryImage.cropPosition ?? "object-center"}`}
                />
              </div>
            </div>
          )}
        </Link>

        {/* Offer Percentage Badge — top-left, opposite the wishlist heart */}
        {typeof product.discount_percent === "number" &&
          product.discount_percent > 0 && (
            <span className="absolute top-2.5 left-2.5 z-10 bg-[#0F4C4B] text-white text-[11px] font-bold px-2 py-1 rounded-[2px] tabular-nums pointer-events-none">
              {locale === "bn"
                ? `${toBanglaDigits(product.discount_percent)}% ছাড়`
                : `${product.discount_percent}% OFF`}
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
          className="absolute top-2.5 right-2.5 z-20 h-8 w-8 rounded-full bg-[#FFFFFF] border border-[#D8CEBD] inline-flex items-center justify-center text-[#16221F] hover:border-[#0F4C4B] active:scale-95 transition-[border-color,color,transform] duration-150 ease-out"
        >
          <Heart
            className={`h-4 w-4 ${
              wishlisted
                ? "fill-[#0F4C4B] text-[#0F4C4B]"
                : "text-[#16221F]"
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
      <div className="p-3 sm:p-3.5 flex flex-col flex-1">
        {/* Single-line Truncated Title */}
        <Link
          href={`/products/${product.slug}`}
          className="text-[13.5px] font-medium text-[#16221F] truncate hover:text-[#0F4C4B] hover:underline"
          title={title}
        >
          {title}
        </Link>

        {/* Price + Quick-View / Buy Pill Button Row */}
        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
            <span
              className={`tabular-nums ${
                product.price_tk !== null
                  ? "text-[14px] sm:text-[15px] font-bold text-[#16221F]"
                  : "text-[12px] font-semibold text-[#0F4C4B]"
              }`}
            >
              {formatPriceTk(product.price_tk, locale)}
            </span>
            {typeof product.original_price_tk === "number" &&
              product.original_price_tk > 0 &&
              product.price_tk !== null &&
              product.original_price_tk > product.price_tk && (
                <span className="line-through decoration-[#574D43]/75 decoration-[1.25px] text-[#574D43] text-xs sm:text-sm tabular-nums font-medium">
                  {formatPriceTk(product.original_price_tk, locale)}
                </span>
              )}
          </div>

          <motion.button
            type="button"
            whileTap={canAnimate ? { scale: 0.96 } : undefined}
            onClick={() => openQuickView(product)}
            aria-label={
              locale === "bn"
                ? `${title} কুইক ভিউ ও অর্ডার`
                : `Quick view and buy ${title}`
            }
            className="min-w-[38px] min-h-[38px] px-2.5 shrink-0 rounded-[3px] bg-[#16221F] border border-[#16221F] text-white inline-flex items-center justify-center hover:bg-[#0F4C4B] hover:border-[#0F4C4B] active:scale-95 transition-[background-color,border-color,transform] duration-150 ease-out"
          >
            <ShoppingCart
              className="h-4 w-4"
              strokeWidth={2}
              aria-hidden="true"
            />
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
