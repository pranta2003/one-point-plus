"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface BrandLogoProps {
  className?: string;
  variant?: "light" | "dark";
  compactMobile?: boolean;
}

export function BrandLogo({
  className = "",
  variant = "light",
  compactMobile = false,
}: BrandLogoProps) {
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const canAnimate = mounted && !prefersReducedMotion;
  const markSrc =
    variant === "dark"
      ? "/images/brand/opp-mark-dark.png"
      : "/images/brand/opp-mark-light.png";
  const textColor = variant === "dark" ? "text-[#141414]" : "text-[#F5F1EA]";

  return (
    <span className={`group inline-flex items-center gap-2.5 ${className}`}>
      <motion.span
        initial={canAnimate ? { opacity: 0, scale: 0.9, y: -2 } : false}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        whileHover={canAnimate ? { scale: 1.04 } : undefined}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="inline-flex h-9 w-auto sm:h-10 shrink-0 items-center justify-center"
      >
        <img
          src={markSrc}
          alt="1P+"
          width={48}
          height={38}
          className="h-full w-auto object-contain"
        />
      </motion.span>
      <span
        className={`font-display text-[17px] sm:text-[20px] font-bold tracking-[0.08em] uppercase whitespace-nowrap leading-none ${textColor} ${
          compactMobile ? "hidden sm:inline" : ""
        }`}
      >
        ONE POINT PLUS
      </span>
    </span>
  );
}
