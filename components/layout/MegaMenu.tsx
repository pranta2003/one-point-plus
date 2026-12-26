"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronRight, Shirt } from "lucide-react";
import type { NavCategoryItem } from "@/config/navigation";
import { useStore } from "@/context/StoreProvider";
import { formatPriceTk } from "@/lib/format";

interface MegaMenuProps {
  activeCategory: NavCategoryItem | null;
  onClose: () => void;
}

export function MegaMenu({ activeCategory, onClose }: MegaMenuProps) {
  const { locale } = useStore();
  const prefersReducedMotion = useReducedMotion();

  const isVisible =
    Boolean(activeCategory) &&
    (activeCategory?.subcategories.length ?? 0) > 0;

  return (
    <AnimatePresence>
      {isVisible && activeCategory && (
        <React.Fragment key="mega-menu-fragment">
          {/* Dimmed + lightly blurred backdrop scrim */}
          <motion.div
            key="mega-menu-scrim"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={onClose}
            aria-hidden="true"
            className="hidden lg:block fixed inset-x-0 bottom-0 top-[104px] bg-black/20 backdrop-blur-[2px] z-[calc(var(--z-overlay)-1)]"
          />

          <motion.div
            key="mega-menu-panel"
            data-lenis-prevent
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: -8, scale: 0.99 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -6, scale: 0.99, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } }
            }
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:block absolute left-0 right-0 top-full bg-[var(--color-surface-raised)] text-[var(--color-text)] border-b border-[var(--color-border)] shadow-[var(--shadow-overlay)] z-[var(--z-overlay)]"
            role="region"
            aria-label={
              locale === "bn"
                ? `${activeCategory.label_bn} মেনু`
                : `${activeCategory.label_en} menu`
            }
          >
            <div className="mx-auto max-w-[1440px] flex min-h-[340px]">
              {/* Left column: vertical subcategory list */}
              <div className="w-[200px] shrink-0 bg-[var(--color-ivory)] border-r border-[var(--color-border)] py-3">
                <ul className="divide-y divide-[var(--color-border)]/60">
                  {activeCategory.subcategories.map((sub, idx) => (
                    <motion.li
                      key={sub.href + sub.label_en}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, x: -6 }
                      }
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.18,
                        delay: prefersReducedMotion ? 0 : idx * 0.024,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <Link
                        href={sub.href}
                        onClick={onClose}
                        className="flex items-center justify-between px-4 py-2.5 text-[13px] font-medium text-[var(--color-text)] hover:bg-[var(--color-bg)] hover:text-[var(--color-accent-ink)] transition-[background-color,color] duration-150 ease-out"
                      >
                        <span>
                          {locale === "bn" ? sub.label_bn : sub.label_en}
                        </span>
                        <ChevronRight
                          className="h-4 w-4 text-[var(--color-text-muted)] shrink-0"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </div>

              {/* Right area: Picks For You + Shop By Style circular thumbnails */}
              <div className="flex-1 flex px-6 py-6">
                <section
                  className="w-[32%] shrink-0 border-r border-[var(--color-border)] pr-5"
                  aria-label={
                    locale === "bn" ? "আপনার জন্য বাছাই" : "Picks For You"
                  }
                >
                  <h2 className="text-[14px] font-bold text-[var(--color-accent-ink)] mb-4">
                    {locale === "bn" ? "আপনার জন্য বাছাই" : "Picks For You"}
                  </h2>
                  <div className="grid grid-cols-3 gap-x-3 gap-y-4">
                    {activeCategory.picks_for_you.map((item, idx) => (
                      <motion.div
                        key={item.id}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { opacity: 0, y: 6 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.18,
                          delay: prefersReducedMotion ? 0 : idx * 0.022,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <Link
                          href={item.href}
                          onClick={onClose}
                          className="group flex flex-col items-center text-center gap-2"
                        >
                          <motion.span
                            whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
                            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                            className="h-16 w-16 rounded-full overflow-hidden border border-[var(--color-border)] bg-[var(--color-ivory)] flex items-center justify-center group-hover:border-[var(--color-accent)] transition-[border-color] duration-150 ease-out"
                          >
                            {item.thumbnail_url ? (
                              <img
                                src={item.thumbnail_url}
                                alt={
                                  locale === "bn" ? item.label_bn : item.label_en
                                }
                                width={64}
                                height={64}
                                className="h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-110"
                              />
                            ) : (
                              <Shirt
                                className="h-6 w-6 text-[var(--color-text-muted)]"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                            )}
                          </motion.span>
                          <span className="text-[11px] leading-tight font-medium text-[var(--color-text)] group-hover:underline">
                            {locale === "bn" ? item.label_bn : item.label_en}
                          </span>
                          {item.price_hint_tk !== undefined && (
                            <span className="text-[11px] leading-tight text-[var(--color-text-muted)] tabular-nums">
                              {formatPriceTk(item.price_hint_tk, locale)}
                            </span>
                          )}
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </section>

                <section
                  className="flex-1 pl-5"
                  aria-label={
                    locale === "bn" ? "স্টাইল অনুযায়ী শপ করুন" : "Shop By Style"
                  }
                >
                  <h2 className="text-[14px] font-bold text-[var(--color-text)] mb-4">
                    {locale === "bn" ? "স্টাইল অনুযায়ী শপ করুন" : "Shop By Style"}
                  </h2>
                  <div className="grid grid-cols-5 xl:grid-cols-6 gap-x-3 gap-y-4">
                    {activeCategory.shop_by_style.map((item, idx) => (
                      <motion.div
                        key={item.id}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { opacity: 0, y: 6 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.18,
                          delay: prefersReducedMotion ? 0 : idx * 0.022,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <Link
                          href={item.href}
                          onClick={onClose}
                          className="group flex flex-col items-center text-center gap-2"
                        >
                          <motion.span
                            whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
                            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                            className="h-16 w-16 rounded-full overflow-hidden border border-[var(--color-border)] bg-[var(--color-ivory)] flex items-center justify-center group-hover:border-[var(--color-accent)] transition-[border-color] duration-150 ease-out"
                          >
                            {item.thumbnail_url ? (
                              <img
                                src={item.thumbnail_url}
                                alt={
                                  locale === "bn" ? item.label_bn : item.label_en
                                }
                                width={64}
                                height={64}
                                className="h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-110"
                              />
                            ) : (
                              <Shirt
                                className="h-6 w-6 text-[var(--color-text-muted)]"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                            )}
                          </motion.span>
                          <span className="text-[11px] leading-tight font-medium text-[var(--color-text)] group-hover:underline">
                            {locale === "bn" ? item.label_bn : item.label_en}
                          </span>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </motion.div>
        </React.Fragment>
      )}
    </AnimatePresence>
  );
}
