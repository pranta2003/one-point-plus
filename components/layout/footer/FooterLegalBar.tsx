"use client";

import React from "react";

interface FooterLegalBarProps {
  locale: "bn" | "en";
}

const PAYMENT_METHODS = [
  "bKash",
  "Nagad",
  "Rocket",
  "SSLCommerz",
  "Visa",
  "Mastercard",
  "COD",
] as const;

export function FooterLegalBar({ locale }: FooterLegalBarProps) {
  return (
    <div className="border-t border-[#CEC4B0]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-6 pb-24 lg:py-6 lg:pr-28 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <p className="text-[12.5px] text-[#4E554F] leading-relaxed">
          {locale === "bn"
            ? "© ২০২৬ One Point Plus · ক্যাশ অন ডেলিভারি · ঢাকা ৮০ টাকা · ঢাকার বাইরে ১২০ টাকা"
            : "© 2026 One Point Plus · Cash on Delivery · Dhaka 80 Tk · Outside Dhaka 120 Tk"}
        </p>

        <div
          className="flex flex-wrap items-center gap-1.5"
          aria-label={locale === "bn" ? "পেমেন্ট মাধ্যমসমূহ" : "Accepted payment methods"}
        >
          {PAYMENT_METHODS.map((method) => (
            <span
              key={method}
              className="border border-[#16221F]/25 text-[#16221F]/80 bg-transparent text-[11px] tracking-[0.06em] uppercase px-2.5 py-1 rounded-[2px] font-brand leading-none"
            >
              {method}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
