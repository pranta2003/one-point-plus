"use client";

import React from "react";
import Link from "next/link";
import { FileText, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { formatPriceTk } from "@/lib/format";

export function TermsView() {
  const { locale, settings } = useStore();

  const sections = [
    {
      titleBn: "১. অর্ডার ও মূল্য নির্ধারণ",
      titleEn: "1. Orders & Pricing",
      bodyBn:
        "One Point Plus-এর সকল পণ্যের মূল্য বাংলাদেশি টাকায় (৳) প্রদর্শিত হয়। ডেলিভারির আগে প্রতিটি পোশাক কোয়ালিটি চেক করা হয়। স্টক বা অপ্রত্যাশিত কারণে কোনো অর্ডার বাতিল হলে কাস্টমারকে দ্রুত জানানো হয়।",
      bodyEn:
        "All product prices on One Point Plus are listed in Bangladeshi Taka (BDT). Every garment undergoes a quality inspection before dispatch. If an item becomes unavailable, we notify the customer promptly.",
    },
    {
      titleBn: "২. ডেলিভারি ও ক্যাশ অন ডেলিভারি (COD)",
      titleEn: "2. Delivery & Cash on Delivery (COD)",
      bodyBn: `সারা বাংলাদেশে হোম ডেলিভারি সুবিধা রয়েছে। সাধারণ ডেলিভারি চার্জ ঢাকার ভিতরে ${formatPriceTk(
        settings.delivery_inside_dhaka_tk,
        "bn"
      )} এবং ঢাকার বাইরে ${formatPriceTk(
        settings.delivery_outside_dhaka_tk,
        "bn"
      )}। বিশেষ ক্যাম্পেইন চলাকালে পাঞ্জাবি অর্ডারে সারা বাংলাদেশে ফ্রি ডেলিভারি প্রযোজ্য।`,
      bodyEn: `We offer nationwide Cash on Delivery across Bangladesh. Standard delivery is ${formatPriceTk(
        settings.delivery_inside_dhaka_tk,
        "en"
      )} inside Dhaka and ${formatPriceTk(
        settings.delivery_outside_dhaka_tk,
        "en"
      )} outside Dhaka. During active campaigns, Panjabi orders qualify for free nationwide delivery.`,
    },
    {
      titleBn: "৩. রিটার্ন ও সাইজ এক্সচেঞ্জ",
      titleEn: "3. Returns & Size Exchange",
      bodyBn:
        "পণ্য হাতে পাওয়ার পর সাইজ বা ত্রুটিজনিত কোনো সমস্যা থাকলে অব্যবহৃত ও ট্যাগসহ অবস্থায় ৪৮ ঘণ্টার মধ্যে আমাদের ইন-অ্যাপ মেসেজিং বা কন্টাক্ট পেজে জানালে দ্রুত এক্সচেঞ্জের ব্যবস্থা করা হয়।",
      bodyEn:
        "If there is a sizing issue or manufacturing defect upon delivery, contact us within 48 hours with the garment unworn and tags intact via In-App Messaging or our Contact page for a prompt exchange.",
    },
    {
      titleBn: "৪. অ্যাকাউন্ট ও ন্যায্য ব্যবহার",
      titleEn: "4. Accounts & Fair Use",
      bodyBn:
        "অর্ডার করার জন্য সঠিক মোবাইল নম্বর ও ডেলিভারি ঠিকানা প্রদান করা গ্রাহকের দায়িত্ব। ভুয়া অর্ডার বা সিস্টেমের অপব্যবহার প্রতিরোধে One Point Plus যেকোনো সন্দেহজনক অর্ডার যাচাই বা বাতিল করার অধিকার সংরক্ষণ করে।",
      bodyEn:
        "Customers are responsible for providing an accurate mobile number and delivery address. To prevent fraudulent orders or abuse, One Point Plus reserves the right to verify or cancel suspicious orders.",
    },
  ];

  return (
    <div className="bg-[#FFFBF4] text-[#141414]">
      <div className="mx-auto max-w-[920px] px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-[12.5px] text-[#574D43] flex items-center gap-1.5"
        >
          <Link href="/" className="hover:text-[#0F4C4B] hover:underline">
            {locale === "bn" ? "হোম" : "Home"}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#16221F] font-medium">
            {locale === "bn" ? "শর্তাবলী" : "Terms of Service"}
          </span>
        </nav>

        {/* Header */}
        <header className="border-b border-[#D8CEBD] pb-6 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#0F4C4B] text-[#FFFBF4] text-[11px] font-bold uppercase tracking-[0.08em] rounded-[2px]">
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {locale === "bn" ? "সেবার শর্তাবলী" : "Store Terms"}
            </span>
          </span>
          <h1 className="text-[28px] sm:text-[36px] font-bold text-[#16221F] tracking-[-0.015em] leading-tight">
            {locale === "bn"
              ? "শর্তাবলী — One Point Plus"
              : "Terms of Service — One Point Plus"}
          </h1>
          <p className="text-[14px] text-[#574D43] leading-relaxed">
            {locale === "bn"
              ? "ঢাকা, বাংলাদেশ · সর্বশেষ হালনাগাদ: ২০২৭"
              : "Dhaka, Bangladesh · Last updated: 2027"}
          </p>
        </header>

        {/* Terms Sections */}
        <div className="space-y-5">
          {sections.map((section) => (
            <section
              key={section.titleEn}
              className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-[4px] p-5 sm:p-6 space-y-2"
            >
              <h2 className="text-[17px] sm:text-[18px] font-bold text-[#16221F]">
                {locale === "bn" ? section.titleBn : section.titleEn}
              </h2>
              <p className="text-[14.5px] leading-relaxed text-[#403830]">
                {locale === "bn" ? section.bodyBn : section.bodyEn}
              </p>
            </section>
          ))}
        </div>

        {/* Delivery & Help CTA */}
        <div className="bg-[#FFF3E6] border border-[#D8CEBD] rounded-[4px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-[15.5px] font-bold text-[#16221F]">
              {locale === "bn"
                ? "ডেলিভারি বা এক্সচেঞ্জ সম্পর্কে আরও জানতে চান?"
                : "Need more details on delivery or exchanges?"}
            </h2>
            <p className="text-[13.5px] text-[#574D43]">
              {locale === "bn"
                ? "আমাদের ডেলিভারি ও ক্যাশ অন ডেলিভারি গাইড দেখুন।"
                : "Review our nationwide Delivery & Cash on Delivery guide."}
            </p>
          </div>
          <Link
            href="/delivery-cod"
            className="inline-flex items-center justify-center gap-2 h-10 px-5 bg-[#16221F] hover:bg-[#0F4C4B] text-[#FFFFFF] text-[13.5px] font-semibold rounded-[2px] shrink-0 transition-colors"
          >
            <span>
              {locale === "bn" ? "ডেলিভারি গাইড" : "Delivery & COD Guide"}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
