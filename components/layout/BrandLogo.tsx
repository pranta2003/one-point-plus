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
    <motion.span
      initial={false}
      whileHover={canAnimate ? { scale: 1.03 } : undefined}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={`group inline-flex items-center gap-2.5 ${className}`}
    >
      {/* Tailor-tag 1·+ geometric emblem drawn on 24x24 grid, 1.5px stroke, currentColor */}
      <motion.svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        initial={false}
        whileHover={canAnimate ? { scale: 1.08 } : undefined}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="h-6 w-6 shrink-0 text-[var(--color-primary-contrast)]"
      >
        <path d="M5 4h11l4 4v12H5V4z" />
        <path d="M9 10v6" />
        <path d="M12.5 13h4" />
        <path d="M14.5 11v4" />
      </motion.svg>
      <span className="font-brand text-[17px] sm:text-[20px] font-bold tracking-[0.04em] text-[var(--color-primary-contrast)] whitespace-nowrap">
        ONE POINT PLUS
      </span>
    </motion.span>
  );
}
