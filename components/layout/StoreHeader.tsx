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
  X,
} from "lucide-react";
import { getEnabledNavigation, type NavCategoryItem } from "@/config/navigation";
import { useStore } from "@/context/StoreProvider";
import { useAnimatedPresence } from "@/hooks/useAnimatedPresence";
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
  const [spacerHeight, setSpacerHeight] = useState<number | null>(null);
  const [announcementHeight, setAnnouncementHeight] = useState(44);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<NavCategoryItem | null>(
    null
  );
  const [cartBadgePopKey, setCartBadgePopKey] = useState(0);
  const prevCartCountRef = React.useRef<number | null>(null);
  const {
    shouldRender: showMobileSearch,
    isVisible: mobileSearchVisible,
  } = useAnimatedPresence(mobileSearchOpen, 220);
  const headerRef = React.useRef<HTMLElement | null>(null);
  const announcementRef = React.useRef<HTMLDivElement | null>(null);
  const mobileSearchInputRef = React.useRef<HTMLInputElement | null>(null);
  const openTimerRef = React.useRef<number | null>(null);
  const closeTimerRef = React.useRef<number | null>(null);
  const lastScrollYRef = React.useRef(0);
  const hideAnnouncementRef = React.useRef(false);
  const cooldownUntilRef = React.useRef(0);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    setMounted(true);

    const syncHeights = () => {
      if (headerRef.current) {
        const nextH = headerRef.current.offsetHeight;
        if (nextH > 0) {
          setSpacerHeight((prev) => (prev === nextH ? prev : nextH));
        }
      }
      if (announcementRef.current) {
        const nextAnnH = announcementRef.current.offsetHeight;
        if (nextAnnH > 0) {
          setAnnouncementHeight((prev) => (prev === nextAnnH ? prev : nextAnnH));
        }
      }
    };

    syncHeights();
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(syncHeights)
        : null;
    if (ro && headerRef.current) {
      ro.observe(headerRef.current);
    }

    const evaluateScroll = () => {
      const now = performance.now();
      const currentY = Math.max(0, window.scrollY);
      setIsScrolled(currentY > 40);

      const scrollableDistance =
        document.documentElement.scrollHeight - window.innerHeight;
      if (scrollableDistance < 320) {
        if (hideAnnouncementRef.current) {
          hideAnnouncementRef.current = false;
          setHideAnnouncement(false);
        }
        lastScrollYRef.current = currentY;
        return;
      }

      if (now < cooldownUntilRef.current) {
        lastScrollYRef.current = currentY;
        return;
      }

      const delta = currentY - lastScrollYRef.current;
      if (Math.abs(delta) < 8) {
        return;
      }

      if (!hideAnnouncementRef.current && currentY > 180 && delta >= 16) {
        hideAnnouncementRef.current = true;
        setHideAnnouncement(true);
        cooldownUntilRef.current = now + 300;
      } else if (hideAnnouncementRef.current && currentY < 40) {
        hideAnnouncementRef.current = false;
        setHideAnnouncement(false);
        cooldownUntilRef.current = now + 300;
      }

      lastScrollYRef.current = currentY;
    };

    let rafId: number | null = null;
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        evaluateScroll();
      });
    };

    evaluateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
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

  useEffect(() => {
    if (!mounted) return;
    if (prevCartCountRef.current !== null && cartCount > prevCartCountRef.current) {
      setCartBadgePopKey((k) => k + 1);
    }
    prevCartCountRef.current = cartCount;
  }, [cartCount, mounted]);

  const navItems = getEnabledNavigation();
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setHoveredCategory(null);
        setMobileSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (mobileSearchOpen) {
      window.setTimeout(() => mobileSearchInputRef.current?.focus(), 60);
    }
  }, [mobileSearchOpen]);

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setHoveredCategory(null);
    setMobileSearchOpen(false);
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  };

  return (
    <>
      {/* Static spacer in normal flow matching full expanded fixed header height */}
      <div
        aria-hidden="true"
        data-header-spacer="true"
        style={spacerHeight !== null ? { height: `${spacerHeight}px` } : undefined}
        className={spacerHeight === null ? "h-[88px] lg:h-[149px]" : undefined}
      />

      <header
        ref={headerRef}
        style={{
          transform: hideAnnouncement
            ? `translate3d(0, -${announcementHeight}px, 0)`
            : "translate3d(0, 0, 0)",
        }}
        className={`fixed top-0 left-0 right-0 z-[var(--z-header)] will-change-transform transition-transform ${
          prefersReducedMotion
            ? "duration-0"
            : "duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        } text-[var(--color-header-text)] border-b border-[#23342E] ${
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
        {/* Top Yellow Campaign Ribbon */}
        <div
          ref={announcementRef}
          data-announcement-bar="true"
          data-collapsed={hideAnnouncement ? "true" : "false"}
          className="bg-[#FED90B] text-[#16221F] min-h-[32px] lg:h-[44px] border-b border-[#16221F]/15"
        >
          <Link
            href="/shop?filter=offers"
            className="group/ribbon mx-auto max-w-[1440px] px-3 sm:px-6 min-h-[32px] lg:h-full py-0.5 lg:py-1.5 flex items-center justify-center gap-2 lg:gap-2.5 text-center hover:bg-[#f2ce05] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#16221F]"
          >
            <span
              className={`block min-w-0 truncate lg:whitespace-nowrap font-semibold leading-normal py-0.5 ${
                locale === "en"
                  ? "text-[11px] sm:text-[12.5px] lg:text-[14.5px] tracking-[0.05em] lg:tracking-[0.06em] uppercase font-brand"
                  : "text-[11.5px] sm:text-[13.5px] lg:text-[15.5px] tracking-[0.01em] lg:tracking-[0.02em]"
              }`}
            >
              {(locale === "bn"
                ? settings.announcement_bn ||
                  settings.announcement_bar_bn ||
                  "পাঞ্জাবি ও শীতকালীন অফার — ২০% ছাড় · পাঞ্জাবিতে সারা বাংলাদেশে ফ্রি ডেলিভারি"
                : settings.announcement_en ||
                  "Panjabi & Winter Offer — 20% Off · Free Nationwide Panjabi Delivery"
              )
                .replace(/৪০%/g, "২০%")
                .replace(/40%/g, "20%")
                .replace(/\s*[·•-]\s*(এখনই দেখুন|Shop Special Offers)\s*$/i, "")}
            </span>
            <span
              className={`shrink-0 inline-flex items-center px-2 py-0.5 lg:px-2.5 lg:py-1 rounded-[2px] bg-[#16221F] text-[#FED90B] border border-[#16221F] group-hover/ribbon:bg-[#0F4C4B] group-hover/ribbon:text-[#FFFFFF] group-hover/ribbon:border-[#0F4C4B] transition-colors duration-150 font-bold leading-snug ${
                locale === "en"
                  ? "text-[9.5px] lg:text-[11px] tracking-[0.06em] lg:tracking-[0.08em] uppercase font-brand"
                  : "text-[10px] lg:text-[12px]"
              }`}
            >
              {locale === "bn" ? "এখনই দেখুন →" : "SHOP NOW →"}
            </span>
          </Link>
        </div>

        {/* Main Header: Deep Pine-Charcoal (#16221F) */}
        <div className="mx-auto max-w-[1440px] px-2.5 sm:px-6">
          <div className="flex flex-nowrap items-center justify-between gap-2 lg:gap-3 h-[54px] lg:h-16">
          {/* Left: Mobile Menu Button + BrandLogo */}
          <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen(false);
                setMobileMenuOpen(true);
              }}
              aria-label={locale === "bn" ? "মেনু খুলুন" : "Open menu"}
              className="lg:hidden inline-flex items-center justify-center h-11 w-11 text-[var(--color-header-text)] hover:text-[var(--color-accent)] active:scale-90 transition-[color,transform] duration-150 ease-out"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </button>

            <Link
              href="/"
              onClick={() => {
                setHoveredCategory(null);
                setMobileSearchOpen(false);
              }}
            >
              <BrandLogo compactMobile />
            </Link>
          </div>

          {/* Center (Desktop only >=1024px): Warm Ivory Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className={`hidden lg:flex relative order-2 w-full items-stretch border rounded-[var(--radius-sm)] overflow-hidden bg-[var(--color-surface)] transition-[max-width,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isSearchFocused
                ? "lg:max-w-[510px] border-[#217C76]/85 shadow-[0_2px_12px_rgba(33,124,118,0.18)]"
                : "lg:max-w-[440px] border-[#23342E]"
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
              className="h-10 w-12 shrink-0 rounded-none bg-[#217C76] hover:bg-[#19635E] text-[#FFFFFF] inline-flex items-center justify-center active:scale-[0.98] transition-[background-color,transform] duration-150 ease-out"
            >
              <Search className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#217C76] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-center ${
                isSearchFocused ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </form>

          {/* Right (Mobile <1024px): Only 2 clean icons — Search toggle + Cart */}
          <div className="flex lg:hidden items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              aria-expanded={mobileSearchOpen}
              aria-label={
                mobileSearchOpen
                  ? locale === "bn"
                    ? "সার্চ বন্ধ করুন"
                    : "Close search"
                  : locale === "bn"
                    ? "পণ্য খুঁজুন"
                    : "Search products"
              }
              className="inline-flex items-center justify-center h-11 w-11 text-[#F5F1EA] hover:text-[#FFFFFF] active:scale-90 transition-[color,transform] duration-150"
            >
              {mobileSearchOpen ? (
                <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Search className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen(false);
                setCartOpen(true);
              }}
              aria-label={
                locale === "bn"
                  ? `ব্যাগ দেখুন (${displayCartCount}টি পণ্য)`
                  : `View cart (${displayCartCount} items)`
              }
              className="relative inline-flex items-center justify-center h-11 min-w-[44px] px-2 text-[#F5F1EA] hover:text-[#FFFFFF] active:scale-90 transition-[color,transform] duration-150"
            >
              <ShoppingCart
                className="h-5 w-5"
                strokeWidth={2}
                aria-hidden="true"
              />
              <span
                key={`mobile-badge-${cartBadgePopKey}`}
                className={`ml-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#217C76] text-[#FFFFFF] ring-1 ring-white/25 text-[11px] font-semibold leading-none tabular-nums inline-flex items-center justify-center ${
                  cartBadgePopKey > 0 ? "opp-badge-pop" : ""
                }`}
              >
                {displayCartCount}
              </span>
            </button>
          </div>

          {/* Right (Desktop >=1024px): বাং | EN Switcher, Account, Help, Messages, Cart, Wishlist */}
          <div className="hidden lg:flex order-3 items-center gap-1 shrink-0">
            <div
              role="group"
              aria-label={locale === "bn" ? "ভাষা পরিবর্তন" : "Switch language"}
              className="inline-flex items-center border border-[#23342E] rounded-[var(--radius-sm)] overflow-hidden mr-1 bg-[#FFFFFF]"
            >
              <button
                type="button"
                onClick={() => setLocale("bn")}
                aria-pressed={locale === "bn"}
                className={`h-8 px-2.5 text-[12px] font-semibold transition-[background-color,color] duration-150 ease-out ${
                  locale === "bn"
                    ? "bg-[#217C76] text-[#FFFFFF]"
                    : "bg-[#FFFFFF] text-[#16221F] hover:bg-[#FFF3E6]"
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
                    ? "bg-[#217C76] text-[#FFFFFF]"
                    : "bg-[#FFFFFF] text-[#16221F] hover:bg-[#FFF3E6]"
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
              className="inline-flex items-center justify-center h-11 w-10 text-[#F5F1EA] hover:text-[#FFFFFF] active:scale-90 transition-[color,transform] duration-150 ease-out"
            >
              <User className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </Link>

            <Link
              href="/contact"
              aria-label={
                locale === "bn" ? "যোগাযোগ ও অর্ডার হেল্প" : "Contact & Order Help"
              }
              title={locale === "bn" ? "যোগাযোগ ও অর্ডার হেল্প" : "Contact & Order Help"}
              className="inline-flex items-center justify-center h-11 w-10 text-[#F5F1EA] hover:text-[#FFFFFF] active:scale-90 transition-[color,transform] duration-150 ease-out"
            >
              <HelpCircle className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </Link>

            <Link
              href="/messages"
              aria-label={
                locale === "bn" ? "ইন-অ্যাপ মেসেজিং সাপোর্ট" : "In-App Messaging Support"
              }
              title={locale === "bn" ? "ইন-অ্যাপ মেসেজিং" : "In-App Messaging"}
              className="inline-flex items-center justify-center h-11 w-10 text-[#F5F1EA] hover:text-[#FFFFFF] active:scale-90 transition-[color,transform] duration-150 ease-out"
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
              className="relative inline-flex items-center justify-center h-11 px-2.5 text-[#F5F1EA] hover:text-[#FFFFFF] active:scale-90 transition-[color,transform] duration-150 ease-out"
            >
              <ShoppingCart
                className="h-5 w-5"
                strokeWidth={2}
                aria-hidden="true"
              />
              <span
                key={`desktop-badge-${cartBadgePopKey}`}
                className={`ml-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#217C76] text-[#FFFFFF] ring-1 ring-white/25 text-[11px] font-semibold leading-none tabular-nums inline-flex items-center justify-center ${
                  cartBadgePopKey > 0 ? "opp-badge-pop" : ""
                }`}
              >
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
              className="inline-flex items-center justify-center h-11 px-2 text-[#F5F1EA] hover:text-[#FFFFFF] active:scale-90 transition-[color,transform] duration-150 ease-out"
            >
              <Heart className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              <span className="ml-1 text-[12px] font-semibold tabular-nums">
                {displayWishlistCount}
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Slide-Down Search Overlay (GPU-animated, zero spacer jump) */}
      {showMobileSearch && (
        <div
          data-mobile-search-overlay="true"
          data-open={mobileSearchVisible ? "true" : "false"}
          className={`lg:hidden absolute top-full left-0 right-0 bg-[#16221F] border-b border-[#23342E] px-3 py-2.5 shadow-[0_12px_28px_rgba(0,0,0,0.32)] z-30 will-change-[opacity,transform] transition-[opacity,transform] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileSearchVisible
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 -translate-y-2 pointer-events-none"
          }`}
        >
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="flex items-stretch border border-[#23342E] rounded-[var(--radius-sm)] overflow-hidden bg-[var(--color-surface)]"
          >
            <label htmlFor="mobile-header-search-input" className="sr-only">
              {locale === "bn"
                ? "পোশাক বা ফ্যাব্রিক খুঁজুন"
                : "Search clothing or fabric"}
            </label>
            <input
              ref={mobileSearchInputRef}
              id="mobile-header-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                locale === "bn"
                  ? "পোলো, হুডি, শার্ট খুঁজুন..."
                  : "Search polo, hoodie, shirt..."
              }
              className="h-10 w-full rounded-none bg-[var(--color-surface)] px-3.5 text-[16px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
            />
            <button
              type="submit"
              aria-label={locale === "bn" ? "খুঁজুন" : "Search"}
              className="h-10 w-11 shrink-0 rounded-none bg-[#217C76] hover:bg-[#19635E] text-[#FFFFFF] inline-flex items-center justify-center"
            >
              <Search className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </form>
        </div>
      )}

      {/* Category Strip (Desktop only >=1024px): Deep Pine-Charcoal (#16221F) */}
      <nav
        aria-label={locale === "bn" ? "প্রধান ক্যাটাগরি" : "Main Categories"}
        className="hidden lg:block border-t border-[#23342E] bg-[var(--color-header)] text-[var(--color-header-text)]"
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
                          className="hidden lg:block absolute inset-x-0 top-full text-[#FFFFFF] transition-transform duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/nav:-translate-y-full"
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
                      className="hidden lg:block absolute bottom-0 left-0 right-0 h-[2px] bg-[#217C76] pointer-events-none"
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
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#217C76] z-20"
      />
    </header>
    </>
  );
}
