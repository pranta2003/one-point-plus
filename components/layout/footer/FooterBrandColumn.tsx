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
  const rawPhone =
    settings.support_phone || settings.contact_phone || "01793725875";
  const digits = rawPhone.replace(/\D/g, "");
  const displayPhone =
    digits === "01793725875" ? "01793-725875" : rawPhone;
  const telHref =
    digits.startsWith("01") && digits.length === 11
      ? `tel:+88${digits}`
      : `tel:${rawPhone}`;
  const email = settings.support_email;

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <p
          className={`text-[12px] font-bold uppercase tracking-[0.12em] text-[#424940] ${
            locale === "en" ? "font-brand" : ""
          }`}
        >
          {locale === "bn" ? "সরাসরি কল ডেস্ক" : "Direct Call Desk"}
        </p>
        <a
          href={telHref}
          className="inline-block font-display text-[28px] sm:text-[32px] font-bold tracking-[0.02em] text-[#141414] hover:text-[#B5161D] transition-colors duration-150 tabular-nums"
        >
          {displayPhone}
        </a>
      </div>

      <div className="space-y-2 text-[15px] text-[#2A3029]">
        <p>
          {locale === "bn"
            ? "সাপোর্ট সময়: প্রতিদিন সকাল ১০টা – রাত ১০টা"
            : "Support Hours: Daily 10 AM – 10 PM"}
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-0.5">
          <Link
            href="/messages"
            className="font-semibold text-[#141414] underline decoration-[#141414]/40 underline-offset-4 hover:text-[#B5161D] hover:decoration-[#B5161D] transition-colors duration-150"
          >
            {locale === "bn" ? "সরাসরি মেসেজ" : "Direct Messages"}
          </Link>
          {email && (
            <a
              href={`mailto:${email}`}
              className="text-[#2A3029] underline decoration-[#141414]/30 underline-offset-4 hover:text-[#B5161D] hover:decoration-[#B5161D] transition-colors duration-150"
            >
              {email}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
