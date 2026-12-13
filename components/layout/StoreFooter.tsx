"use client";

import React from "react";
import Link from "next/link";
import { MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { getFacebookPageUrl } from "@/lib/facebook";
import { BrandLogo } from "./BrandLogo";

export function StoreFooter() {
  const { locale, settings } = useStore();
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);

  return (
    <footer className="mt-12 border-t border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)]">
      {/* Warm Ivory Trust Strip (Brand Report Facts Only) */}
      <div className="border-b border-[var(--color-border)] bg-[var(--color-ivory)]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 text-[13px]">
          <div className="flex items-center gap-2">
            <Truck
              className="h-4 w-4 shrink-0 text-[var(--color-accent-ink)]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>
              {locale === "bn"
                ? `সারা দেশে ক্যাশ অন ডেলিভারি: ঢাকার ভিতরে ${settings.delivery_inside_dhaka_tk} টাকা · ঢাকার বাইরে ${settings.delivery_outside_dhaka_tk} টাকা`
                : `Cash on Delivery Nationwide: ${settings.delivery_inside_dhaka_tk} Tk Inside Dhaka · ${settings.delivery_outside_dhaka_tk} Tk Outside Dhaka`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-4 w-4 shrink-0 text-[var(--color-accent-ink)]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>
              {locale === "bn"
                ? "ডেলিভারির আগে প্রতিটি পোশাক কোয়ালিটি চেক করা হয়"
                : "Every item is quality checked before dispatch"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <MessageCircle
              className="h-4 w-4 shrink-0 text-[var(--color-fb)]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium underline underline-offset-4 hover:opacity-80"
            >
              {locale === "bn"
                ? "One Point Plus ফেসবুক ইনবক্সে অর্ডার"
                : "Order via One Point Plus Facebook Inbox"}
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <Link href="/" className="inline-block text-[var(--color-text)]">
            <BrandLogo />
          </Link>
          <p className="text-[14px] leading-relaxed text-[var(--color-text-muted)] max-w-[52ch]">
            {locale === "bn"
              ? "নতুন পেজ, নতুন শুরু, কিন্তু আমাদের প্রতিশ্রুতি একটাই: ভালো মানের পোশাক, সঠিক দামে, নিশ্চিন্তে কেনাকাটা।"
              : "Good-quality clothing, at the right price, worry-free Cash on Delivery shopping across Bangladesh."}
          </p>
          <div className="pt-1">
            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-10 px-4 bg-[var(--color-fb)] text-[var(--color-primary-contrast)] text-[13px] font-semibold rounded-[var(--radius-sm)] hover:opacity-95"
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
          </div>
        </div>

        <div>
          <h2 className="text-[14px] font-bold text-[var(--color-text)] mb-3">
            {locale === "bn" ? "শপ ক্যাটাগরি" : "Shop"}
          </h2>
          <ul className="space-y-2 text-[13px] text-[var(--color-text-muted)]">
            <li>
              <Link
                href="/shop/winter-collection"
                className="hover:text-[var(--color-text)] hover:underline"
              >
                {locale === "bn" ? "উইন্টার কালেকশন" : "Winter Collection"}
              </Link>
            </li>
            <li>
              <Link
                href="/shop/polo-t-shirts"
                className="hover:text-[var(--color-text)] hover:underline"
              >
                {locale === "bn"
                  ? "পোলো টি-শার্ট (৬৫০ টাকা)"
                  : "Polo T-Shirts (650 Tk)"}
              </Link>
            </li>
            <li>
              <Link
                href="/shop/t-shirts"
                className="hover:text-[var(--color-text)] hover:underline"
              >
                {locale === "bn"
                  ? "ক্যাজুয়াল টি-শার্ট (৬০০ টাকা)"
                  : "Casual T-Shirts (600 Tk)"}
              </Link>
            </li>
            <li>
              <Link
                href="/shop/formal-shirts"
                className="hover:text-[var(--color-text)] hover:underline"
              >
                {locale === "bn"
                  ? "ফর্মাল ও সিল্ক শার্ট"
                  : "Formal & Silk Shirts"}
              </Link>
            </li>
            <li>
              <Link
                href="/shop/babys-clothing"
                className="hover:text-[var(--color-text)] hover:underline"
              >
                {locale === "bn" ? "বেবি কালেকশন" : "Baby's Clothing"}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-[14px] font-bold text-[var(--color-text)] mb-3">
            {locale === "bn" ? "তথ্য ও সহায়তা" : "Information"}
          </h2>
          <ul className="space-y-2 text-[13px] text-[var(--color-text-muted)]">
            <li>
              <Link
                href="/fabric-guide"
                className="hover:text-[var(--color-text)] hover:underline"
              >
                {locale === "bn" ? "ফ্যাব্রিক গাইড" : "Fabric Guide"}
              </Link>
            </li>
            <li>
              <Link
                href="/delivery-cod"
                className="hover:text-[var(--color-text)] hover:underline"
              >
                {locale === "bn"
                  ? "ডেলিভারি ও ক্যাশ অন ডেলিভারি নীতি"
                  : "Delivery & COD Policy"}
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                className="hover:text-[var(--color-text)] hover:underline"
              >
                {locale === "bn"
                  ? "One Point Plus সম্পর্কে"
                  : "About One Point Plus"}
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="hover:text-[var(--color-text)] hover:underline"
              >
                {locale === "bn" ? "অর্ডার হেল্প ও যোগাযোগ" : "Order Help"}
              </Link>
            </li>
            <li>
              <Link
                href="/admin"
                className="hover:text-[var(--color-text)] hover:underline"
              >
                {locale === "bn" ? "অ্যাডমিন প্যানেল" : "Owner Admin"}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[var(--color-border)] bg-[var(--color-ivory)]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[12px] text-[var(--color-text-muted)]">
          <p className="font-brand">
            &copy; 2026 One Point Plus. Bangladesh.
          </p>
          <p>
            {locale === "bn"
              ? `সারা দেশে ক্যাশ অন ডেলিভারি · Facebook Page ID: ${settings.facebook_page_id}`
              : `Cash on Delivery Nationwide · Facebook Page ID: ${settings.facebook_page_id}`}
          </p>
        </div>
      </div>
    </footer>
  );
}
