import React from "react";

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = "" }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* Tailor-tag 1·+ geometric emblem drawn on 24x24 grid, 1.5px stroke, currentColor */}
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-6 w-6 shrink-0 text-[var(--color-pine)]"
      >
        <path d="M5 4h11l4 4v12H5V4z" />
        <path d="M9 10v6" />
        <path d="M12.5 13h4" />
        <path d="M14.5 11v4" />
      </svg>
      <span className="font-brand text-[17px] sm:text-[20px] font-bold tracking-[0.04em] text-[var(--color-text)] whitespace-nowrap">
        ONE POINT PLUS
      </span>
    </span>
  );
}
