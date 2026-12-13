"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  ChevronDown,
  Heart,
  Menu,
  MessageCircle,
  Search,
  ShoppingCart,
  User,
} from "lucide-react";
import { getEnabledNavigation, type NavCategoryItem } from "@/config/navigation";
import { useStore } from "@/context/StoreProvider";
import { getFacebookPageUrl } from "@/lib/facebook";
import { BrandLogo } from "./BrandLogo";
import { MegaMenu } from "./MegaMenu";

export function StoreHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const {
    locale,
    setLocale,
    settings,
    cartCount,
    wishlist,
    setCartOpen,
    setMobileMenuOpen,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredCategory, setHoveredCategory] = useState<NavCategoryItem | null>(
    null
  );

  const navItems = getEnabledNavigation();
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setHoveredCategory(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setHoveredCategory(null);
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  };

  return (
    <header
      className="sticky top-0 z-[var(--z-header)] bg-[var(--color-header)] text-[var(--color-header-text)]"
      onMouseLeave={() => setHoveredCategory(null)}
    >
      {/* Top Bar: Deep Midnight Navy (#0E1525) */}
      <div className="mx-auto max-w-[1440px] px-3 sm:px-6">
        <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 py-2.5 lg:h-16">
          {/* Left: Mobile Menu Button + BrandLogo */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={locale === "bn" ? "মেনু খুলুন" : "Open menu"}
              className="lg:hidden inline-flex items-center justify-center h-11 w-11 text-[var(--color-header-text)] hover:text-[var(--color-accent)] transition-[color] duration-150 ease-out"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </button>

            <Link
              href="/"
              onClick={() => setHoveredCategory(null)}
              className="text-[var(--color-header-text)]"
            >
              <BrandLogo />
            </Link>
          </div>

          {/* Center: Clean Rectangular Search Input */}
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="order-3 lg:order-2 w-full lg:max-w-[480px] flex items-stretch"
          >
            <label htmlFor="header-search-input" className="sr-only">
              {locale === "bn"
                ? "পোশাক বা ফ্যাব্রিক খুঁজুন"
                : "Search clothing or fabric"}
            </label>
            <input
              id="header-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                locale === "bn"
                  ? "পোলো, হুডি, ফর্মাল শার্ট বা ফ্যাব্রিক খুঁজুন..."
                  : "Search polo, hoodie, formal shirt or fabric..."
              }
              className="h-10 w-full rounded-none bg-[var(--color-bg)] px-3.5 text-[16px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] border border-[var(--color-bg)] focus:outline-none"
            />
            <button
              type="submit"
              aria-label={locale === "bn" ? "খুঁজুন" : "Search"}
              className="h-10 w-12 shrink-0 rounded-none bg-[var(--color-accent)] text-[var(--color-header)] inline-flex items-center justify-center hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150 ease-out"
            >
              <Search className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </form>

          {/* Right: বাং | EN Switcher, Account, Cart, Wishlist, Facebook Inbox */}
          <div className="order-2 lg:order-3 flex items-center gap-0.5 sm:gap-1 shrink-0">
            <div
              role="group"
              aria-label="ভাষা পরিবর্তন"
              className="inline-flex items-center border border-[var(--color-header-text)]/25 rounded-[var(--radius-sm)] overflow-hidden mr-1"
            >
              <button
                type="button"
                onClick={() => setLocale("bn")}
                aria-pressed={locale === "bn"}
                className={`h-8 px-2 text-[12px] font-semibold transition-[background-color,color] duration-150 ease-out ${
                  locale === "bn"
                    ? "bg-[var(--color-accent)] text-[var(--color-header)]"
                    : "text-[var(--color-header-text)] hover:bg-[var(--color-header-text)]/10"
                }`}
              >
                বাং
              </button>
              <button
                type="button"
                onClick={() => setLocale("en")}
                aria-pressed={locale === "en"}
                className={`h-8 px-2 text-[12px] font-semibold font-brand transition-[background-color,color] duration-150 ease-out ${
                  locale === "en"
                    ? "bg-[var(--color-accent)] text-[var(--color-header)]"
                    : "text-[var(--color-header-text)] hover:bg-[var(--color-header-text)]/10"
                }`}
              >
                EN
              </button>
            </div>

            <Link
              href="/contact"
              aria-label={
                locale === "bn" ? "অর্ডার হেল্প" : "Account & Order Help"
              }
              title={locale === "bn" ? "অর্ডার হেল্প" : "Order Help"}
              className="inline-flex items-center justify-center h-11 w-10 text-[var(--color-header-text)] hover:text-[var(--color-accent)] transition-[color] duration-150 ease-out"
            >
              <User className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={
                locale === "bn"
                  ? `ব্যাগ দেখুন (${cartCount}টি পণ্য)`
                  : `View cart (${cartCount} items)`
              }
              className="relative inline-flex items-center justify-center h-11 px-2 text-[var(--color-header-text)] hover:text-[var(--color-accent)] transition-[color] duration-150 ease-out"
            >
              <ShoppingCart
                className="h-5 w-5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span className="ml-1 text-[12px] font-semibold tabular-nums">
                {cartCount}
              </span>
            </button>

            <Link
              href="/shop?wishlist=1"
              aria-label={
                locale === "bn"
                  ? `উইশলিস্ট (${wishlist.length}টি পণ্য)`
                  : `Wishlist (${wishlist.length} items)`
              }
              className="inline-flex items-center justify-center h-11 px-2 text-[var(--color-header-text)] hover:text-[var(--color-accent)] transition-[color] duration-150 ease-out"
            >
              <Heart className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              <span className="ml-1 text-[12px] font-semibold tabular-nums">
                {wishlist.length}
              </span>
            </Link>

            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="One Point Plus ফেসবুক ইনবক্সে অর্ডার করুন"
              title="Facebook Inbox"
              className="inline-flex items-center justify-center h-11 w-10 text-[var(--color-header-text)] hover:text-[var(--color-accent)] transition-[color] duration-150 ease-out"
            >
              <MessageCircle
                className="h-5 w-5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </div>

      {/* Category Strip directly below top bar */}
      <nav
        aria-label={locale === "bn" ? "প্রধান ক্যাটাগরি" : "Main Categories"}
        className="border-t border-[var(--color-header-text)]/15 bg-[var(--color-header)]"
      >
        <div className="mx-auto max-w-[1440px] px-3 sm:px-6">
          <ul className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const isHovered = hoveredCategory?.id === item.id;
              const isRouteActive =
                item.href !== "/" && pathname === item.href.split("?")[0];
              const showActiveBar = isHovered || (!hoveredCategory && isRouteActive);

              return (
                <li
                  key={item.id}
                  onMouseEnter={() => setHoveredCategory(item)}
                  className="relative shrink-0"
                >
                  <Link
                    href={item.href}
                    onFocus={() => setHoveredCategory(item)}
                    onClick={() => setHoveredCategory(null)}
                    className={`inline-flex items-center gap-1 px-3 py-2.5 text-[13px] font-medium whitespace-nowrap transition-[background-color,color] duration-150 ease-out ${
                      isHovered
                        ? "bg-[var(--color-surface-raised)] text-[var(--color-text)]"
                        : "text-[var(--color-header-text)] hover:text-[var(--color-accent)]"
                    }`}
                  >
                    <span>{locale === "bn" ? item.label_bn : item.label_en}</span>
                    {item.slug === "categories" && (
                      <ChevronDown
                        className="h-4 w-4 shrink-0"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    )}
                  </Link>

                  {showActiveBar && (
                    <motion.span
                      layoutId="nav-active-bar"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }
                      }
                      className="hidden lg:block absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--color-accent)] pointer-events-none"
                      aria-hidden="true"
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Desktop Hover Mega-Menu */}
      <MegaMenu
        activeCategory={hoveredCategory}
        onClose={() => setHoveredCategory(null)}
      />
    </header>
  );
}
