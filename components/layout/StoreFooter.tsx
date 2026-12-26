"use client";

import React from "react";
import { useStore } from "@/context/StoreProvider";
import { getFacebookPageUrl } from "@/lib/facebook";
import { FooterBrandColumn } from "./footer/FooterBrandColumn";
import { FooterLinkColumns } from "./footer/FooterLinkColumns";
import { FooterNewsletterColumn } from "./footer/FooterNewsletterColumn";
import { FooterLegalBar } from "./footer/FooterLegalBar";

export function StoreFooter() {
  const { locale, settings } = useStore();
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);

  return (
    <footer
      id="store-footer"
      className="mt-16 border-t-2 border-[#141414] bg-[#D6CCBC] text-[#141414]"
    >
      {/* Top Signature Editorial Anchor */}
      <div className="border-b border-[#141414]/80">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-7 sm:py-9 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <span className="font-display text-[28px] sm:text-[38px] lg:text-[44px] font-bold uppercase tracking-[0.16em] text-[#141414] leading-none">
            ONE POINT PLUS
          </span>
          <p className="text-[14px] sm:text-[15px] font-medium text-[#2E2A25]">
            {locale === "bn"
              ? "ঢাকা · পুরুষ, শীতকালীন ও শিশুর পোশাক"
              : "Dhaka · Menswear, Winter & Baby Apparel"}
          </p>
        </div>
      </div>

      {/* Upper Split Band: Direct Call Desk + Newsletter */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-5">
          <FooterBrandColumn locale={locale} settings={settings} />
        </div>

        <div className="lg:col-span-7">
          <FooterNewsletterColumn locale={locale} />
        </div>
      </div>

      {/* Middle 4-Column Link Grid */}
      <div className="border-t border-[#C5B9A7]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 lg:py-12">
          <FooterLinkColumns locale={locale} fbUrl={fbUrl} />
        </div>
      </div>

      {/* Bottom Editorial Colophon Bar */}
      <FooterLegalBar locale={locale} />
    </footer>
  );
}
