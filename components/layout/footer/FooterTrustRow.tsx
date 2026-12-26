"use client";

import React from "react";
import { Headset, RefreshCw, ShieldCheck, Truck } from "lucide-react";

interface FooterTrustRowProps {
  locale: "bn" | "en";
}

const TRUST_PILLARS = [
  {
    key: "cod",
    icon: Truck,
    title_bn: "সারা দেশে ক্যাশ অন ডেলিভারি",
    title_en: "Nationwide Cash on Delivery",
    sub_bn: "পণ্য হাতে পেয়ে যাচাই করে মূল্য পরিশোধ",
    sub_en: "Inspect at your doorstep before paying",
  },
  {
    key: "qc",
    icon: ShieldCheck,
    title_bn: "পাঠানোর আগে কোয়ালিটি চেক",
    title_en: "Quality Checked Before Dispatch",
    sub_bn: "প্রতিটি পোশাকের সেলাই ও ফ্যাব্রিক যাচাই",
    sub_en: "Every garment inspected for stitch & fabric",
  },
  {
    key: "exchange",
    icon: RefreshCw,
    title_bn: "৭ দিনে সহজ সাইজ এক্সচেঞ্জ",
    title_en: "7-Day Easy Size Exchange",
    sub_bn: "ফিট না হলে ঝামেলাহীন পরিবর্তনের সুবিধা",
    sub_en: "Hassle-free size swap if fit isn't right",
  },
  {
    key: "support",
    icon: Headset,
    title_bn: "সরাসরি সাপোর্ট ডেস্ক",
    title_en: "Direct Support Desk",
    sub_bn: "সকাল ১০টা – রাত ১০টা ইন-অ্যাপ সহায়তা",
    sub_en: "In-app & order assistance 10 AM – 10 PM",
  },
] as const;

export function FooterTrustRow({ locale }: FooterTrustRowProps) {
  return (
    <div className="border-b border-[#23342E] bg-[#131E1B]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {TRUST_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.key}
                className="flex items-start gap-3 text-left"
              >
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-[#23342E] bg-[#16221F] text-[#217C76]">
                  <Icon className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-[12.5px] font-semibold text-[#FAF7F2] leading-snug ${
                      locale === "en" ? "tracking-[0.01em] font-brand" : ""
                    }`}
                  >
                    {locale === "bn" ? pillar.title_bn : pillar.title_en}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[#9EABA5] leading-snug">
                    {locale === "bn" ? pillar.sub_bn : pillar.sub_en}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
