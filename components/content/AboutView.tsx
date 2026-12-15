"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { getFacebookPageUrl } from "@/lib/facebook";
import { formatPriceTk } from "@/lib/format";
import { BrandLogo } from "@/components/layout/BrandLogo";

export function AboutView() {
  const { locale, settings } = useStore();
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);

  const qualitySteps = [
    {
      titleBn: "অর্ডার নিশ্চিত করা",
      titleEn: "Order confirmed",
      bodyBn:
        "ওয়েবসাইট থেকে COD অর্ডার অথবা ফেসবুক ইনবক্সে পণ্য, রঙ ও সাইজ জানিয়ে সহজে অর্ডার করুন।",
      bodyEn:
        "Order easily from the website with COD, or message the product, colour and size on Facebook Inbox.",
    },
    {
      titleBn: "ডেলিভারির আগে কোয়ালিটি চেক",
      titleEn: "Quality check before dispatch",
      bodyBn:
        "পাঠানোর আগে প্রতিটি পোশাক হাতে ধরে কোয়ালিটি চেক করা হয়, যাতে ভালো মানের পোশাকই আপনার কাছে যায়।",
      bodyEn:
        "Every garment is checked by hand before dispatch, so only good-quality clothing reaches you.",
    },
    {
      titleBn: "স্বচ্ছ ডেলিভারি চার্জ",
      titleEn: "Transparent delivery charge",
      bodyBn: `ঢাকার ভিতরে ${formatPriceTk(
        settings.delivery_inside_dhaka_tk,
        "bn"
      )} · ঢাকার বাইরে ${formatPriceTk(
        settings.delivery_outside_dhaka_tk,
        "bn"
      )}। কোনো লুকানো চার্জ নেই।`,
      bodyEn: `Inside Dhaka ${formatPriceTk(
        settings.delivery_inside_dhaka_tk,
        "en"
      )} · Outside Dhaka ${formatPriceTk(
        settings.delivery_outside_dhaka_tk,
        "en"
      )}. No hidden charges.`,
    },
    {
      titleBn: "পণ্য হাতে পেয়ে পেমেন্ট",
      titleEn: "Pay when you receive the item",
      bodyBn:
        "সারা দেশে ক্যাশ অন ডেলিভারি—পণ্য হাতে পেয়ে ডেলিভারি ম্যানকে পেমেন্ট করুন।",
      bodyEn:
        "Cash on Delivery nationwide — pay the delivery rider when your parcel reaches your hands.",
    },
  ];

  const collectionLinks = [
    {
      href: "/shop/winter-collection",
      labelBn: "উইন্টার কালেকশন",
      labelEn: "Winter Collection",
      noteBn: "হুডি, জ্যাকেট, সোয়েটশার্ট ও উল সোয়েটার",
      noteEn: "Hoodies, jackets, sweatshirts & wool sweaters",
    },
    {
      href: "/shop/polo-t-shirts",
      labelBn: "পোলো টি-শার্ট",
      labelEn: "Polo T-Shirts",
      noteBn: "পিকে ও লিনেন পোলো",
      noteEn: "Pique & linen polos",
    },
    {
      href: "/shop/t-shirts",
      labelBn: "ক্যাজুয়াল টি-শার্ট",
      labelEn: "Casual T-Shirts",
      noteBn: "প্রতিদিনের আরামদায়ক কটন টি-শার্ট",
      noteEn: "Comfortable everyday cotton tees",
    },
    {
      href: "/shop/formal-shirts",
      labelBn: "ফর্মাল ও সিল্ক শার্ট",
      labelEn: "Formal & Silk Shirts",
      noteBn: "অফিস ও উৎসবের লুক",
      noteEn: "Office & festive looks",
    },
    {
      href: "/shop/babys-clothing",
      labelBn: "বেবি ক্লথিং",
      labelEn: "Baby's Clothing",
      noteBn: "শিশুদের জন্য নরম কটন সেট",
      noteEn: "Soft cotton sets for little ones",
    },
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
            {locale === "bn" ? "আমাদের সম্পর্কে" : "About Us"}
          </span>
        </nav>
        <h1 className="text-[24px] sm:text-[32px] font-bold text-[var(--color-text)]">
          {locale === "bn"
            ? "One Point Plus সম্পর্কে"
            : "About One Point Plus"}
        </h1>
        <p className="text-[16px] leading-[1.85] text-[var(--color-text)] mt-3 whitespace-pre-line">
          {locale === "bn"
            ? "নতুন পেজ, নতুন শুরু, কিন্তু আমাদের প্রতিশ্রুতি একটাই: ভালো মানের পোশাক, সঠিক দামে, নিশ্চিন্তে কেনাকাটা।"
            : "A new page, a new beginning — but one promise stays: good-quality clothing at the right price, with worry-free shopping."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-x-8 gap-y-8 items-start">
        <article className="lg:col-span-3 space-y-4 max-w-[68ch]">
          <h2 className="text-[20px] sm:text-[24px] font-bold text-[var(--color-text)]">
            {locale === "bn" ? "আমাদের গল্প" : "Our Story"}
          </h2>
          <p className="text-[15px] leading-[1.85] text-[var(--color-text-muted)]">
            {locale === "bn"
              ? "One Point Plus বাংলাদেশের একটি অনলাইন পোশাক ব্র্যান্ড। আমরা বিশ্বাস করি, ভালো পোশাক মানেই বাড়তি দাম নয়—সঠিক কাপড়, সঠিক ফিট আর সৎ দামেই সম্ভব প্রতিদিনের আত্মবিশ্বাসী লুক। তাই আমাদের প্রতিটি কালেকশন—উইন্টার হুডি ও জ্যাকেট থেকে পোলো টি-শার্ট, ক্যাজুয়াল টি-শার্ট, ফর্মাল শার্ট আর বেবি ক্লথিং—বেছে নেওয়া হয় আরাম ও মানের কথা ভেবে।"
              : "One Point Plus is an online clothing brand from Bangladesh. We believe good clothing should not mean a bigger price tag — the right fabric, the right fit, and an honest price are enough for everyday confidence. Every collection, from winter hoodies and jackets to polos, casual tees, formal shirts and baby clothing, is chosen with comfort and quality in mind."}
          </p>
          <p className="text-[15px] leading-[1.85] text-[var(--color-text-muted)]">
            {locale === "bn"
              ? "নির্ধারিত দামের পণ্যে দাম স্পষ্টভাবে লেখা থাকে, আর ইনবক্সে দাম জানার পণ্যে আপনি ফেসবুক ইনবক্সে বার্তা পাঠিয়ে নিশ্চিত হতে পারবেন। সারা দেশে ক্যাশ অন ডেলিভারি সুবিধা থাকায় পণ্য হাতে পেয়ে মূল্য পরিশোধ করতে পারবেন—কেনাকাটা হোক নিশ্চিন্তে।"
              : "Fixed-price items show their price clearly, and for price-by-inbox items you can confirm on Facebook Inbox before ordering. With Cash on Delivery across Bangladesh, you pay only when the parcel is in your hands — shopping, worry-free."}
          </p>

          <div className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-5 space-y-2.5">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-5 w-5 text-[var(--color-pine)] shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <h3 className="text-[15px] font-bold text-[var(--color-text)]">
                {locale === "bn"
                  ? "আমাদের কোয়ালিটি চেক প্রক্রিয়া"
                  : "Our Quality-Check Process"}
              </h3>
            </div>
            <ol className="space-y-3">
              {qualitySteps.map((step, index) => (
                <li key={step.titleBn} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="h-6 w-6 shrink-0 rounded-full bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[12px] font-bold inline-flex items-center justify-center tabular-nums"
                  >
                    {locale === "bn"
                      ? ["১", "২", "৩", "৪"][index]
                      : index + 1}
                  </span>
                  <span>
                    <span className="block text-[14px] font-semibold text-[var(--color-text)]">
                      {locale === "bn" ? step.titleBn : step.titleEn}
                    </span>
                    <span className="block text-[13px] leading-relaxed text-[var(--color-text-muted)] mt-0.5">
                      {locale === "bn" ? step.bodyBn : step.bodyEn}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </article>

        <aside className="lg:col-span-2 space-y-5">
          <div className="border border-[var(--color-border)] bg-[var(--color-bg)] p-5 space-y-3">
            <BrandLogo />
            <p className="text-[13px] leading-relaxed text-[var(--color-text-muted)]">
              {locale === "bn"
                ? "সারা দেশে ক্যাশ অন ডেলিভারি · পণ্য হাতে পেয়ে পেমেন্ট"
                : "Cash on Delivery nationwide · Pay on handover"}
            </p>
            <div className="flex items-center gap-2 text-[13px] text-[var(--color-text)]">
              <Truck
                className="h-4 w-4 shrink-0 text-[var(--color-pine)]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>
                {locale === "bn"
                  ? `ঢাকার ভিতরে ${formatPriceTk(
                      settings.delivery_inside_dhaka_tk,
                      "bn"
                    )} · বাইরে ${formatPriceTk(
                      settings.delivery_outside_dhaka_tk,
                      "bn"
                    )}`
                  : `Inside Dhaka ${formatPriceTk(
                      settings.delivery_inside_dhaka_tk,
                      "en"
                    )} · Outside ${formatPriceTk(
                      settings.delivery_outside_dhaka_tk,
                      "en"
                    )}`}
              </span>
            </div>
            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 h-11 w-full px-5 bg-[var(--color-fb)] text-[var(--color-primary-contrast)] text-[13px] font-semibold rounded-[var(--radius-sm)] hover:opacity-95 transition-[opacity] duration-150 ease-out"
            >
              <MessageCircle
                className="h-4 w-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>
                {locale === "bn"
                  ? "ফেসবুক ইনবক্সে অর্ডার করুন"
                  : "Order via Facebook Inbox"}
              </span>
            </a>
            <p className="text-[12px] text-[var(--color-text-muted)]">
              {locale === "bn" ? "Facebook Page ID:" : "Facebook Page ID:"}{" "}
              <span className="font-brand tabular-nums">
                {settings.facebook_page_id}
              </span>
            </p>
          </div>

          <div className="border border-[var(--color-border)] bg-[var(--color-ivory)] p-5">
            <h3 className="text-[15px] font-bold text-[var(--color-text)] mb-3">
              {locale === "bn" ? "আমাদের কালেকশন" : "Our Collections"}
            </h3>
            <ul className="divide-y divide-[var(--color-border)]">
              {collectionLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="py-2.5 flex items-center justify-between gap-3 group"
                  >
                    <span className="min-w-0">
                      <span className="block text-[14px] font-semibold text-[var(--color-text)] group-hover:underline">
                        {locale === "bn" ? link.labelBn : link.labelEn}
                      </span>
                      <span className="block text-[12px] text-[var(--color-text-muted)] truncate">
                        {locale === "bn" ? link.noteBn : link.noteEn}
                      </span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[var(--color-pine)]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-2.5 text-[13px] text-[var(--color-text-muted)]">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-[var(--color-pine)] mt-0.5"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>
              {locale === "bn"
                ? "কাপড় বাছাইয়ে সাহায্য লাগলে ফ্যাব্রিক গাইড পড়ুন অথবা ফেসবুক ইনবক্সে মেসেজ করুন।"
                : "Need help choosing a fabric? Read the Fabric Guide or message us on Facebook Inbox."}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
