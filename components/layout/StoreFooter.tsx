"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, MessageCircle, Send } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { getFacebookPageUrl } from "@/lib/facebook";
import { BrandLogo } from "./BrandLogo";

export function StoreFooter() {
  const { locale, settings } = useStore();
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);
  const [emailInput, setEmailInput] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 4000);
      setEmailInput("");
    }
  };

  return (
    <footer className="mt-16 border-t border-[#2a3a35] bg-[var(--color-pine)] text-[var(--color-primary-contrast)]">
      {/* Top 4-Column Grid */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Column 1: Brand & Socials */}
        <div className="space-y-4">
          <Link href="/" className="inline-block">
            <BrandLogo />
          </Link>
          <p className="text-[14px] leading-relaxed text-[#c7d1cc]">
            {locale === "bn"
              ? "নতুন পেজ, নতুন শুরু, কিন্তু আমাদের প্রতিশ্রুতি একটাই: ভালো মানের পোশাক, সঠিক দামে, সারা দেশে ক্যাশ অন ডেলিভারি।"
              : "Good-quality clothing at the right price, worry-free Cash on Delivery shopping across Bangladesh."}
          </p>
          <div className="flex items-center gap-3 pt-2">
            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook Page"
              className="h-9 w-9 rounded-[var(--radius-sm)] bg-[#2a3a35] border border-[#3a4f48] inline-flex items-center justify-center text-[#faf8f5] hover:bg-[var(--color-accent)] transition-colors duration-150"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
              </svg>
            </a>
            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Messenger Inbox"
              className="h-9 w-9 rounded-[var(--radius-sm)] bg-[#2a3a35] border border-[#3a4f48] inline-flex items-center justify-center text-[#faf8f5] hover:bg-[var(--color-accent)] transition-colors duration-150"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="h-9 w-9 rounded-[var(--radius-sm)] bg-[#2a3a35] border border-[#3a4f48] inline-flex items-center justify-center text-[#faf8f5] hover:bg-[var(--color-accent)] transition-colors duration-150"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
          </div>
        </div>

        {/* Column 2: Shop Categories */}
        <div className="space-y-3">
          <h2 className="text-[14px] font-bold uppercase tracking-wider text-[#faf8f5]">
            {locale === "bn" ? "শপ ক্যাটাগরি" : "Shop Categories"}
          </h2>
          <ul className="space-y-2 text-[13px] text-[#c7d1cc]">
            <li>
              <Link href="/shop/winter-collection" className="hover:text-[var(--color-accent)] hover:underline">
                {locale === "bn" ? "উইন্টার কালেকশন (হুডি ও জ্যাকেট)" : "Winter Collection"}
              </Link>
            </li>
            <li>
              <Link href="/shop/polo-t-shirts" className="hover:text-[var(--color-accent)] hover:underline">
                {locale === "bn" ? "পোলো টি-শার্ট (৬৫০ টাকা)" : "Polo T-Shirts (650 Tk)"}
              </Link>
            </li>
            <li>
              <Link href="/shop/t-shirts" className="hover:text-[var(--color-accent)] hover:underline">
                {locale === "bn" ? "ক্যাজুয়াল টি-শার্ট (৬০০ টাকা)" : "Casual T-Shirts (600 Tk)"}
              </Link>
            </li>
            <li>
              <Link href="/shop/formal-shirts" className="hover:text-[var(--color-accent)] hover:underline">
                {locale === "bn" ? "ফর্মাল ও সিল্ক শার্ট" : "Formal & Silk Shirts"}
              </Link>
            </li>
            <li>
              <Link href="/shop/babys-clothing" className="hover:text-[var(--color-accent)] hover:underline">
                {locale === "bn" ? "বেবি কালেকশন" : "Baby's Clothing"}
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Customer Care */}
        <div className="space-y-3">
          <h2 className="text-[14px] font-bold uppercase tracking-wider text-[#faf8f5]">
            {locale === "bn" ? "কাস্টমার কেয়ার" : "Customer Care"}
          </h2>
          <ul className="space-y-2 text-[13px] text-[#c7d1cc]">
            <li>
              <Link href="/delivery-cod" className="hover:text-[var(--color-accent)] hover:underline">
                {locale === "bn" ? `ডেলিভারি ও ক্যাশ অন ডেলিভারি (${settings.delivery_inside_dhaka_tk}/${settings.delivery_outside_dhaka_tk} Tk)` : "Delivery & COD Policy"}
              </Link>
            </li>
            <li>
              <Link href="/fabric-guide" className="hover:text-[var(--color-accent)] hover:underline">
                {locale === "bn" ? "ফ্যাব্রিক গাইড ও কোয়ালিটি" : "Fabric Guide"}
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[var(--color-accent)] hover:underline">
                {locale === "bn" ? "One Point Plus সম্পর্কে" : "About One Point Plus"}
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[var(--color-accent)] hover:underline">
                {locale === "bn" ? "অর্ডার হেল্প ও যোগাযোগ" : "Order Help & Contact"}
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-[var(--color-accent)] hover:underline">
                {locale === "bn" ? "অ্যাডমিন প্যানেল" : "Owner Admin"}
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Style & Drop Updates */}
        <div className="space-y-3">
          <h2 className="text-[14px] font-bold uppercase tracking-wider text-[#faf8f5]">
            {locale === "bn" ? "স্টাইল ও ড্রপ আপডেট" : "Style & Drop Updates"}
          </h2>
          <p className="text-[13px] text-[#c7d1cc]">
            {locale === "bn"
              ? "নতুন কালেকশন ও ডিসকাউন্ট অফার পেতে আপনার ইমেল বা হোয়াটসঅ্যাপ নাম্বার দিন।"
              : "Subscribe for new arrivals, seasonal drops & exclusive offers."}
          </p>
          <form onSubmit={handleSubscribe} className="space-y-2">
            <div className="flex items-stretch border border-[#3a4f48] rounded-[var(--radius-sm)] overflow-hidden bg-[#2a3a35]">
              <label htmlFor="newsletter-input" className="sr-only">
                {locale === "bn" ? "ইমেল বা হোয়াটসঅ্যাপ নাম্বার" : "Email or WhatsApp number"}
              </label>
              <input
                id="newsletter-input"
                type="text"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder={locale === "bn" ? "ইমেল বা হোয়াটসঅ্যাপ নাম্বার..." : "Email or WhatsApp number..."}
                className="h-10 w-full px-3 text-[13px] bg-transparent text-[#faf8f5] placeholder:text-[#8a9e95] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="h-10 px-4 bg-[var(--color-accent)] text-[#faf8f5] font-semibold text-[13px] shrink-0 hover:opacity-90 transition-opacity"
              >
                <Send className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
            {subscribed && (
              <p className="text-[12px] text-[#4ade80] flex items-center gap-1.5 font-medium">
                <Check className="h-3.5 w-3.5" />
                {locale === "bn" ? "ধন্যবাদ! সফলভাবে সাবস্ক্রাইব করা হয়েছে।" : "Thank you! Successfully subscribed."}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Bottom Payment & Trust Strip */}
      <div className="border-t border-[#2a3a35] bg-[#121c19]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-5 flex flex-col lg:flex-row items-center justify-between gap-4">
          <p className="text-[12px] text-[#a3b3ac] font-brand">
            &copy; 2026 One Point Plus. All rights reserved. Page ID: {settings.facebook_page_id}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#a3b3ac] mr-2">
              {locale === "bn" ? "আমরা গ্রহণ করি:" : "We Accept:"}
            </span>
            {[
              "Cash on Delivery",
              "SSLCommerz",
              "bKash",
              "Nagad",
              "Rocket",
              "Visa",
              "Mastercard",
            ].map((badge) => (
              <span
                key={badge}
                className="h-7 px-2.5 rounded-[var(--radius-sm)] border border-[#2a3a35] bg-[#16221f] text-[11px] font-medium text-[#c7d1cc] inline-flex items-center justify-center"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
