"use client";

import React, { useState } from "react";
import { api } from "@/lib/api";

interface FooterNewsletterColumnProps {
  locale: "bn" | "en";
}

export function FooterNewsletterColumn({ locale }: FooterNewsletterColumnProps) {
  const [contactInput, setContactInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = contactInput.trim();
    if (!trimmed) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      await api.subscribe(trimmed);
      setSubscribed(true);
      setContactInput("");
      setTimeout(() => setSubscribed(false), 5000);
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : locale === "bn"
            ? "সাবস্ক্রাইব করতে সমস্যা হয়েছে।"
            : "Could not save your subscription.";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <p
          className={`text-[11px] uppercase tracking-[0.14em] text-[#4E554F] ${
            locale === "en" ? "font-brand" : ""
          }`}
        >
          {locale === "bn" ? "নিউজলেটার" : "Dispatch"}
        </p>
        <h2
          className={`text-[20px] sm:text-[24px] font-semibold leading-snug text-[#16221F] ${
            locale === "en" ? "font-brand tracking-[-0.01em]" : ""
          }`}
        >
          {locale === "bn"
            ? "নতুন কালেকশন ও বিশেষ ছাড়ের খবর"
            : "Private Releases & Seasonal Offers"}
        </h2>
      </div>

      <form onSubmit={handleSubscribe} className="space-y-2.5 max-w-[540px]">
        <div className="flex items-center border-b border-[#16221F] focus-within:border-[#8B3A2B] transition-colors duration-150">
          <label htmlFor="newsletter-input" className="sr-only">
            {locale === "bn"
              ? "ইমেল বা হোয়াটসঅ্যাপ নাম্বার"
              : "Email or WhatsApp number"}
          </label>
          <input
            id="newsletter-input"
            type="text"
            required
            disabled={loading}
            value={contactInput}
            onChange={(e) => setContactInput(e.target.value)}
            placeholder={
              locale === "bn"
                ? "ইমেল বা হোয়াটসঅ্যাপ নাম্বার লিখুন"
                : "Enter your email or WhatsApp number"
            }
            className="min-w-0 flex-1 bg-transparent border-0 rounded-none px-0 py-2.5 text-[14px] text-[#16221F] caret-[#8B3A2B] placeholder:text-[#4E554F]/70 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            aria-label={locale === "bn" ? "যুক্ত হোন" : "Join"}
            className={`shrink-0 pl-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#16221F] hover:text-[#8B3A2B] transition-colors duration-150 disabled:opacity-50 ${
              locale === "en" ? "font-brand" : ""
            }`}
          >
            {loading
              ? locale === "bn"
                ? "অপেক্ষা করুন..."
                : "SAVING..."
              : locale === "bn"
                ? "যুক্ত হোন →"
                : "JOIN →"}
          </button>
        </div>

        {subscribed && (
          <p className="text-[12.5px] text-[#16221F] font-medium">
            {locale === "bn"
              ? "ধন্যবাদ, আপনার তথ্য সংরক্ষিত হয়েছে।"
              : "Confirmed — you are on the list."}
          </p>
        )}

        {errorMsg && (
          <p className="text-[12.5px] text-[#8B3A2B] font-medium">{errorMsg}</p>
        )}
      </form>
    </div>
  );
}
