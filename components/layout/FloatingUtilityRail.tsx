"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, MessageCircle, ShoppingCart } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { getFacebookPageUrl } from "@/lib/facebook";

export function FloatingUtilityRail() {
  const { cartCount, setCartOpen, settings, locale } = useStore();
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!mounted) return null;

  const canAnimate = !prefersReducedMotion;
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <aside
      aria-label={locale === "bn" ? "সহায়ক শর্টকাট" : "Floating Utilities"}
      className="fixed bottom-16 right-5 z-40 flex flex-col items-end gap-2.5"
    >
      {/* Quick Cart Button */}
      <motion.button
        type="button"
        whileTap={canAnimate ? { scale: 0.95 } : undefined}
        onClick={() => setCartOpen(true)}
        aria-label={locale === "bn" ? `ব্যাগ (${cartCount})` : `Cart (${cartCount})`}
        className="relative h-12 w-12 rounded-full bg-[var(--color-pine)] text-[var(--color-primary-contrast)] shadow-[var(--shadow-overlay)] border border-[#2a3a35] inline-flex items-center justify-center hover:bg-[var(--color-accent)] transition-colors duration-150"
      >
        <ShoppingCart className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
        {cartCount > 0 && (
          <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-[var(--color-accent)] text-[var(--color-primary-contrast)] text-[11px] font-bold tabular-nums inline-flex items-center justify-center border border-[#faf8f5]">
            {cartCount}
          </span>
        )}
      </motion.button>

      {/* Facebook Inbox Quick-Chat Button */}
      <motion.a
        href={fbUrl}
        target="_blank"
        rel="noopener noreferrer"
        whileTap={canAnimate ? { scale: 0.95 } : undefined}
        aria-label="Facebook Messenger Inbox"
        title="Facebook Inbox"
        className="h-12 w-12 rounded-full bg-[var(--color-fb)] text-white shadow-[var(--shadow-overlay)] border border-white/20 inline-flex items-center justify-center hover:opacity-90 transition-opacity"
      >
        <MessageCircle className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
      </motion.a>

      {/* Smooth Back-to-Top Button */}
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
            className="h-11 w-11 rounded-full bg-[var(--color-surface)] text-[var(--color-text)] shadow-[var(--shadow-overlay)] border border-[var(--color-border)] inline-flex items-center justify-center hover:bg-[var(--color-ivory)] hover:border-[var(--color-pine)] transition-colors"
          >
            <ArrowUp className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </aside>
  );
}
