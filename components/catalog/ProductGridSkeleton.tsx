"use client";

import React from "react";

interface ProductGridSkeletonProps {
  count?: number;
  columnsClassName?: string;
}

export function ProductGridSkeleton({
  count = 8,
  columnsClassName = "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-x-4 sm:gap-y-7",
}: ProductGridSkeletonProps) {
  return (
    <div
      data-catalog-skeleton="true"
      aria-busy="true"
      aria-label="Loading products"
      className={columnsClassName}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col h-full min-w-0 bg-[#FFFFFF] border border-[#D8CEBD] rounded-[4px] overflow-hidden"
        >
          <div className="opp-shimmer aspect-[3/4] w-full border-b border-[#EFE8DC]" />
          <div className="p-3 sm:p-3.5 space-y-2.5">
            <div className="opp-shimmer h-3.5 w-4/5 rounded-[2px]" />
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="opp-shimmer h-4 w-20 rounded-[2px]" />
              <div className="opp-shimmer h-9 w-9 rounded-[3px]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
