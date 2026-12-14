"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingCart } from "lucide-react";
import type { Product } from "@/types";
import { useStore } from "@/context/StoreProvider";
import { formatPriceTk } from "@/lib/format";
import { RealPhotoSlot } from "./RealPhotoSlot";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const { locale, addToCart, toggleWishlist, isWishlisted } = useStore();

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

  const primaryImage = product.images.find((img) => img.url)?.url ?? "";
  const title = locale === "bn" ? product.name_bn : product.name_en;
  const wishlisted = isWishlisted(product.id);
  const defaultSize =
    product.variants.find((v) => v.colour === selectedColour)?.size ??
    product.variants[0]?.size ??
    "L";

  return (
    <article className="group flex flex-col min-w-0">
      {/* Strict 3:4 Portrait Container with Wishlist Button anchored strictly inside */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--color-surface)]">
        <Link
          href={`/products/${product.slug}`}
          className="block h-full w-full"
          aria-label={title}
        >
          <RealPhotoSlot
            url={primaryImage}
            alt={title}
            productName={title}
            fabric={product.fabric}
            priority={priority}
          />
        </Link>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={
            locale === "bn"
              ? `${title} উইশলিস্টে ${wishlisted ? "সরান" : "যোগ করুন"}`
              : `${wishlisted ? "Remove from" : "Add to"} wishlist: ${title}`
          }
          aria-pressed={wishlisted}
          className="absolute top-2.5 right-2.5 z-10 h-8 w-8 rounded-full bg-[var(--color-bg)]/90 border border-[var(--color-border)] inline-flex items-center justify-center text-[var(--color-text)] hover:border-[var(--color-border-strong)] transition-[border-color,color] duration-150 ease-out"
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
        </button>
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
                <button
                  key={opt.colour}
                  type="button"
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

        {/* Price + Inline Quick-Add Pill Button Row */}
        <div className="mt-1 flex items-center justify-between gap-2">
          <span
            className={`tabular-nums truncate ${
              product.price_tk !== null
                ? "text-[14px] font-bold text-[var(--color-text)]"
                : "text-[12px] font-semibold text-[var(--color-pine)]"
            }`}
          >
            {formatPriceTk(product.price_tk, locale)}
          </span>

          <button
            type="button"
            onClick={() =>
              addToCart({
                product,
                colour: selectedColour,
                size: defaultSize,
                qty: 1,
              })
            }
            aria-label={
              locale === "bn"
                ? `${title} ব্যাগে যোগ করুন`
                : `Quick add ${title} to bag`
            }
            className="h-7 px-2.5 shrink-0 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] inline-flex items-center justify-center hover:border-[var(--color-pine)] hover:bg-[var(--color-ivory)] active:scale-[0.96] transition-[border-color,background-color,transform] duration-150 ease-out"
          >
            <ShoppingCart
              className="h-4 w-4"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </article>
  );
}
