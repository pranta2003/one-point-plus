"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import {
  getFacebookPageUrl,
  getMessengerInboxUrl,
} from "@/lib/facebook";
import { formatPriceTk } from "@/lib/format";
import { BrandLogo } from "@/components/layout/BrandLogo";

interface ContactChannel {
  key: "phone" | "whatsapp" | "address";
  icon: typeof Phone;
  labelBn: string;
  labelEn: string;
  value: string | null;
}

export function ContactView() {
  const { locale, settings } = useStore();
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);
  const messengerUrl = getMessengerInboxUrl(settings.facebook_page_id);

  const channels: ContactChannel[] = [
    {
      key: "phone",
      icon: Phone,
      labelBn: "ফোন নম্বর",
      labelEn: "Phone Number",
      value: settings.contact_phone,
    },
    {
      key: "whatsapp",
      icon: MessageCircle,
      labelBn: "হোয়াটসঅ্যাপ নম্বর",
      labelEn: "WhatsApp Number",
      value: settings.whatsapp_number,
    },
    {
      key: "address",
      icon: MapPin,
      labelBn: "আউটলেটের ঠিকানা",
      labelEn: "Outlet Address",
      value: settings.shop_address,
    },
  ];

  const faqs = [
    {
      qBn: "নির্ধারিত দামের পণ্য কীভাবে অর্ডার করব?",
      qEn: "How do I order a fixed-price item?",
      aBn: `ওয়েবসাইটে পণ্য বেছে কার্টে যোগ করে চেকআউট সম্পন্ন করুন (ক্যাশ অন ডেলিভারি), অথবা ফেসবুক ইনবক্সে মেসেজ করুন। ডেলিভারি চার্জ ঢাকার ভিতরে ${formatPriceTk(
        settings.delivery_inside_dhaka_tk,
        "bn"
      )}, বাইরে ${formatPriceTk(settings.delivery_outside_dhaka_tk, "bn")}।`,
      aEn: `Add the item to cart and complete checkout on the website (Cash on Delivery), or message us on Facebook Inbox. Delivery is ${formatPriceTk(
        settings.delivery_inside_dhaka_tk,
        "en"
      )} inside Dhaka and ${formatPriceTk(
        settings.delivery_outside_dhaka_tk,
        "en"
      )} outside.`,
    },
    {
      qBn: "“ইনবক্সে দাম জানুন” লেখা পণ্যের দাম কীভাবে জানব?",
      qEn: "How do I know the price of a “Price by Inbox” item?",
      aBn: "ফেসবুক ইনবক্সে পণ্যের নাম, রঙ ও সাইজ জানিয়ে মেসেজ পাঠান—আমরা দাম নিশ্চিত করে জানাব, তারপর অর্ডার চূড়ান্ত করুন।",
      aEn: "Send us a Facebook Inbox message with the product name, colour and size — we will confirm the price, then you can finalise the order.",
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
      aBn: "অর্ডারের আগে ফেসবুক ইনবক্সে মেসেজ করুন। কোন কাপড় কোন মৌসুমে ভালো তা জানতে আমাদের ফ্যাব্রিক গাইডও পড়তে পারেন।",
      aEn: "Message us on Facebook Inbox before ordering. You can also read our Fabric Guide to pick the right cloth for the season.",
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
    <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-6 sm:py-8 space-y-10">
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
            ? "অর্ডার, দাম বা সাইজ নিয়ে যেকোনো প্রশ্নে সবচেয়ে দ্রুত উপায় ফেসবুক ইনবক্সে মেসেজ করা। নিচে আমাদের অফিসিয়াল পেজ ও দ্রুত প্রশ্নের উত্তর দেওয়া আছে।"
            : "For any question about ordering, price or sizing, the fastest way is a Facebook Inbox message. Our official page and quick answers are below."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-x-8 gap-y-8 items-start">
        <div className="lg:col-span-3 space-y-8">
          <section
            aria-label={
              locale === "bn"
                ? "ফেসবুক ইনবক্সে অর্ডার"
                : "Order via Facebook Inbox"
            }
            className="bg-[var(--color-pine)] text-[var(--color-primary-contrast)] p-6 sm:p-7 space-y-4"
          >
            <div className="flex items-center gap-3">
              <span className="bg-[var(--color-primary-contrast)] text-[var(--color-pine)] px-2 py-1 inline-flex">
                <BrandLogo />
              </span>
              <div>
                <h2 className="text-[18px] font-bold leading-tight">
                  {locale === "bn"
                    ? "Order via Facebook Inbox"
                    : "Order via Facebook Inbox"}
                </h2>
                <p className="text-[12px] opacity-80 mt-0.5">
                  {locale === "bn" ? "Facebook Page ID:" : "Facebook Page ID:"}{" "}
                  <span className="font-brand tabular-nums">
                    {settings.facebook_page_id}
                  </span>
                </p>
              </div>
            </div>
            <p className="text-[14px] leading-relaxed opacity-90 max-w-[60ch]">
              {locale === "bn"
                ? "One Point Plus এর অফিসিয়াল ফেসবুক পেজে ইনবক্স করুন—পণ্যের নাম, রঙ ও সাইজ জানিয়ে দিলেই আমরা দাম ও অর্ডার সম্পর্কে নিশ্চিত করব।"
                : "Message the official One Point Plus Facebook Page — share the product name, colour and size and we will confirm the price and your order."}
            </p>
            <ul className="space-y-1.5 text-[13px]">
              {(locale === "bn" ? messageChecklistBn : messageChecklistEn).map(
                (item, index) => (
                  <li key={item} className="flex items-center gap-2">
                    <ClipboardList
                      className="h-4 w-4 shrink-0 opacity-80"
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
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-11 px-5 bg-[var(--color-fb)] text-[var(--color-primary-contrast)] text-[13px] font-semibold rounded-[var(--radius-sm)] hover:opacity-95 transition-[opacity] duration-150 ease-out"
              >
                <MessageCircle
                  className="h-4 w-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>
                  {locale === "bn"
                    ? "মেসেঞ্জারে মেসেজ করুন"
                    : "Message on Messenger"}
                </span>
                <ExternalLink
                  className="h-3.5 w-3.5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </a>
              <a
                href={fbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-11 px-5 bg-[var(--color-primary-contrast)] text-[var(--color-pine)] text-[13px] font-semibold rounded-[var(--radius-sm)] hover:opacity-90 transition-[opacity] duration-150 ease-out"
              >
                <span>
                  {locale === "bn"
                    ? "ফেসবুক পেজ দেখুন"
                    : "Visit Facebook Page"}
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
            <div className="divide-y divide-[var(--color-border)] border border-[var(--color-border)] bg-[var(--color-bg)]">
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

        <aside className="lg:col-span-2 space-y-5">
          <section
            aria-label={
              locale === "bn" ? "অন্যান্য যোগাযোগ মাধ্যম" : "Other Contact Channels"
            }
            className="space-y-3"
          >
            <h2 className="text-[15px] font-bold text-[var(--color-text)]">
              {locale === "bn" ? "অন্যান্য যোগাযোগ মাধ্যম" : "Other Contact Channels"}
            </h2>
            {channels.map((channel) => {
              const Icon = channel.icon;
              const label = locale === "bn" ? channel.labelBn : channel.labelEn;
              if (channel.value) {
                const href =
                  channel.key === "address"
                    ? undefined
                    : channel.key === "phone"
                      ? `tel:${channel.value.replace(/[\s-]/g, "")}`
                      : `https://wa.me/${channel.value.replace(/[^0-9]/g, "")}`;
                const inner = (
                  <>
                    <Icon
                      className="h-5 w-5 shrink-0 text-[var(--color-pine)] mt-0.5"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>
                      <span className="block text-[13px] font-semibold text-[var(--color-text-muted)]">
                        {label}
                      </span>
                      <span className="block text-[15px] font-semibold text-[var(--color-text)] mt-0.5 break-words">
                        {channel.value}
                      </span>
                    </span>
                  </>
                );
                return href ? (
                  <a
                    key={channel.key}
                    href={href}
                    {...(href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="border border-[var(--color-border)] bg-[var(--color-bg)] p-4 flex gap-3 hover:border-[var(--color-pine)] transition-[border-color] duration-150 ease-out"
                  >
                    {inner}
                  </a>
                ) : (
                  <div
                    key={channel.key}
                    className="border border-[var(--color-border)] bg-[var(--color-bg)] p-4 flex gap-3"
                  >
                    {inner}
                  </div>
                );
              }
              return (
                <div
                  key={channel.key}
                  role="note"
                  className="border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface)] p-4 flex gap-3"
                >
                  <Icon
                    className="h-5 w-5 shrink-0 text-[var(--color-text-muted)] mt-0.5"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>
                    <span className="block text-[13px] font-semibold text-[var(--color-text)]">
                      {label}{" "}
                      <span className="inline-block align-middle px-2 py-0.5 ml-1 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[11px] font-bold tracking-wide">
                        TBD
                      </span>
                    </span>
                    <span className="block text-[13px] text-[var(--color-text-muted)] mt-1 leading-relaxed">
                      {locale === "bn"
                        ? "এই তথ্য এখনো প্রকাশ হয়নি—শীঘ্রই জানানো হবে। আপাতত ফেসবুক ইনবক্সে মেসেজ করুন।"
                        : "Not published yet — coming soon (TBD). For now, please use Facebook Inbox."}
                    </span>
                  </span>
                </div>
              );
            })}
          </section>
        </aside>
      </div>
    </div>
  );
}
