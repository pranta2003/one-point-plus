"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  Clock,
  ExternalLink,
  MapPin,
  MessageSquare,
  Phone,
} from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { getFacebookPageUrl } from "@/lib/facebook";
import { formatPriceTk } from "@/lib/format";
import { BrandLogo } from "@/components/layout/BrandLogo";

export function ContactView() {
  const { locale, settings } = useStore();
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);
  const rawPhone =
    settings.support_phone || settings.contact_phone || "01793725875";
  const digits = rawPhone.replace(/\D/g, "");
  const displayPhone =
    digits === "01793725875" ? "01793-725875" : rawPhone;
  const intlPhone =
    digits.startsWith("01") && digits.length === 11
      ? `+880 ${digits.slice(1, 5)}-${digits.slice(5)}`
      : rawPhone;
  const telHref =
    digits.startsWith("01") && digits.length === 11
      ? `tel:+88${digits}`
      : `tel:${rawPhone}`;

  const faqs = [
    {
      qBn: "নির্ধারিত দামের পণ্য কীভাবে অর্ডার করব?",
      qEn: "How do I order a fixed-price item?",
      aBn: `ওয়েবসাইটে পণ্য বেছে কার্টে যোগ করে চেকআউট সম্পন্ন করুন (ক্যাশ অন ডেলিভারি), অথবা ইন-অ্যাপ মেসেজিংয়ে মেসেজ করুন। ডেলিভারি চার্জ ঢাকার ভিতরে ${formatPriceTk(
        settings.delivery_inside_dhaka_tk,
        "bn"
      )}, বাইরে ${formatPriceTk(settings.delivery_outside_dhaka_tk, "bn")}।`,
      aEn: `Add the item to cart and complete checkout on the website (Cash on Delivery), or message us via In-App Messaging. Delivery is ${formatPriceTk(
        settings.delivery_inside_dhaka_tk,
        "en"
      )} inside Dhaka and ${formatPriceTk(
        settings.delivery_outside_dhaka_tk,
        "en"
      )} outside.`,
    },
    {
      qBn: "“দাম জানতে মেসেজ করুন” লেখা পণ্যের দাম কীভাবে জানব?",
      qEn: "How do I know the price of a “Price by Message” item?",
      aBn: "ইন-অ্যাপ মেসেজিংয়ে পণ্যের নাম, রঙ ও সাইজ জানিয়ে বার্তা পাঠান—আমরা দাম নিশ্চিত করে জানাব, তারপর অর্ডার চূড়ান্ত করুন।",
      aEn: "Send us an In-App message with the product name, colour and size — we will confirm the price, then you can finalise the order.",
    },
    {
      qBn: "ক্যাশ অন ডেলিভারি (COD) মানে কী?",
      qEn: "What does Cash on Delivery (COD) mean?",
      aBn: "আগে কোনো অগ্রিম পেমেন্ট নয়—পণ্য ও পার্সেল হাতে পেয়ে ডেলিভারি ম্যানকে পেমেন্ট করুন। পাঠানোর আগে প্রতিটি পোশাক কোয়ালিটি চেক করা হয়।",
      aEn: "No advance payment — pay the delivery rider when your parcel is in your hands. Every garment is quality-checked before dispatch.",
    },
    {
      qBn: "সাইজ বা রঙ নিয়ে দ্বিধা থাকলে কী করব?",
      qEn: "What if I am unsure about size or colour?",
      aBn: "অর্ডারের আগে ইন-অ্যাপ মেসেজিংয়ে মেসেজ করুন। কোন কাপড় কোন মৌসুমে ভালো তা জানতে আমাদের ফ্যাব্রিক গাইডও পড়তে পারেন।",
      aEn: "Message us via In-App Messaging before ordering. You can also read our Fabric Guide to pick the right cloth for the season.",
    },
  ];

  const messageChecklistBn = [
    "পণ্যের নাম",
    "রঙ ও সাইজ",
    "পরিমাণ",
    "আপনার নাম ও মোবাইল নম্বর",
    "সম্পূর্ণ ঠিকানা ও জেলা",
  ];
  const messageChecklistEn = [
    "Product name",
    "Colour & size",
    "Quantity",
    "Your name & mobile number",
    "Full address & district",
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-6 pt-8 md:pt-10 pb-10 sm:pb-12 space-y-10">
      <div className="border-b border-[var(--color-border)] pb-5 max-w-[68ch]">
        <nav
          aria-label="Breadcrumb"
          className="text-[12px] text-[var(--color-text-muted)] mb-1 flex items-center gap-1.5"
        >
          <Link href="/" className="hover:underline">
            {locale === "bn" ? "হোম" : "Home"}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[var(--color-text)] font-medium">
            {locale === "bn" ? "যোগাযোগ ও অর্ডার হেল্প" : "Contact & Order Help"}
          </span>
        </nav>
        <h1 className="text-[24px] sm:text-[32px] font-bold text-[var(--color-text)]">
          {locale === "bn" ? "যোগাযোগ ও অর্ডার হেল্প" : "Contact & Order Help"}
        </h1>
        <p className="text-[15px] leading-[1.85] text-[var(--color-text-muted)] mt-2">
          {locale === "bn"
            ? "অর্ডার, দাম বা সাইজ নিয়ে যেকোনো প্রশ্নে সবচেয়ে দ্রুত উপায় আমাদের ইন-অ্যাপ মেসেজিংয়ে বার্তা পাঠানো। নিচে সরাসরি সাপোর্ট ও দ্রুত প্রশ্নের উত্তর দেওয়া আছে।"
            : "For any question about ordering, price or sizing, the fastest way is our In-App Messaging support. Direct support and quick answers are below."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-x-8 gap-y-8 items-start">
        <div className="lg:col-span-3 space-y-8">
          <section
            aria-label={
              locale === "bn"
                ? "ডিরেক্ট সাপোর্ট ও ইন-অ্যাপ মেসেজিং"
                : "One Point Plus Direct Support"
            }
            className="bg-[#141414] text-[#F5F1EA] border border-[#242424] rounded-[3px] p-6 sm:p-7 space-y-4"
          >
            <div className="flex flex-wrap items-center gap-3.5">
              <BrandLogo />
              <div>
                <h2 className="text-[18px] font-bold leading-tight text-[#F5F1EA]">
                  {locale === "bn"
                    ? "ডিরেক্ট সাপোর্ট ও ইন-অ্যাপ মেসেজিং"
                    : "One Point Plus Direct Support"}
                </h2>
                <p className="text-[12px] text-[#B5161D] mt-0.5 font-medium">
                  {locale === "bn"
                    ? "সরাসরি টিমের সাথে কথা বলুন · দ্রুত অর্ডার ও সাইজ সহায়তা"
                    : "Direct team chat · Fast order & sizing assistance"}
                </p>
              </div>
            </div>
            <p className="text-[14px] leading-relaxed text-[#F5F1EA]/90 max-w-[60ch]">
              {locale === "bn"
                ? "One Point Plus ইন-অ্যাপ মেসেজিংয়ে বার্তা পাঠান—পণ্যের নাম, রঙ ও সাইজ জানিয়ে দিলেই আমাদের টিম দাম, স্টক ও অর্ডার সম্পর্কে নিশ্চিত করবে।"
                : "Message the One Point Plus team directly in-app — share the product name, colour and size and we will confirm price, stock and your order."}
            </p>
            <ul className="space-y-1.5 text-[13px] text-[#F5F1EA]/90">
              {(locale === "bn" ? messageChecklistBn : messageChecklistEn).map(
                (item, index) => (
                  <li key={item} className="flex items-center gap-2">
                    <ClipboardList
                      className="h-4 w-4 shrink-0 text-[#B5161D]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>
                      {locale === "bn"
                        ? ["১", "২", "৩", "৪", "৫"][index]
                        : index + 1}
                        {". "}
                      {item}
                    </span>
                  </li>
                )
              )}
            </ul>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/messages"
                className="inline-flex items-center justify-center gap-2 h-11 px-5 bg-[#B5161D] text-[#F5F1EA] text-[13px] font-semibold rounded-[2px] hover:bg-[#8F1016] transition-[background-color] duration-150 ease-out"
              >
                <MessageSquare
                  className="h-4 w-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>
                  {locale === "bn"
                    ? "ইন-অ্যাপ মেসেজ করুন"
                    : "Open In-App Messaging"}
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
              <a
                href={fbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 h-11 px-4 border border-[#F5F1EA]/25 text-[#F5F1EA]/85 text-[13px] font-medium rounded-[2px] hover:border-[#B5161D] hover:text-[#B5161D] transition-[border-color,color] duration-150 ease-out"
              >
                <span>
                  {locale === "bn"
                    ? "ফেসবুক পেজ"
                    : "Facebook Page"}
                </span>
                <ExternalLink
                  className="h-3.5 w-3.5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </a>
            </div>
          </section>

          <section
            aria-label={
              locale === "bn" ? "দ্রুত অর্ডার হেল্প" : "Quick Order Help (FAQ)"
            }
          >
            <h2 className="text-[20px] sm:text-[24px] font-bold text-[var(--color-text)] mb-3">
              {locale === "bn" ? "দ্রুত অর্ডার হেল্প" : "Quick Order Help"}
            </h2>
            <div className="divide-y divide-[#B5BDB1] border border-[#B5BDB1] rounded-[3px] bg-[#E8EBE6]">
              {faqs.map((faq) => (
                <div key={faq.qBn} className="px-5 py-4">
                  <h3 className="text-[15px] font-semibold text-[var(--color-text)]">
                    {locale === "bn" ? faq.qBn : faq.qEn}
                  </h3>
                  <p className="text-[14px] leading-relaxed text-[var(--color-text-muted)] mt-1.5 max-w-[68ch]">
                    {locale === "bn" ? faq.aBn : faq.aEn}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3 text-[13px]">
              <Link
                href="/delivery-cod"
                className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-pine)] underline underline-offset-4 hover:opacity-80"
              >
                <span>
                  {locale === "bn" ? "ডেলিভারি ও COD নীতি" : "Delivery & COD Policy"}
                </span>
                <ArrowRight
                  className="h-4 w-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/fabric-guide"
                className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-pine)] underline underline-offset-4 hover:opacity-80"
              >
                <span>
                  {locale === "bn" ? "ফ্যাব্রিক গাইড" : "Fabric Guide"}
                </span>
                <ArrowRight
                  className="h-4 w-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </section>
        </div>

        <aside className="lg:col-span-2 space-y-4">
          <section
            aria-label={
              locale === "bn" ? "সরাসরি যোগাযোগ ও সাপোর্ট" : "Direct Contact Channels"
            }
            className="space-y-3.5"
          >
            <h2 className="text-[15px] font-bold uppercase tracking-[0.06em] text-[#141414]">
              {locale === "bn" ? "সরাসরি যোগাযোগ ও সাপোর্ট" : "Direct Contact Channels"}
            </h2>

            {/* Card 1: Call Hotline */}
            <div className="bg-[#E8EBE6] border border-[#B5BDB1] rounded-[3px] p-5 space-y-3">
              <div className="flex items-start gap-3">
                <Phone
                  className="h-5 w-5 shrink-0 text-[#B5161D] mt-0.5"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#424940]">
                    {locale === "bn" ? "কল হটলাইন" : "Call Hotline"}
                  </p>
                  <p className="text-[20px] font-bold text-[#141414] tabular-nums mt-0.5">
                    {displayPhone}
                  </p>
                  <p className="text-[12.5px] text-[#424940] tabular-nums">
                    {intlPhone}
                  </p>
                </div>
              </div>
              <a
                href={telHref}
                className="inline-flex items-center justify-center gap-2 h-10 w-full px-4 bg-[#141414] text-[#F5F1EA] text-[13px] font-semibold rounded-[2px] hover:bg-[#B5161D] transition-colors"
              >
                <Phone className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                <span>{locale === "bn" ? "কল করুন" : "Call Now"}</span>
              </a>
            </div>

            {/* Card 2: In-App Support Hours */}
            <div className="bg-[#E8EBE6] border border-[#B5BDB1] rounded-[3px] p-5 space-y-3">
              <div className="flex items-start gap-3">
                <Clock
                  className="h-5 w-5 shrink-0 text-[#B5161D] mt-0.5"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#424940]">
                    {locale === "bn" ? "ইন-অ্যাপ সাপোর্ট সময়" : "In-App Support Hours"}
                  </p>
                  <p className="text-[15px] font-bold text-[#141414] mt-0.5">
                    {locale === "bn"
                      ? "প্রতিদিন সকাল ১০টা – রাত ১০টা"
                      : "Daily, 10:00 AM – 10:00 PM"}
                  </p>
                </div>
              </div>
              <Link
                href="/messages"
                className="inline-flex items-center justify-center gap-2 h-10 w-full px-4 border border-[#141414] text-[#141414] text-[13px] font-semibold rounded-[2px] hover:bg-[#141414] hover:text-[#F5F1EA] transition-colors"
              >
                <MessageSquare className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                <span>
                  {locale === "bn" ? "সরাসরি মেসেজ পাঠান" : "Message Support Desk"}
                </span>
              </Link>
            </div>

            {/* Card 3: Service Area */}
            <div className="bg-[#E8EBE6] border border-[#B5BDB1] rounded-[3px] p-5">
              <div className="flex items-start gap-3">
                <MapPin
                  className="h-5 w-5 shrink-0 text-[#B5161D] mt-0.5"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#424940]">
                    {locale === "bn" ? "সার্ভিস এরিয়া" : "Service Area"}
                  </p>
                  <p className="text-[15px] font-bold text-[#141414] mt-0.5">
                    {locale === "bn"
                      ? "অনলাইন ফ্ল্যাগশিপ · ঢাকা, বাংলাদেশ"
                      : "Online Flagship · Dhaka, Bangladesh"}
                  </p>
                  <p className="text-[13px] text-[#424940] mt-1 leading-relaxed">
                    {locale === "bn"
                      ? "সারা দেশে ক্যাশ অন ডেলিভারি (ঢাকা ৮০ টাকা · ঢাকার বাইরে ১২০ টাকা)"
                      : "Nationwide Cash on Delivery (Dhaka 80 Tk · Outside Dhaka 120 Tk)"}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
