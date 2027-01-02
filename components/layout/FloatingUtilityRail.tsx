"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, ShoppingCart } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { useSmoothScroll } from "@/components/layout/SmoothScrollProvider";
import { BrandChatbot } from "@/components/chat/BrandChatbot";

export function FloatingUtilityRail() {
  const { cartCount, setCartOpen, locale } = useStore();
  const { scrollToTop } = useSmoothScroll();
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!mounted) return null;

  const canAnimate = !prefersReducedMotion;

  return (
    <aside
      aria-label={locale === "bn" ? "সহায়ক শর্টকাট" : "Floating Utilities"}
      data-floating-utility="true"
      className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2.5 print:hidden"
    >
      {/* Smooth Back-to-Top Button (only shown after scrolling down) */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            key="back-to-top"
            type="button"
            initial={canAnimate ? { opacity: 0, y: 10, scale: 0.9 } : undefined}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={canAnimate ? { opacity: 0, y: 10, scale: 0.9 } : undefined}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            whileTap={canAnimate ? { scale: 0.95 } : undefined}
            onClick={scrollToTop}
            aria-label={locale === "bn" ? "উপরে যান" : "Back to top"}
            className="hidden lg:inline-flex h-10 w-10 rounded-full bg-[var(--color-surface)] text-[var(--color-text)] shadow-[var(--shadow-overlay)] border border-[var(--color-border)] items-center justify-center hover:bg-[var(--color-ivory)] hover:border-[var(--color-pine)] transition-colors"
          >
            <ArrowUp className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Compact Cart Button (Desktop only >=1024px; mobile header already has Cart) */}
      <motion.button
        type="button"
        whileTap={canAnimate ? { scale: 0.95 } : undefined}
        onClick={() => setCartOpen(true)}
        aria-label={locale === "bn" ? `ব্যাগ (${cartCount})` : `Cart (${cartCount})`}
        className="hidden lg:inline-flex relative h-12 w-12 rounded-full bg-[#16221F] text-white ring-2 ring-[#FFFBF4] shadow-[0_8px_24px_rgba(22,34,31,0.28)] items-center justify-center hover:bg-[#0F4C4B] transition-colors duration-150"
      >
        <ShoppingCart className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
        {cartCount > 0 && (
          <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-[#0F4C4B] text-white text-[11px] font-bold tabular-nums inline-flex items-center justify-center ring-2 ring-[#FFFFFF]">
            {cartCount}
          </span>
        )}
      </motion.button>

      {/* Brand Chat Button */}
      <BrandChatbot />
    </aside>
  );
}
