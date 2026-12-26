"use client";

import React from "react";
import Link from "next/link";
import { Clock, Mail, MessageSquare, Phone } from "lucide-react";
import type { SiteSettings } from "@/types";
import { BrandLogo } from "../BrandLogo";

interface FooterBrandColumnProps {
  locale: "bn" | "en";
  settings: SiteSettings;
  fbUrl: string;
}

export function FooterBrandColumn({
  locale,
  settings,
  fbUrl,
}: FooterBrandColumnProps) {
  const phone = settings.support_phone || settings.contact_phone;
  const email = settings.support_email;

  return (
    <div className="space-y-4">
      <Link href="/" className="inline-block">
        <BrandLogo />
      </Link>

      <p className="text-[13.5px] leading-relaxed text-[#C4CEC8] max-w-[34ch]">
        {locale === "bn"
          ? "আধুনিক পুরুষ ও শিশুদের পরিচ্ছন্ন, আরামদায়ক পোশাকের বিশ্বস্ত বাংলাদেশি ক্লথিং হাউস — নিখুঁত সেলাই, নির্ভরযোগ্য ফ্যাব্রিক ও সারা দেশে ক্যাশ অন ডেলিভারি।"
          : "A Bangladeshi menswear & kidswear label built on crisp tailoring, honest fabrics, and dependable nationwide Cash on Delivery."}
      </p>

      {/* Contact Block */}
      <div className="space-y-1.5 pt-1 text-[12.5px] text-[#B3C0BA]">
        {phone ? (
          <a
            href={`tel:${phone}`}
            className="flex items-center gap-2 hover:text-[#E2C15A] transition-colors"
          >
            <Phone className="h-3.5 w-3.5 text-[#E2C15A] shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span className="tabular-nums">{phone}</span>
          </a>
        ) : (
          <Link
            href="/contact"
            className="flex items-center gap-2 hover:text-[#E2C15A] transition-colors"
          >
            <Phone className="h-3.5 w-3.5 text-[#E2C15A] shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>
              {locale === "bn" ? "অর্ডার ও কাস্টমার হেল্প ডেস্ক" : "Order & Customer Support Desk"}
            </span>
          </Link>
        )}

        {email ? (
          <a
            href={`mailto:${email}`}
            className="flex items-center gap-2 hover:text-[#E2C15A] transition-colors"
          >
            <Mail className="h-3.5 w-3.5 text-[#E2C15A] shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>{email}</span>
          </a>
        ) : (
          <Link
            href="/messages"
            className="flex items-center gap-2 hover:text-[#E2C15A] transition-colors"
          >
            <Mail className="h-3.5 w-3.5 text-[#E2C15A] shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>
              {locale === "bn" ? "ইন-অ্যাপ সাপোর্ট মেসেজ" : "In-App Support Messages"}
            </span>
          </Link>
        )}

        <p className="flex items-center gap-2 text-[#9EABA5]">
          <Clock className="h-3.5 w-3.5 text-[#E2C15A] shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>
            {locale === "bn"
              ? "সাপোর্ট সময়: সকাল ১০টা – রাত ১০টা (প্রতিদিন)"
              : "Support Hours: 10:00 AM – 10:00 PM (Daily)"}
          </span>
        </p>
      </div>

      {/* Refined Circular/Hairline Social Icons */}
      <div className="flex items-center gap-2.5 pt-2">
        <a
          href={fbUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Facebook"
          title="Facebook"
          className="h-9 w-9 rounded-full border border-[#23342E] bg-[#1D2B27] inline-flex items-center justify-center text-[#FAF7F2] hover:border-[#E2C15A] hover:text-[#E2C15A] transition-colors duration-150"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"
            />
          </svg>
        </a>

        <a
          href="https://instagram.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          title="Instagram"
          className="h-9 w-9 rounded-full border border-[#23342E] bg-[#1D2B27] inline-flex items-center justify-center text-[#FAF7F2] hover:border-[#E2C15A] hover:text-[#E2C15A] transition-colors duration-150"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
            aria-hidden="true"
          >
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"
            />
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
          </svg>
        </a>

        <Link
          href="/messages"
          aria-label={locale === "bn" ? "ইন-অ্যাপ মেসেজ" : "In-App Messages"}
          title={locale === "bn" ? "ইন-অ্যাপ মেসেজ" : "In-App Messages"}
          className="h-9 w-9 rounded-full border border-[#23342E] bg-[#1D2B27] inline-flex items-center justify-center text-[#FAF7F2] hover:border-[#E2C15A] hover:text-[#E2C15A] transition-colors duration-150"
        >
          <MessageSquare className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
