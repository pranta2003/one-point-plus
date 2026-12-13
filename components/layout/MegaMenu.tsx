"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, Shirt } from "lucide-react";
import type { NavCategoryItem } from "@/config/navigation";
import { formatShortPriceTk } from "@/lib/format";

interface MegaMenuProps {
  activeCategory: NavCategoryItem | null;
  onClose: () => void;
}

export function MegaMenu({ activeCategory, onClose }: MegaMenuProps) {
  if (!activeCategory || activeCategory.subcategories.length === 0) {
    return null;
  }

  return (
    <div
      className="hidden lg:block absolute left-0 right-0 top-full bg-[var(--color-surface-raised)] text-[var(--color-text)] border-b border-[var(--color-border)] shadow-[var(--shadow-overlay)] z-[var(--z-overlay)]"
      role="region"
      aria-label={`${activeCategory.label_en} menu`}
    >
      <div className="mx-auto max-w-[1440px] flex min-h-[340px]">
        {/* Left column: vertical subcategory list */}
        <div className="w-64 shrink-0 bg-[var(--color-surface)] border-r border-[var(--color-border)] py-3">
          <ul className="divide-y divide-[var(--color-border)]/50">
            {activeCategory.subcategories.map((sub) => (
              <li key={sub.href + sub.label_en}>
                <Link
                  href={sub.href}
                  onClick={onClose}
                  className="flex items-center justify-between px-5 py-3 text-[13px] font-medium text-[var(--color-text)] hover:bg-[var(--color-bg)] transition-[background-color] duration-150 ease-out"
                >
                  <span>{sub.label_en}</span>
                  <ChevronRight
                    className="h-4 w-4 text-[var(--color-text-muted)] shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Right area: Picks For You + Shop By Style circular thumbnails */}
        <div className="flex-1 grid grid-cols-2 gap-8 px-8 py-6">
          <section aria-label="Picks For You">
            <h2 className="font-brand text-[14px] font-bold text-[var(--color-accent)] mb-4">
              Picks For You
            </h2>
            <div className="grid grid-cols-3 gap-x-4 gap-y-5">
              {activeCategory.picks_for_you.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={onClose}
                  className="group flex flex-col items-center text-center gap-2"
                >
                  <span className="h-20 w-20 rounded-full overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-center group-hover:border-[var(--color-border-strong)] transition-[border-color] duration-150 ease-out">
                    {item.thumbnail_url ? (
                      <img
                        src={item.thumbnail_url}
                        alt={item.label_en}
                        width={80}
                        height={80}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Shirt
                        className="h-6 w-6 text-[var(--color-text-muted)]"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <span className="text-[12px] leading-snug font-medium text-[var(--color-text)] group-hover:underline">
                    {item.label_en}
                  </span>
                  {item.price_hint_tk !== undefined && (
                    <span className="text-[12px] text-[var(--color-text-muted)] tabular-nums">
                      {formatShortPriceTk(item.price_hint_tk)}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </section>

          <section aria-label="Shop By Style">
            <h2 className="font-brand text-[14px] font-bold text-[var(--color-text)] mb-4">
              Shop By Style
            </h2>
            <div className="grid grid-cols-3 gap-x-4 gap-y-5">
              {activeCategory.shop_by_style.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={onClose}
                  className="group flex flex-col items-center text-center gap-2"
                >
                  <span className="h-20 w-20 rounded-full overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-center group-hover:border-[var(--color-border-strong)] transition-[border-color] duration-150 ease-out">
                    {item.thumbnail_url ? (
                      <img
                        src={item.thumbnail_url}
                        alt={item.label_en}
                        width={80}
                        height={80}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Shirt
                        className="h-6 w-6 text-[var(--color-text-muted)]"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <span className="text-[12px] leading-snug font-medium text-[var(--color-text)] group-hover:underline">
                    {item.label_en}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
