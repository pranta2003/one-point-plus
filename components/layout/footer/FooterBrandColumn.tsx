"use client";

import React from "react";
import Link from "next/link";
import type { SiteSettings } from "@/types";

interface FooterBrandColumnProps {
  locale: "bn" | "en";
  settings: SiteSettings;
}

export function FooterBrandColumn({
  locale,
  settings,
}: FooterBrandColumnProps) {
  const phone = settings.support_phone || settings.contact_phone;
  const email = settings.support_email;

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Link
          href="/"
          className="inline-block font-brand text-[22px] sm:text-[26px] font-bold uppercase tracking-[0.14em] text-[#16221F] hover:text-[#8B3A2B] transition-colors duration-150"
        >
          ONE POINT PLUS
        </Link>
        <p className="text-[13.5px] leading-relaxed text-[#4E554F]">
          {locale === "bn"
            ? "ঢাকা · পুরুষ, শীতকালীন ও শিশুর পোশাক"
            : "Dhaka · Menswear, Winter & Baby Apparel"}
        </p>
      </div>

      <div className="pt-1 space-y-1.5 text-[13px] text-[#4E554F]">
        <p>
          {locale === "bn"
            ? "সাপোর্ট সময়: প্রতিদিন সকাল ১০টা – রাত ১০টা"
            : "Support Hours: Daily 10 AM – 10 PM"}
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Link
            href="/messages"
            className="text-[#16221F] underline decoration-[#16221F]/35 underline-offset-4 hover:text-[#8B3A2B] hover:decoration-[#8B3A2B] transition-colors duration-150"
          >
            {locale === "bn" ? "সরাসরি সাপোর্ট" : "Direct Support"}
          </Link>
          {phone && (
            <a
              href={`tel:${phone}`}
              className="text-[#16221F] underline decoration-[#16221F]/35 underline-offset-4 hover:text-[#8B3A2B] hover:decoration-[#8B3A2B] transition-colors duration-150 tabular-nums"
            >
              {phone}
            </a>
          )}
          {email && (
            <a
              href={`mailto:${email}`}
              className="text-[#16221F] underline decoration-[#16221F]/35 underline-offset-4 hover:text-[#8B3A2B] hover:decoration-[#8B3A2B] transition-colors duration-150"
            >
              {email}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
