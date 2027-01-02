"use client";

import React, { Suspense } from "react";
import { usePathname } from "next/navigation";
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { CartModal } from "@/components/layout/CartModal";
import { MobileNavDrawer } from "@/components/layout/MobileNavDrawer";
import { QuickViewModal } from "@/components/catalog/QuickViewModal";
import { FloatingUtilityRail } from "@/components/layout/FloatingUtilityRail";
import { CookieConsent } from "@/components/layout/CookieConsent";

// FNV-1a 32-bit hash of isolated operations route segment so the route slug
// is never embedded in storefront client bundles.
const ISOLATED_CONSOLE_SEGMENT_HASH = 0x4c886073;

function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function StorefrontChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "";
  const firstSegment = pathname.split("/")[1] || "";
  const isIsolatedConsole =
    firstSegment.length > 0 &&
    fnv1a32(firstSegment) === ISOLATED_CONSOLE_SEGMENT_HASH;

  if (isIsolatedConsole) {
    return (
      <main id="main-content" className="min-h-screen flex-1">
        {children}
      </main>
    );
  }

  return (
    <SmoothScrollProvider>
      <Suspense
        fallback={
          <div className="h-[88px] lg:h-[149px] bg-[var(--color-header)] border-b border-[#242424]" />
        }
      >
        <StoreHeader />
      </Suspense>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <StoreFooter />
      <FloatingUtilityRail />
      <CartModal />
      <MobileNavDrawer />
      <QuickViewModal />
      <CookieConsent />
    </SmoothScrollProvider>
  );
}
