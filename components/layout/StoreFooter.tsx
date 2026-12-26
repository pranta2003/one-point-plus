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
      className="mt-16 border-t border-[#16221F] bg-[#E8E0D0] text-[#16221F]"
    >
      {/* Upper Asymmetric Editorial Row */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-5">
          <FooterBrandColumn locale={locale} settings={settings} />
        </div>

        <div className="lg:col-span-7">
          <FooterNewsletterColumn locale={locale} />
        </div>
      </div>

      {/* Middle Quiet Grid */}
      <div className="border-t border-[#CEC4B0]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 lg:py-12">
          <FooterLinkColumns locale={locale} fbUrl={fbUrl} />
        </div>
      </div>

      {/* Bottom Editorial Colophon Bar */}
      <FooterLegalBar locale={locale} />
    </footer>
  );
}
