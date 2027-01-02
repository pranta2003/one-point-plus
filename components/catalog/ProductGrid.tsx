"use client";

import React from "react";
import { Shirt } from "lucide-react";
import type { Product } from "@/types";
import { useStore } from "@/context/StoreProvider";
import { ProductCard } from "./ProductCard";
import { ProductGridSkeleton } from "./ProductGridSkeleton";

interface ProductGridProps {
  products: Product[];
  onResetFilters?: () => void;
  priorityCount?: number;
  loading?: boolean;
  skeletonCount?: number;
}

export function ProductGrid({
  products,
  onResetFilters,
  priorityCount = 4,
  loading = false,
  skeletonCount = 8,
}: ProductGridProps) {
  const { locale } = useStore();

  if (loading && products.length === 0) {
    return <ProductGridSkeleton count={skeletonCount} />;
  }

  if (products.length === 0) {
    return (
      <div className="border border-[var(--color-border)] bg-[var(--color-ivory)] py-14 px-6 text-center">
        <Shirt
          className="h-6 w-6 text-[var(--color-text-muted)] mx-auto mb-3"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <p className="text-[15px] font-semibold text-[var(--color-text)]">
          {locale === "bn"
            ? "এই ফিল্টারে কোনো পণ্য পাওয়া যায়নি"
            : "No products match your selected filters"}
        </p>
        <p className="text-[13px] text-[var(--color-text-muted)] mt-1">
          {locale === "bn"
            ? "ফিল্টার পরিবর্তন করুন অথবা সব পণ্য দেখুন।"
            : "Try clearing filters to browse the full catalog."}
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex items-center justify-center h-10 px-5 bg-[var(--color-primary)] text-[var(--color-primary-contrast)] text-[13px] font-semibold rounded-[var(--radius-sm)] hover:opacity-90"
          >
            {locale === "bn" ? "সব ফিল্টার রিসেট করুন" : "Reset All Filters"}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-x-4 sm:gap-y-7">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          index={index}
          priority={index < priorityCount}
        />
      ))}
    </div>
  );
}
