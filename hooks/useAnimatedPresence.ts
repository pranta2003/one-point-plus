"use client";

import { useEffect, useState } from "react";

export interface AnimatedPresenceState {
  shouldRender: boolean;
  isVisible: boolean;
}

/**
 * Keeps an overlay/drawer mounted through its CSS exit transition before unmounting,
 * and uses double-rAF on enter so CSS transitions reliably animate from frame 0.
 */
export function useAnimatedPresence(
  isOpen: boolean,
  exitDurationMs = 260
): AnimatedPresenceState {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    let exitTimer: number | null = null;

    if (isOpen) {
      setShouldRender(true);
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });
    } else {
      setIsVisible(false);
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const delay = reduced ? 0 : exitDurationMs;
      exitTimer = window.setTimeout(() => {
        setShouldRender(false);
      }, delay);
    }

    return () => {
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      if (exitTimer !== null) window.clearTimeout(exitTimer);
    };
  }, [isOpen, exitDurationMs]);

  return { shouldRender, isVisible };
}
