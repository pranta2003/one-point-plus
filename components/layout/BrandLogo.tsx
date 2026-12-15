"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = "" }: BrandLogoProps) {
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const canAnimate = mounted && !prefersReducedMotion;

  return (
    <span className={`group inline-flex items-center gap-2.5 ${className}`}>
      <motion.span
        initial={false}
        whileHover={canAnimate ? { scale: 1.04 } : undefined}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-[#FAF8F5] border border-[var(--color-border)]"
      >
        <img
          src="/logo.png"
          alt=""
          aria-hidden="true"
          width={40}
          height={40}
          className="h-full w-full object-contain"
        />
      </motion.span>
      <span className="font-brand text-[17px] sm:text-[20px] font-bold tracking-[0.04em] text-[var(--color-primary-contrast)] whitespace-nowrap">
        ONE POINT PLUS
      </span>
    </span>
  );
}
