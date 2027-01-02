import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Cormorant_Garamond, Hind_Siliguri, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreProvider";
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { CartModal } from "@/components/layout/CartModal";
import { MobileNavDrawer } from "@/components/layout/MobileNavDrawer";
import { QuickViewModal } from "@/components/catalog/QuickViewModal";
import { FloatingUtilityRail } from "@/components/layout/FloatingUtilityRail";
import { CookieConsent } from "@/components/layout/CookieConsent";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-display-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "One Point Plus | মেনস ও বেবি ক্লথিং - ক্যাশ অন ডেলিভারি বাংলাদেশ",
    template: "%s | One Point Plus",
  },
  description:
    "One Point Plus বাংলাদেশের অনলাইন ক্লথিং ব্র্যান্ড। পোলো টি-শার্ট (৬৫০ টাকা), ক্যাজুয়াল টি-শার্ট (৬০০ টাকা), উইন্টার হুডি (৯৫০ টাকা), ফরমাল শার্ট ও বেবি ক্লথিং। সারা দেশে ক্যাশ অন ডেলিভারি।",
  icons: { icon: "/icon.png", apple: "/icon.png" },
  openGraph: {
    type: "website",
    locale: "bn_BD",
    siteName: "One Point Plus",
    title: "One Point Plus | ভালো মানের পোশাক, সঠিক দামে, নিশ্চিন্তে কেনাকাটা",
    description:
      "সারা দেশে ক্যাশ অন ডেলিভারি: ঢাকার ভিতরে ৮০ টাকা, ঢাকার বাইরে ১২০ টাকা।",
  },
};

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ClothingStore",
  name: "One Point Plus",
  url: "https://www.facebook.com/profile.php?id=1571746892679063",
  sameAs: ["https://www.facebook.com/profile.php?id=1571746892679063"],
  areaServed: "BD",
  priceRange: "600-950 BDT",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      suppressHydrationWarning
      className={`${hindSiliguri.variable} ${plusJakartaSans.variable} ${cormorantGaramond.variable} ${playfairDisplay.variable} h-full`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-canvas text-ink antialiased"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(ORGANIZATION_JSON_LD),
          }}
        />
        <StoreProvider>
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
        </StoreProvider>
      </body>
    </html>
  );
}
