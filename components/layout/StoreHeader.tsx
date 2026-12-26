"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import {
  ChevronDown,
  HelpCircle,
  Heart,
  Menu,
  MessageSquare,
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
    wishlistCount,
    setCartOpen,
    setMobileMenuOpen,
  } = useStore();

  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hideAnnouncement, setHideAnnouncement] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<NavCategoryItem | null>(
    null
  );
  const openTimerRef = React.useRef<number | null>(null);
  const closeTimerRef = React.useRef<number | null>(null);
  const lastScrollYRef = React.useRef(0);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    setMounted(true);
    const onScroll = () => {
      const currentY = window.scrollY;
      setIsScrolled(currentY > 40);
      if (currentY <= 120) {
        setHideAnnouncement(false);
      } else if (currentY > lastScrollYRef.current + 4) {
        setHideAnnouncement(true);
      } else if (currentY < lastScrollYRef.current - 4) {
        setHideAnnouncement(false);
      }
      lastScrollYRef.current = currentY;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const scheduleOpenCategory = (item: NavCategoryItem) => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (hoveredCategory) {
      setHoveredCategory(item);
      return;
    }
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    openTimerRef.current = window.setTimeout(() => {
      setHoveredCategory(item);
    }, 100);
  };

  const scheduleCloseCategory = () => {
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setHoveredCategory(null);
    }, 160);
  };

  const closeImmediately = () => {
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setHoveredCategory(null);
  };

  const canAnimate = mounted && !prefersReducedMotion;
  const displayCartCount = mounted ? cartCount : 0;
  const displayWishlistCount = mounted ? wishlistCount : 0;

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
      className={`sticky top-0 z-[var(--z-header)] text-[var(--color-header-text)] border-b border-[#2a3a35] transition-[background-color,box-shadow] duration-200 ease-out ${
        isScrolled
          ? "bg-[var(--color-header)]/95 backdrop-blur-md shadow-[0_6px_24px_rgba(0,0,0,0.22)]"
          : "bg-[var(--color-header)]"
      }`}
      onMouseLeave={scheduleCloseCategory}
      onMouseEnter={() => {
        if (closeTimerRef.current) {
          window.clearTimeout(closeTimerRef.current);
          closeTimerRef.current = null;
        }
      }}
    >
      {/* Top Gold Campaign Ribbon */}
      <div
        data-announcement-bar="true"
        data-collapsed={hideAnnouncement ? "true" : "false"}
        className={`bg-[#D9B44A] text-[#16221F] overflow-hidden transition-[max-height,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          hideAnnouncement
            ? "max-h-0 opacity-0 border-b-0"
            : "max-h-8 opacity-100 border-b border-[#c5a13b]/40"
        }`}
      >
        <div className="mx-auto max-w-[1440px] px-3 sm:px-6 h-8 flex items-center justify-center text-center">
          <p
            className={`text-[11px] sm:text-[12px] font-semibold truncate ${
              locale === "en" ? "tracking-[0.06em] uppercase font-brand" : ""
            }`}
          >
            {locale === "bn"
              ? settings.announcement_bn ||
                settings.announcement_bar_bn ||
                "সারা দেশে ক্যাশ অন ডেলিভারি — ঢাকার ভিতরে ৮০ টাকা · ঢাকার বাইরে ১২০ টাকা"
              : settings.announcement_en ||
                "Nationwide Cash on Delivery — Inside Dhaka 80 Tk · Outside Dhaka 120 Tk"}
          </p>
        </div>
      </div>

      {/* Main Header: Deep Pine-Charcoal (#16221F) */}
      <div className="mx-auto max-w-[1440px] px-3 sm:px-6">
        <div
          className={`flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 transition-[height,padding] duration-200 ease-out ${
            isScrolled ? "py-2 lg:h-14" : "py-2.5 lg:h-16"
          }`}
        >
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

            <Link href="/" onClick={() => setHoveredCategory(null)}>
              <BrandLogo />
            </Link>
          </div>

          {/* Center: Warm Ivory (#FAF8F5) Search Bar + Muted Terracotta (#B85D3B) Button */}
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className={`relative order-3 lg:order-2 w-full flex items-stretch border rounded-[var(--radius-sm)] overflow-hidden bg-[var(--color-surface)] transition-[max-width,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isSearchFocused
                ? "lg:max-w-[510px] border-[#D9B44A]/70 shadow-[0_2px_12px_rgba(217,180,74,0.14)]"
                : "lg:max-w-[440px] border-[#2a3a35]"
            }`}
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
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              placeholder={
                locale === "bn"
                  ? "পোলো, হুডি, ফর্মাল শার্ট বা ফ্যাব্রিক খুঁজুন..."
                  : "Search polo, hoodie, formal shirt or fabric..."
              }
              className="h-10 w-full rounded-none bg-[var(--color-surface)] px-3.5 text-[16px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
            />
            <button
              type="submit"
              aria-label={locale === "bn" ? "খুঁজুন" : "Search"}
              className="h-10 w-12 shrink-0 rounded-none bg-[var(--color-accent)] text-[var(--color-primary-contrast)] inline-flex items-center justify-center hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150 ease-out"
            >
              <Search className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#D9B44A] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-center ${
                isSearchFocused ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </form>

          {/* Right: বাং | EN Switcher, Account, Cart, Wishlist, Facebook Inbox */}
          <div className="order-2 lg:order-3 flex items-center gap-0.5 sm:gap-1 shrink-0">
            <div
              role="group"
              aria-label={locale === "bn" ? "ভাষা পরিবর্তন" : "Switch language"}
              className="inline-flex items-center border border-[#2a3a35] rounded-[var(--radius-sm)] overflow-hidden mr-1 bg-[var(--color-surface)]"
            >
              <button
                type="button"
                onClick={() => setLocale("bn")}
                aria-pressed={locale === "bn"}
                className={`h-8 px-2.5 text-[12px] font-semibold transition-[background-color,color] duration-150 ease-out ${
                  locale === "bn"
                    ? "bg-[var(--color-accent)] text-[var(--color-primary-contrast)]"
                    : "bg-[var(--color-surface)] text-[var(--color-text)] hover:bg-[var(--color-border)]/50"
                }`}
              >
                বাং
              </button>
              <button
                type="button"
                onClick={() => setLocale("en")}
                aria-pressed={locale === "en"}
                className={`h-8 px-2.5 text-[12px] font-semibold font-brand transition-[background-color,color] duration-150 ease-out ${
                  locale === "en"
                    ? "bg-[var(--color-accent)] text-[var(--color-primary-contrast)]"
                    : "bg-[var(--color-surface)] text-[var(--color-text)] hover:bg-[var(--color-border)]/50"
                }`}
              >
                EN
              </button>
            </div>

            <Link
              href="/profile"
              aria-label={
                locale === "bn" ? "প্রোফাইল ও অ্যাকাউন্ট" : "User Profile & Account"
              }
              title={locale === "bn" ? "প্রোফাইল" : "Profile"}
              className="inline-flex items-center justify-center h-11 w-10 text-[var(--color-header-text)] hover:text-[var(--color-accent)] transition-[color] duration-150 ease-out"
            >
              <User className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </Link>

            <Link
              href="/contact"
              aria-label={
                locale === "bn" ? "যোগাযোগ ও অর্ডার হেল্প" : "Contact & Order Help"
              }
              title={locale === "bn" ? "যোগাযোগ ও অর্ডার হেল্প" : "Contact & Order Help"}
              className="inline-flex items-center justify-center h-11 w-10 text-[var(--color-header-text)] hover:text-[var(--color-accent)] transition-[color] duration-150 ease-out"
            >
              <HelpCircle className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </Link>

            <Link
              href="/messages"
              aria-label={
                locale === "bn" ? "ইন-অ্যাপ মেসেজিং সাপোর্ট" : "In-App Messaging Support"
              }
              title={locale === "bn" ? "ইন-অ্যাপ মেসেজিং" : "In-App Messaging"}
              className="inline-flex items-center justify-center h-11 w-10 text-[var(--color-accent)] hover:opacity-80 transition-[opacity] duration-150 ease-out"
            >
              <MessageSquare className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={
                locale === "bn"
                  ? `ব্যাগ দেখুন (${displayCartCount}টি পণ্য)`
                  : `View cart (${displayCartCount} items)`
              }
              className="relative inline-flex items-center justify-center h-11 px-2 text-[var(--color-header-text)] hover:text-[var(--color-accent)] transition-[color] duration-150 ease-out"
            >
              <ShoppingCart
                className="h-5 w-5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span className="ml-1 text-[12px] font-semibold tabular-nums">
                {displayCartCount}
              </span>
            </button>

            <Link
              href="/shop?wishlist=1"
              aria-label={
                locale === "bn"
                  ? `উইশলিস্ট (${displayWishlistCount}টি পণ্য)`
                  : `Wishlist (${displayWishlistCount} items)`
              }
              className="inline-flex items-center justify-center h-11 px-2 text-[var(--color-header-text)] hover:text-[var(--color-accent)] transition-[color] duration-150 ease-out"
            >
              <Heart className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              <span className="ml-1 text-[12px] font-semibold tabular-nums">
                {displayWishlistCount}
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Category Strip: Deep Pine-Charcoal (#16221F) with subtle divider */}
      <nav
        aria-label={locale === "bn" ? "প্রধান ক্যাটাগরি" : "Main Categories"}
        className="border-t border-[#2a3a35] bg-[var(--color-header)] text-[var(--color-header-text)]"
      >
        <div className="mx-auto max-w-[1440px] px-3 sm:px-6">
          <ul className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const isHovered = hoveredCategory?.id === item.id;
              const isSiblingDimmed = Boolean(hoveredCategory) && !isHovered;
              const isRouteActive =
                item.href !== "/" && pathname === item.href.split("?")[0];
              const showActiveBar = isHovered || (!hoveredCategory && isRouteActive);

              const label = locale === "bn" ? item.label_bn : item.label_en;

              return (
                <li
                  key={item.id}
                  onMouseEnter={() => scheduleOpenCategory(item)}
                  className={`relative shrink-0 transition-opacity duration-200 ease-out ${
                    isSiblingDimmed ? "opacity-55" : "opacity-100"
                  }`}
                >
                  <Link
                    href={item.href}
                    onFocus={() => scheduleOpenCategory(item)}
                    onClick={closeImmediately}
                    className={`group/nav inline-flex items-center gap-1 px-3 py-2 font-medium whitespace-nowrap transition-[background-color,color] duration-150 ease-out ${
                      locale === "en"
                        ? "text-[12px] uppercase tracking-[0.06em] font-brand"
                        : "text-[13px]"
                    } ${
                      isHovered
                        ? "bg-[var(--opp-header-elevated)] text-[var(--opp-header-hover)]"
                        : "text-[var(--opp-header-text)] hover:text-[var(--opp-header-hover)]"
                    }`}
                  >
                    <span className="relative inline-flex items-center overflow-hidden leading-[1.6] py-[1px]">
                      <span
                        className={`block ${
                          canAnimate
                            ? "transition-transform duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] lg:group-hover/nav:-translate-y-full"
                            : ""
                        }`}
                      >
                        {label}
                      </span>
                      {canAnimate && (
                        <span
                          aria-hidden="true"
                          className="hidden lg:block absolute inset-x-0 top-full text-[#E2C15A] transition-transform duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/nav:-translate-y-full"
                        >
                          {label}
                        </span>
                      )}
                    </span>
                    {item.slug === "categories" && (
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform duration-200 ease-out ${
                          isHovered ? "rotate-180" : "rotate-0"
                        }`}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    )}
                  </Link>

                  {showActiveBar && (
                    <motion.span
                      layoutId="nav-active-bar"
                      initial={false}
                      transition={
                        canAnimate
                          ? { duration: 0.18, ease: [0.22, 1, 0.36, 1] }
                          : { duration: 0 }
                      }
                      className="hidden lg:block absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--opp-header-hover)] pointer-events-none"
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
        onClose={closeImmediately}
      />

      {/* Scroll-linked Antique Gold Reading Progress Hairline */}
      <motion.div
        aria-hidden="true"
        data-scroll-progress="true"
        style={{
          scaleX: canAnimate ? smoothProgress : scrollYProgress,
          transformOrigin: "0% 50%",
        }}
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#D9B44A] z-20"
      />
    </header>
  );
}
