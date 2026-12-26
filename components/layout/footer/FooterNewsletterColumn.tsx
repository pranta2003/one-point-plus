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
          className={`text-[12px] font-bold uppercase tracking-[0.12em] text-[#4D473F] ${
            locale === "en" ? "font-brand" : ""
          }`}
        >
          {locale === "bn" ? "নিউজলেটার" : "Dispatch"}
        </p>
        <h2
          className={`text-[26px] sm:text-[30px] font-semibold leading-snug text-[#141414] ${
            locale === "en" ? "font-display tracking-[-0.01em]" : ""
          }`}
        >
          {locale === "bn"
            ? "নতুন কালেকশন ও বিশেষ ছাড়ের খবর"
            : "Private Releases & Seasonal Offers"}
        </h2>
      </div>

      <form onSubmit={handleSubscribe} className="space-y-2.5 max-w-[560px]">
        <div className="flex items-center border-b-2 border-[#141414] focus-within:border-[#B5161D] transition-colors duration-150">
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
            className="min-w-0 flex-1 bg-transparent border-0 rounded-none px-0 py-3 text-[15px] text-[#141414] caret-[#B5161D] placeholder:text-[#4D473F]/75 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            aria-label={locale === "bn" ? "যুক্ত হোন" : "Join"}
            className={`shrink-0 pl-4 py-3 text-[13px] font-bold uppercase tracking-[0.12em] text-[#141414] hover:text-[#B5161D] transition-colors duration-150 disabled:opacity-50 ${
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
          <p className="text-[13px] text-[#141414] font-medium">
            {locale === "bn"
              ? "ধন্যবাদ, আপনার তথ্য সংরক্ষিত হয়েছে।"
              : "Confirmed — you are on the list."}
          </p>
        )}

        {errorMsg && (
          <p className="text-[13px] text-[#B5161D] font-medium">{errorMsg}</p>
        )}
      </form>
    </div>
  );
}
