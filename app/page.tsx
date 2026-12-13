import React from "react";
import Link from "next/link";
import { SEED_PRODUCTS } from "@/lib/mock-data";
import { formatPriceTk } from "@/lib/format";

export default function HomePage() {
  const previewProducts = SEED_PRODUCTS.slice(0, 5);

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-8 space-y-6">
      <div className="border-b border-[var(--color-border)] pb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[34px] font-bold tracking-tight text-[var(--color-text)]">
            One Point Plus <span className="font-normal">· উইন্টার ও এভরিডে কালেকশন</span>
          </h1>
          <p className="text-[14px] text-[var(--color-text-muted)] mt-1">
            ভালো মানের পোশাক, সঠিক দামে, সারা দেশে ক্যাশ অন ডেলিভারি (ঢাকার ভিতরে ৮০ টাকা · বাইরে ১২০ টাকা)।
          </p>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center justify-center h-11 px-5 bg-[var(--color-primary)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[var(--radius-sm)] shrink-0"
        >
          সব কালেকশন দেখুন
        </Link>
      </div>

      {/* Temporary minimal shell preview before Slice 3 builds ProductCard & ProductGrid */}
      <section aria-label="ক্যাটালগ প্রিভিউ">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)] mb-4">
          উইন্টার ও লঞ্চ আইটেম ({previewProducts.length})
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {previewProducts.map((product) => (
            <div key={product.id} className="flex flex-col">
              <div className="aspect-[3/4] w-full bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center p-4 text-center">
                <span className="text-[12px] text-[var(--color-text-muted)]">
                  Upload Real Photo · {product.name_en}
                </span>
              </div>
              <p className="mt-2 text-[13px] text-[var(--color-text)] truncate">
                {product.name_bn}
              </p>
              <p className="mt-0.5 text-[14px] font-bold text-[var(--color-text)] tabular-nums">
                {formatPriceTk(product.price_tk, "bn")}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
