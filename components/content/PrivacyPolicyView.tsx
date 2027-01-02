"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreProvider";

export function PrivacyPolicyView() {
  const { locale } = useStore();

  const sections = [
    {
      titleBn: "১. আমরা কী তথ্য সংগ্রহ করি",
      titleEn: "1. Information We Collect",
      bodyBn:
        "অর্ডার প্রসেস, ডেলিভারি নিশ্চিতকরণ ও কাস্টমার সাপোর্টের জন্য আমরা আপনার নাম, মোবাইল নম্বর, ইমেইল ঠিকানা, ডেলিভারি ঠিকানা এবং অর্ডার ইতিহাস সংগ্রহ করি। Google দিয়ে সাইন-ইন করলে কেবল আপনার নাম, ইমেইল ও প্রোফাইল ছবি সংগ্রহ করা হয়।",
      bodyEn:
        "To process orders, arrange delivery, and provide support, we collect your name, Bangladeshi mobile number, email address, delivery address, and order history. When signing in with Google, we receive only your name, email address, and profile photo.",
    },
    {
      titleBn: "২. তথ্যের ব্যবহার",
      titleEn: "2. How We Use Your Data",
      bodyBn:
        "আপনার তথ্য শুধুমাত্র পণ্য ডেলিভারি, ক্যাশ অন ডেলিভারি বা ডিজিটাল পেমেন্ট যাচাই, সাইজ এক্সচেঞ্জ সহায়তা এবং আপনার অনুমতি সাপেক্ষে নতুন কালেকশনের আপডেট জানানোর কাজে ব্যবহৃত হয়। আমরা কখনোই গ্রাহকের ব্যক্তিগত তথ্য তৃতীয় পক্ষের কাছে বিক্রি করি না।",
      bodyEn:
        "Your information is used strictly to fulfill deliveries across Bangladesh, verify Cash on Delivery or digital payments, assist with size exchanges, and send collection updates only if you opt in. We never sell customer personal data to third parties.",
    },
    {
      titleBn: "৩. কুকি ও সেশন নিরাপত্তা",
      titleEn: "3. Cookies & Session Security",
      bodyBn:
        "শপিং ব্যাগ, লগইন সেশন এবং ভাষা পছন্দ সংরক্ষণের জন্য প্রয়োজনীয় কুকি ও ব্রাউজার স্টোরেজ ব্যবহার করা হয়। আপনি যেকোনো সময় ফুটারের 'কুকি পছন্দসমূহ' থেকে আপনার সম্মতি পরিবর্তন করতে পারবেন।",
      bodyEn:
        "We use essential cookies and browser storage to keep your shopping bag, login session, and language preference working reliably. You can update your cookie preferences at any time from the footer.",
    },
    {
      titleBn: "৪. তথ্য সুরক্ষা ও আপনার অধিকার",
      titleEn: "4. Data Protection & Your Rights",
      bodyBn:
        "আপনার অ্যাকাউন্টের পাসওয়ার্ড এনক্রিপ্টেড অবস্থায় সংরক্ষিত থাকে। আপনি যেকোনো সময় আপনার প্রোফাইল তথ্য হালনাগাদ করতে বা অ্যাকাউন্টের তথ্য মুছে ফেলার অনুরোধ করতে আমাদের ইন-অ্যাপ মেসেজিং অথবা কন্টাক্ট পেজে যোগাযোগ করতে পারেন।",
      bodyEn:
        "Account passwords are stored using industry-standard hashing and sessions are protected with signed tokens. You may update your profile details or request deletion of your account data anytime through our In-App Messaging or Contact page.",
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
            {locale === "bn" ? "প্রাইভেসি পলিসি" : "Privacy Policy"}
          </span>
        </nav>

        {/* Header */}
        <header className="border-b border-[#D8CEBD] pb-6 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#0F4C4B] text-[#FFFBF4] text-[11px] font-bold uppercase tracking-[0.08em] rounded-[2px]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {locale === "bn" ? "গ্রাহক গোপনীয়তা নীতিমালা" : "Customer Privacy"}
            </span>
          </span>
          <h1 className="text-[28px] sm:text-[36px] font-bold text-[#16221F] tracking-[-0.015em] leading-tight">
            {locale === "bn"
              ? "প্রাইভেসি পলিসি — One Point Plus"
              : "Privacy Policy — One Point Plus"}
          </h1>
          <p className="text-[14px] text-[#574D43] leading-relaxed">
            {locale === "bn"
              ? "ঢাকা, বাংলাদেশ · সর্বশেষ হালনাগাদ: ২০২৭"
              : "Dhaka, Bangladesh · Last updated: 2027"}
          </p>
        </header>

        {/* Policy Sections */}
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

        {/* Contact CTA */}
        <div className="bg-[#FFF3E6] border border-[#D8CEBD] rounded-[4px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-[15.5px] font-bold text-[#16221F]">
              {locale === "bn"
                ? "প্রাইভেসি নিয়ে কোনো প্রশ্ন আছে?"
                : "Questions about your privacy?"}
            </h2>
            <p className="text-[13.5px] text-[#574D43]">
              {locale === "bn"
                ? "One Point Plus (ঢাকা, বাংলাদেশ) টিমের সাথে সরাসরি যোগাযোগ করুন।"
                : "Reach out directly to the One Point Plus team in Dhaka, Bangladesh."}
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2 h-10 px-5 bg-[#16221F] hover:bg-[#0F4C4B] text-[#FFFFFF] text-[13.5px] font-semibold rounded-[2px] shrink-0 transition-colors"
          >
            <span>{locale === "bn" ? "যোগাযোগ করুন" : "Contact Us"}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
