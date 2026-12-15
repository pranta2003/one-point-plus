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
        initial={canAnimate ? { opacity: 0, scale: 0.85, y: -4 } : false}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        whileHover={canAnimate ? { scale: 1.05 } : undefined}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="inline-flex h-10 w-9 sm:h-11 sm:w-10 shrink-0 items-center justify-center [filter:drop-shadow(0_1px_5px_rgba(212,175,55,0.45))]"
      >
        <img
          src="/logo.png"
          alt=""
          aria-hidden="true"
          width={40}
          height={52}
          className="h-full w-full object-contain"
        />
      </motion.span>
      <span className="font-brand text-[17px] sm:text-[20px] font-bold tracking-[0.04em] whitespace-nowrap">
        <span className="text-[#FAF8F5]">ONE POINT </span>
        <span className="text-[#D4AF37]">PLUS</span>
      </span>
    </span>
  );
}
