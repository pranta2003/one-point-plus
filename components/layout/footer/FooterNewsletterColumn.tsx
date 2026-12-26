"use client";

import React, { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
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
    <div className="space-y-3">
      <h2
        className={`text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#E2C15A] ${
          locale === "en" ? "font-brand" : ""
        }`}
      >
        {locale === "bn" ? "স্টাইল ও ড্রপ আপডেট" : "Style & Drop Updates"}
      </h2>

      <p className="text-[13px] leading-relaxed text-[#C4CEC8]">
        {locale === "bn"
          ? "নতুন সিজনাল ড্রপ, রিস্টক ও বিশেষ ছাড়ের খবর পেতে ইমেল বা হোয়াটসঅ্যাপ নাম্বার দিন।"
          : "Receive seasonal lookbook drops, restock alerts, and private offer notes."}
      </p>

      <form onSubmit={handleSubscribe} className="space-y-2.5 pt-0.5">
        <div className="flex items-stretch border border-[#23342E] rounded-[2px] overflow-hidden bg-[#1D2B27] focus-within:border-[#D9B44A] transition-colors">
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
                ? "ইমেল বা হোয়াটসঅ্যাপ নাম্বার"
                : "Email or WhatsApp number"
            }
            className="h-10 min-w-0 flex-1 px-3 text-[13px] bg-transparent text-[#FAF7F2] caret-[#D9B44A] placeholder:text-[#8E9C95] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            aria-label={locale === "bn" ? "সাবস্ক্রাইব" : "Subscribe"}
            className="h-10 px-3.5 bg-[#8B3A2B] hover:bg-[#D9B44A] text-[#FAF7F2] hover:text-[#16221F] font-semibold text-[12px] inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors duration-150 disabled:opacity-50"
          >
            {loading ? (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <>
                <span>{locale === "bn" ? "যুক্ত হোন" : "Join"}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </>
            )}
          </button>
        </div>

        <p className="text-[11px] leading-snug text-[#8E9C95]">
          {locale === "bn"
            ? "কোনো স্প্যাম নয় — শুধুমাত্র নতুন কালেকশন ও প্রয়োজনীয় আপডেট।"
            : "Zero spam. Only curated seasonal releases and restock notes."}
        </p>

        {subscribed && (
          <p className="text-[12px] text-[#86EFAC] flex items-center gap-1.5 font-medium">
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {locale === "bn"
                ? "ধন্যবাদ! আপনার ইমেল বা নাম্বার সংরক্ষিত হয়েছে।"
                : "Confirmed — you are on the private drop list."}
            </span>
          </p>
        )}

        {errorMsg && (
          <p className="text-[12px] text-[#FCA5A5] font-medium">{errorMsg}</p>
        )}
      </form>
    </div>
  );
}
