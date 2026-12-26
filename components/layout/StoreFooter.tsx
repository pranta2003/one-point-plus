"use client";

import React from "react";
import { useStore } from "@/context/StoreProvider";
import { getFacebookPageUrl } from "@/lib/facebook";
import { FooterTrustRow } from "./footer/FooterTrustRow";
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
      className="mt-16 border-t border-[#23342E] bg-[#16221F] text-[#FAF7F2]"
    >
      {/* Top Trust Row */}
      <FooterTrustRow locale={locale} />

      {/* Main 5-Column Editorial Grid */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-7">
        <div className="lg:col-span-3">
          <FooterBrandColumn
            locale={locale}
            settings={settings}
            fbUrl={fbUrl}
          />
        </div>

        <div className="md:col-span-2 lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-8">
          <FooterLinkColumns locale={locale} />
        </div>

        <div className="md:col-span-2 lg:col-span-3">
          <FooterNewsletterColumn locale={locale} />
        </div>
      </div>

      {/* Bottom Legal & Payment Bar */}
      <FooterLegalBar locale={locale} />
    </footer>
  );
}
