"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useStore } from "@/context/StoreProvider";

interface SmoothScrollContextValue {
  scrollToTop: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollToTop: () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  },
});

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const { isCartOpen, isMobileMenuOpen, quickViewProduct } = useStore();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      document.documentElement.setAttribute("data-lenis-status", "reduced-motion");
      return;
    }

    const isTouchOrMobile =
      window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 1024;
    if (isTouchOrMobile) {
      document.documentElement.setAttribute("data-lenis-status", "native-mobile");
      return;
    }

    document.documentElement.setAttribute("data-lenis-status", "active");
    const lenis = new Lenis({
      lerp: 0.065,
      smoothWheel: true,
      wheelMultiplier: 1.05,
      touchMultiplier: 1.2,
      prevent: (node) =>
        Boolean(
          node.closest(
            '[data-lenis-prevent], [data-blocking-overlay="true"], [role="dialog"]'
          )
        ),
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      document.documentElement.removeAttribute("data-lenis-status");
    };
  }, []);

  useEffect(() => {
    if (!lenisRef.current) return;
    const syncOverlayLock = () => {
      const lenis = lenisRef.current;
      if (!lenis) return;
      const hasBlockingOverlay =
        isCartOpen ||
        isMobileMenuOpen ||
        Boolean(quickViewProduct) ||
        Boolean(document.querySelector('[data-blocking-overlay="true"], [role="dialog"][aria-modal="true"]'));

      if (hasBlockingOverlay) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    syncOverlayLock();
    const observer = new MutationObserver(syncOverlayLock);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [isCartOpen, isMobileMenuOpen, quickViewProduct]);

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: false });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  return (
    <SmoothScrollContext.Provider value={{ scrollToTop }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}
