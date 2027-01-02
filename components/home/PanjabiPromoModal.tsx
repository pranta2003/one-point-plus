"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { useAnimatedPresence } from "@/hooks/useAnimatedPresence";
import { ShimmerImage } from "@/components/ui/ShimmerImage";

const PROMO_STORAGE_KEY = "opp_panjabi_promo_seen";

export function PanjabiPromoModal() {
  const { locale, quickViewProduct, isCartOpen, isMobileMenuOpen } = useStore();
  const [open, setOpen] = useState(false);
  const { shouldRender, isVisible } = useAnimatedPresence(open, 260);

  const modalStateRef = useRef({
    quickViewOpen: false,
    cartOpen: false,
    menuOpen: false,
  });

  useEffect(() => {
    modalStateRef.current = {
      quickViewOpen: Boolean(quickViewProduct),
      cartOpen: isCartOpen,
      menuOpen: isMobileMenuOpen,
    };
  }, [quickViewProduct, isCartOpen, isMobileMenuOpen]);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(PROMO_STORAGE_KEY) === "1") {
        return;
      }
    } catch {
      return;
    }

    const timer = window.setTimeout(() => {
      const s = modalStateRef.current;
      if (s.quickViewOpen || s.cartOpen || s.menuOpen) {
        return;
      }
      try {
        window.sessionStorage.setItem(PROMO_STORAGE_KEY, "1");
      } catch {
        // ignore storage errors
      }
      setOpen(true);
    }, 1800);

    return () => window.clearTimeout(timer);
  }, []);

  const dismiss = () => {
    try {
      window.sessionStorage.setItem(PROMO_STORAGE_KEY, "1");
    } catch {
      // ignore
    }
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!shouldRender) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        locale === "bn" ? "পাঞ্জাবিতে ২০% ছাড়" : "20% Off Panjabi Collection"
      }
      data-panjabi-promo-modal="true"
      data-open={isVisible ? "true" : "false"}
      data-lenis-prevent
      className={`fixed inset-0 z-[95] flex items-center justify-center p-4 ${
        isVisible ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      {/* Smooth Backdrop */}
      <div
        aria-hidden="true"
        data-promo-backdrop="true"
        onClick={dismiss}
        className={`fixed inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity duration-[300ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        data-promo-panel="true"
        data-lenis-prevent
        className={`relative z-10 w-full max-w-[540px] max-h-[90dvh] overflow-y-auto bg-[#FFFFFF] border border-[#D8CEBD] rounded-[4px] shadow-2xl grid grid-cols-1 sm:grid-cols-12 will-change-[transform,opacity] transition-[transform,opacity] ${
          isVisible
            ? "opacity-100 scale-100 translate-y-0 duration-[300ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            : "opacity-0 scale-[0.96] translate-y-3 duration-[240ms] ease-[cubic-bezier(0.4,0,1,1)]"
        }`}
      >
        {/* Top-right 44x44 Close Button */}
        <button
          type="button"
          onClick={dismiss}
          data-promo-close="true"
          aria-label={locale === "bn" ? "বন্ধ করুন" : "Close"}
          className="absolute top-2 right-2 z-20 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[3px] bg-[#FFFFFF]/90 sm:bg-transparent text-[#16221F] hover:bg-[#EFE8DC] active:scale-90 transition-[background-color,transform] duration-150"
        >
          <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </button>

        {/* Left / Top Editorial Image Crop */}
        <div className="sm:col-span-5 h-44 sm:h-auto sm:min-h-[260px] bg-[#16221F] overflow-hidden border-b sm:border-b-0 sm:border-r border-[#D8CEBD]">
          <ShimmerImage
            src="/images/panjabi/hero-panjabi-campaign.webp"
            alt={
              locale === "bn"
                ? "কাশ্মীর পাঞ্জাবি কালেকশন"
                : "Kashmir Panjabi Collection"
            }
            width={400}
            height={520}
            containerClassName="h-full w-full"
            imgClassName="h-full w-full object-cover object-right sm:object-[72%_20%]"
          />
        </div>

        {/* Right Editorial Copy & Single Sharp CTA */}
        <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-center gap-3 bg-[#FFFBF4]">
          <span
            className={`self-start inline-block px-2 py-0.5 bg-[#0F4C4B] text-[#FFFBF4] text-[10.5px] font-bold rounded-[2px] ${
              locale === "en" ? "uppercase tracking-[0.08em] font-brand" : ""
            }`}
          >
            {locale === "bn" ? "সীমিত সময়ের অফার" : "LIMITED OFFER"}
          </span>

          <h2
            className={`text-[#16221F] ${
              locale === "en"
                ? "font-editorial-promo italic font-semibold text-[26px] sm:text-[30px] tracking-[-0.02em] leading-[1.12]"
                : "text-[23px] sm:text-[27px] font-bold tracking-[-0.015em] leading-[1.22]"
            }`}
          >
            {locale === "bn"
              ? "পাঞ্জাবিতে ২০% ছাড়"
              : "20% Off Panjabi Collection"}
          </h2>

          <p className="text-[13.5px] text-[#574D43] leading-relaxed">
            {locale === "bn"
              ? "সারা বাংলাদেশে ডেলিভারি চার্জ সম্পূর্ণ ফ্রি"
              : "Free delivery anywhere in Bangladesh"}
          </p>

          <div className="pt-1 flex flex-col gap-2">
            <Link
              href="/shop/panjabi"
              onClick={dismiss}
              data-promo-cta="true"
              className="h-11 w-full inline-flex items-center justify-center gap-2 bg-[#16221F] hover:bg-[#0F4C4B] text-[#FFFFFF] text-[13.5px] font-semibold rounded-[2px] transition-colors"
            >
              <span>
                {locale === "bn" ? "পাঞ্জাবি দেখুন" : "Explore Panjabis"}
              </span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={dismiss}
              className="h-9 text-[12.5px] font-medium text-[#574D43] hover:text-[#16221F] underline underline-offset-4 transition-colors"
            >
              {locale === "bn" ? "পরে দেখব" : "Maybe later"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
