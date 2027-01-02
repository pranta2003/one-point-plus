"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronRight,
  Heart,
  HelpCircle,
  MessageCircle,
  MessageSquare,
  Phone,
  User,
  X,
} from "lucide-react";
import { getEnabledNavigation } from "@/config/navigation";
import { useStore } from "@/context/StoreProvider";
import { useAnimatedPresence } from "@/hooks/useAnimatedPresence";
import { BrandLogo } from "./BrandLogo";

export function MobileNavDrawer() {
  const {
    locale,
    setLocale,
    settings,
    wishlistCount,
    mounted,
    isMobileMenuOpen,
    setMobileMenuOpen,
  } = useStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { shouldRender, isVisible } = useAnimatedPresence(isMobileMenuOpen, 280);

  const navItems = getEnabledNavigation();
  const displayWishlistCount = mounted ? wishlistCount : 0;
  const phoneDisplay = settings.contact_phone || "01793-725875";
  const phoneHref = `tel:${phoneDisplay.replace(/[^+\d]/g, "")}`;

  const close = () => setMobileMenuOpen(false);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isMobileMenuOpen, setMobileMenuOpen]);

  if (!shouldRender) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={locale === "bn" ? "মোবাইল মেনু" : "Mobile Navigation"}
      data-blocking-overlay="true"
      data-mobile-nav-drawer="true"
      data-open={isVisible ? "true" : "false"}
      data-lenis-prevent
      className={`fixed inset-0 z-[100] flex ${
        isVisible ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      {/* Dimmed Backdrop */}
      <div
        aria-hidden="true"
        data-mobile-nav-backdrop="true"
        onClick={close}
        className={`fixed inset-0 bg-black/55 backdrop-blur-[2px] transition-opacity duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Sliding Drawer Panel */}
      <div
        data-mobile-nav-panel="true"
        data-lenis-prevent
        className={`relative z-10 flex flex-col h-full w-[86vw] max-w-[330px] bg-[#FFFFFF] border-r border-[#D8CEBD] shadow-2xl overflow-hidden will-change-transform transition-transform ${
          isVisible
            ? "translate-x-0 duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            : "-translate-x-full duration-[260ms] ease-[cubic-bezier(0.4,0,1,1)]"
        }`}
      >
        {/* Top Drawer Header */}
        <div className="shrink-0 flex items-center justify-between px-4 h-[56px] bg-[#FFFFFF] text-[#16221F] border-b border-[#D8CEBD]">
          <Link href="/" onClick={close} className="inline-flex items-center">
            <BrandLogo variant="dark" />
          </Link>
          <button
            type="button"
            onClick={close}
            data-mobile-nav-close="true"
            aria-label={locale === "bn" ? "মেনু বন্ধ করুন" : "Close menu"}
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 text-[#16221F] hover:text-[#217C76] active:scale-90 transition-[color,transform] duration-150"
          >
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {/* Language Toggle right at the top */}
        <div className="shrink-0 px-4 py-2.5 bg-[#FFFBF4] border-b border-[#D8CEBD] flex items-center justify-between">
          <span className="text-[12.5px] font-semibold text-[#574D43]">
            {locale === "bn" ? "ভাষা" : "Language"}
          </span>
          <div
            role="group"
            aria-label={locale === "bn" ? "ভাষা পরিবর্তন" : "Switch language"}
            className="inline-flex items-center border border-[#D8CEBD] rounded-[3px] overflow-hidden bg-[#FFFFFF]"
          >
            <button
              type="button"
              onClick={() => setLocale("bn")}
              aria-pressed={locale === "bn"}
              className={`h-8 px-3 text-[12px] font-semibold transition-colors ${
                locale === "bn"
                  ? "bg-[#217C76] text-[#FFFFFF]"
                  : "text-[#16221F] hover:bg-[#FFF3E6]"
              }`}
            >
              বাং
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              className={`h-8 px-3 text-[12px] font-semibold font-brand transition-colors ${
                locale === "en"
                  ? "bg-[#217C76] text-[#FFFFFF]"
                  : "text-[#16221F] hover:bg-[#FFF3E6]"
              }`}
            >
              EN
            </button>
          </div>
        </div>

        {/* Scrollable Middle Body */}
        <div
          data-lenis-prevent
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y"
        >
          {/* Main Categories */}
          <nav aria-label={locale === "bn" ? "ক্যাটাগরি" : "Categories"}>
            <ul className="divide-y divide-[#EFE8DC]">
              {navItems.map((item, idx) => {
                const hasSubs = item.subcategories.length > 0;
                const isExpanded = expandedId === item.id;
                const staggerDelay = isVisible
                  ? `${Math.min(idx * 20, 160)}ms`
                  : "0ms";
                return (
                  <li
                    key={item.id}
                    style={{ transitionDelay: staggerDelay }}
                    className={`transition-[opacity,transform] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isVisible
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 -translate-x-2"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Link
                        href={item.href}
                        onClick={close}
                        className="flex-1 px-4 py-3.5 text-[15px] font-semibold text-[#16221F] hover:text-[#217C76] active:bg-[#F3EDE2] active:scale-[0.99] transition-all duration-150"
                      >
                        {locale === "bn" ? item.label_bn : item.label_en}
                      </Link>
                      {hasSubs && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : item.id)
                          }
                          aria-label={`${item.label_bn} সাব-ক্যাটাগরি`}
                          aria-expanded={isExpanded}
                          className="inline-flex items-center justify-center h-12 w-12 text-[#574D43] hover:text-[#16221F] active:scale-90 transition-[color,transform] duration-150"
                        >
                          {isExpanded ? (
                            <ChevronDown
                              className="h-4 w-4"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          ) : (
                            <ChevronRight
                              className="h-4 w-4"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      )}
                    </div>

                    {hasSubs && isExpanded && (
                      <ul className="bg-[#FFFBF4] border-t border-[#EFE8DC] divide-y divide-[#EFE8DC]">
                        {item.subcategories.map((sub) => (
                          <li key={sub.href + sub.label_en}>
                            <Link
                              href={sub.href}
                              onClick={close}
                              className="block px-6 py-2.5 text-[13.5px] text-[#16221F] hover:text-[#217C76] active:bg-[#F3EDE2] active:scale-[0.99] transition-all duration-150"
                            >
                              {locale === "bn" ? sub.label_bn : sub.label_en}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Account & Support Links */}
          <div className="border-t border-[#D8CEBD] bg-[#FFFBF4] px-4 py-4 space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#574D43] pb-1.5">
              {locale === "bn" ? "অ্যাকাউন্ট ও সহায়তা" : "Account & Support"}
            </p>

            <Link
              href="/profile"
              onClick={close}
              className="flex items-center gap-3 px-2 -mx-2 py-2.5 rounded-[3px] text-[14px] font-medium text-[#16221F] hover:text-[#217C76] active:bg-[#F3EDE2] active:scale-[0.99] transition-all duration-150"
            >
              <User className="h-4 w-4 text-[#217C76]" strokeWidth={1.75} />
              <span>{locale === "bn" ? "আমার প্রোফাইল" : "My Profile"}</span>
            </Link>

            <Link
              href="/shop?wishlist=1"
              onClick={close}
              className="flex items-center justify-between px-2 -mx-2 py-2.5 rounded-[3px] text-[14px] font-medium text-[#16221F] hover:text-[#217C76] active:bg-[#F3EDE2] active:scale-[0.99] transition-all duration-150"
            >
              <span className="inline-flex items-center gap-3">
                <Heart className="h-4 w-4 text-[#217C76]" strokeWidth={1.75} />
                <span>{locale === "bn" ? "উইশলিস্ট" : "Wishlist"}</span>
              </span>
              <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#217C76] text-[#FFFFFF] text-[11px] font-bold tabular-nums inline-flex items-center justify-center">
                {displayWishlistCount}
              </span>
            </Link>

            <Link
              href="/messages"
              onClick={close}
              className="flex items-center gap-3 px-2 -mx-2 py-2.5 rounded-[3px] text-[14px] font-medium text-[#16221F] hover:text-[#217C76] active:bg-[#F3EDE2] active:scale-[0.99] transition-all duration-150"
            >
              <MessageSquare
                className="h-4 w-4 text-[#217C76]"
                strokeWidth={1.75}
              />
              <span>
                {locale === "bn" ? "ডাইরেক্ট মেসেজ" : "Direct Message"}
              </span>
            </Link>

            <Link
              href="/contact"
              onClick={close}
              className="flex items-center gap-3 px-2 -mx-2 py-2.5 rounded-[3px] text-[14px] font-medium text-[#16221F] hover:text-[#217C76] active:bg-[#F3EDE2] active:scale-[0.99] transition-all duration-150"
            >
              <HelpCircle
                className="h-4 w-4 text-[#217C76]"
                strokeWidth={1.75}
              />
              <span>{locale === "bn" ? "অর্ডার হেল্প" : "Order Help"}</span>
            </Link>

            <a
              href={phoneHref}
              className="flex items-center gap-3 px-2 -mx-2 py-2.5 rounded-[3px] text-[14px] font-semibold text-[#16221F] hover:text-[#217C76] active:bg-[#F3EDE2] active:scale-[0.99] transition-all duration-150 tabular-nums"
            >
              <Phone className="h-4 w-4 text-[#217C76]" strokeWidth={1.75} />
              <span>{phoneDisplay}</span>
            </a>
          </div>

          {/* Info Links */}
          <div className="border-t border-[#D8CEBD] px-4 py-3.5 space-y-1.5 text-[13px]">
            <Link
              href="/delivery-cod"
              onClick={close}
              className="block px-2 -mx-2 py-1.5 rounded-[3px] text-[#574D43] hover:text-[#16221F] active:bg-[#F3EDE2] active:scale-[0.99] transition-all duration-150"
            >
              {locale === "bn"
                ? "ক্যাশ অন ডেলিভারি ও ডেলিভারি চার্জ"
                : "Delivery & COD Policy"}
            </Link>
            <Link
              href="/about"
              onClick={close}
              className="block px-2 -mx-2 py-1.5 rounded-[3px] text-[#574D43] hover:text-[#16221F] active:bg-[#F3EDE2] active:scale-[0.99] transition-all duration-150"
            >
              {locale === "bn"
                ? "One Point Plus সম্পর্কে"
                : "About One Point Plus"}
            </Link>
          </div>
        </div>

        {/* Sticky Footer CTA */}
        <div className="shrink-0 p-3.5 border-t border-[#D8CEBD] bg-[#FFFBF4] pb-[max(14px,env(safe-area-inset-bottom))]">
          <Link
            href="/messages"
            onClick={close}
            className="w-full h-11 inline-flex items-center justify-center gap-2 bg-[#16221F] text-[#F5F1EA] text-[14px] font-semibold rounded-[3px] hover:bg-[#0F4C4B] active:scale-[0.98] transition-[background-color,transform] duration-150"
          >
            <MessageCircle
              className="h-4 w-4"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>
              {locale === "bn"
                ? "অর্ডার ও হেল্পের জন্য মেসেজ করুন"
                : "Message for Order & Help"}
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
