"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, MessageCircle, Send, Truck } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { getFacebookPageUrl } from "@/lib/facebook";
import { BrandLogo } from "./BrandLogo";
import { api } from "@/lib/api";

const PAYMENT_BADGES: { key: string; label: string; content: React.ReactNode }[] = [
  {
    key: "bKash",
    label: "bKash",
    content: (
      <svg viewBox="0 0 84 24" className="h-5 w-auto" role="img" aria-label="bKash">
        <path d="M2 15 L10 3 L13 10 L21 4 L16 12 L21 12 L9 20 L8 14 Z" fill="#E2136E" />
        <text x="25" y="17" fontSize="13" fontWeight="800" fontStyle="italic" fill="#E2136E">
          bKash
        </text>
      </svg>
    ),
  },
  {
    key: "Nagad",
    label: "Nagad",
    content: (
      <svg viewBox="0 0 76 24" className="h-5 w-auto" role="img" aria-label="Nagad">
        <path d="M3 16 C8 7 15 4 21 6 L14 11 L20 11 C15 16 8 18 3 16 Z" fill="#F15A24" />
        <text x="24" y="17" fontSize="13" fontWeight="800" fill="#F15A24">
          Nagad
        </text>
      </svg>
    ),
  },
  {
    key: "Rocket",
    label: "Rocket",
    content: (
      <svg viewBox="0 0 80 24" className="h-5 w-auto" role="img" aria-label="Rocket">
        <path d="M10 2 C14 5 15 10 13 14 L7 14 C5 10 6 5 10 2 Z" fill="#8C3494" />
        <path d="M7 14 L4 19 L8 17 Z M13 14 L16 19 L12 17 Z" fill="#8C3494" />
        <circle cx="10" cy="8" r="2" fill="#FFFFFF" />
        <text x="19" y="17" fontSize="13" fontWeight="800" fill="#8C3494">
          Rocket
        </text>
      </svg>
    ),
  },
  {
    key: "SSLCommerz",
    label: "SSLCommerz",
    content: (
      <svg viewBox="0 0 118 24" className="h-5 w-auto" role="img" aria-label="SSLCommerz">
        <path d="M2 5 L14 5 L11 19 L2 19 Z" fill="#0067B8" />
        <path d="M6 5 L16 5 L13 19 L7 19 Z" fill="#00A651" fillOpacity="0.85" />
        <text x="19" y="17" fontSize="12" fontWeight="800" fill="#0067B8">
          SSL<tspan fill="#00A651">Commerz</tspan>
        </text>
      </svg>
    ),
  },
  {
    key: "Visa",
    label: "Visa",
    content: (
      <svg viewBox="0 0 62 24" className="h-5 w-auto" role="img" aria-label="Visa">
        <rect x="2" y="3" width="58" height="4" fill="#F7B600" />
        <text
          x="6"
          y="21"
          fontSize="16"
          fontWeight="900"
          fontStyle="italic"
          letterSpacing="1"
          fill="#1A1F71"
        >
          VISA
        </text>
      </svg>
    ),
  },
  {
    key: "Mastercard",
    label: "Mastercard",
    content: (
      <svg viewBox="0 0 40 24" className="h-5 w-auto" role="img" aria-label="Mastercard">
        <circle cx="14" cy="12" r="9" fill="#EB001B" />
        <circle cx="26" cy="12" r="9" fill="#F79E1B" fillOpacity="0.85" />
      </svg>
    ),
  },
  {
    key: "Cash on Delivery",
    label: "Cash on Delivery",
    content: (
      <span className="inline-flex items-center gap-1.5">
        <Truck className="h-4 w-4 text-[#16221F]" strokeWidth={2} aria-hidden="true" />
        <span className="text-[11px] font-extrabold tracking-tight text-[#16221F]">
          Cash on Delivery
        </span>
      </span>
    ),
  },
];

export function StoreFooter() {
  const { locale, settings } = useStore();
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);
  const [emailInput, setEmailInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = emailInput.trim();
    if (!trimmed) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      await api.subscribe(trimmed);
      setSubscribed(true);
      setEmailInput("");
      setTimeout(() => setSubscribed(false), 5000);
    } catch (err: any) {
      setErrorMsg(err?.message || (locale === "bn" ? "সাবস্ক্রাইব করতে সমস্যা হয়েছে।" : "Subscription failed."));
    } finally {
      setLoading(false);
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
            <div className="relative flex items-stretch border border-[#3a4f48] rounded-[var(--radius-sm)] overflow-hidden bg-[#2a3a35]">
              <label htmlFor="newsletter-input" className="sr-only">
                {locale === "bn" ? "ইমেল বা হোয়াটসঅ্যাপ নাম্বার" : "Email or WhatsApp number"}
              </label>
              <input
                id="newsletter-input"
                type="text"
                required
                disabled={loading}
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder={locale === "bn" ? "ইমেল বা হোয়াটসঅ্যাপ নাম্বার..." : "Email or WhatsApp number..."}
                className="h-11 w-full pl-3 pr-16 text-[13px] bg-transparent text-white caret-[#D4AF37] placeholder:text-white/55 focus:outline-none focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/40 focus:bg-[#1E2E2A] transition-all"
              />
              <button
                type="submit"
                disabled={loading}
                aria-label="Subscribe"
                className="absolute right-0 top-0 h-full px-4 bg-[var(--color-accent)] text-[#faf8f5] font-semibold text-[13px] flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <Send className="h-4 w-4" strokeWidth={1.5} />
                )}
              </button>
            </div>
            {subscribed && (
              <p className="text-[12px] text-[#4ade80] flex items-center gap-1.5 font-medium">
                <Check className="h-3.5 w-3.5" />
                {locale === "bn"
                  ? "ধন্যবাদ! আপনার নাম্বার/ইমেল সংরক্ষিত হয়েছে।"
                  : "Saved! You're on the drop list."}
              </p>
            )}
            {errorMsg && (
              <p className="text-[12px] text-red-400 font-medium">
                {errorMsg}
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
            {PAYMENT_BADGES.map((badge) => (
              <span
                key={badge.key}
                title={badge.label}
                role="img"
                aria-label={badge.label}
                className="h-8 px-2.5 rounded-[var(--radius-sm)] bg-white inline-flex items-center justify-center"
              >
                {badge.content}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
