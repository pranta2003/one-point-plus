"use client";

import React, { useState } from "react";
import { Shirt } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { ShimmerImage } from "@/components/ui/ShimmerImage";

interface RealPhotoSlotProps {
  url?: string | null;
  alt: string;
  productName?: string;
  fabric?: string;
  cropPosition?: "object-top" | "object-center" | "object-bottom";
  zoomScale?: number;
  priority?: boolean;
  className?: string;
}

export function RealPhotoSlot({
  url,
  alt,
  productName,
  fabric,
  cropPosition = "object-top",
  zoomScale = 1,
  priority = false,
  className = "",
}: RealPhotoSlotProps) {
  const { locale } = useStore();
  const [failed, setFailed] = useState(false);

  const hasRealPhoto = Boolean(url && url.trim().length > 0 && !failed);

  if (hasRealPhoto && url) {
    return (
      <div
        className={`relative aspect-[3/4] w-full overflow-hidden bg-[#EFE7DA] ${className}`}
      >
        <div
          className="h-full w-full"
          style={
            zoomScale !== 1
              ? { transform: `scale(${zoomScale})` }
              : undefined
          }
        >
          <ShimmerImage
            src={url}
            alt={alt}
            width={600}
            height={800}
            priority={priority}
            onError={() => setFailed(true)}
            containerClassName="h-full w-full"
            imgClassName={`h-full w-full object-cover ${cropPosition} transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]`}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden bg-[var(--color-surface)] border border-[var(--color-border)] flex flex-col items-center justify-center p-4 text-center ${className}`}
    >
      <div className="transition-transform duration-200 ease-out group-hover:scale-[1.04] flex flex-col items-center">
        <Shirt
          className="h-6 w-6 text-[var(--color-text-muted)] mb-2"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <span className="text-[12px] font-semibold text-[var(--color-text)]">
          {locale === "bn" ? "রিয়েল ছবি আপলোড করুন" : "Upload Real Photo"}
        </span>
        {productName && (
          <span className="text-[12px] text-[var(--color-text-muted)] mt-1 line-clamp-2">
            {productName}
          </span>
        )}
        {fabric && (
          <span className="mt-2 inline-block px-2 py-0.5 border border-[var(--color-border)] bg-[var(--color-bg)] text-[12px] text-[var(--color-text-muted)]">
            {fabric}
          </span>
        )}
      </div>
    </div>
  );
}
