"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = "" }: BrandLogoProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.span
      initial={prefersReducedMotion ? false : { opacity: 0.9, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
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
        whileHover={prefersReducedMotion ? undefined : { scale: 1.1 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="h-6 w-6 shrink-0 text-[var(--color-pine)]"
      >
        <motion.path
          d="M5 4h11l4 4v12H5V4z"
          initial={prefersReducedMotion ? false : { pathLength: 0.2 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        />
        <path d="M9 10v6" />
        <path d="M12.5 13h4" />
        <path d="M14.5 11v4" />
      </motion.svg>
      <span className="font-brand text-[17px] sm:text-[20px] font-bold tracking-[0.04em] text-[var(--color-text)] whitespace-nowrap">
        ONE POINT PLUS
      </span>
    </motion.span>
  );
}
