"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheck, Sliders, Check } from "lucide-react";
import { useStore } from "@/context/StoreProvider";

interface CookiePreferences {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
}

export function CookieConsent() {
  const { locale } = useStore();
  const [mounted, setMounted] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showManage, setShowManage] = useState(false);
  const [prefs, setPrefs] = useState<CookiePreferences>({
    essential: true,
    analytics: true,
    marketing: true,
  });

  useEffect(() => {
    setMounted(true);
    try {
      const consentCookie = document.cookie
        .split("; ")
        .find((row) => row.startsWith("opp_consent="));
      const consentLocal = window.localStorage.getItem("opp_consent");

      if (!consentCookie && !consentLocal) {
        setShowBanner(true);
      }
    } catch {
      setShowBanner(true);
    }

    const handleOpenPrefs = () => {
      setShowBanner(true);
      setShowManage(true);
    };
    window.addEventListener("opp:open-cookie-preferences", handleOpenPrefs);
    return () => {
      window.removeEventListener("opp:open-cookie-preferences", handleOpenPrefs);
    };
  }, []);

  if (!mounted || !showBanner) return null;

  const saveConsent = (finalPrefs: CookiePreferences) => {
    try {
      const expiryDays = 180;
      const d = new Date();
      d.setTime(d.getTime() + expiryDays * 24 * 60 * 60 * 1000);
      const cookieValue = encodeURIComponent(JSON.stringify(finalPrefs));
      document.cookie = `opp_consent=${cookieValue}; expires=${d.toUTCString()}; path=/; SameSite=Lax`;
      window.localStorage.setItem("opp_consent", JSON.stringify(finalPrefs));

      let visitorId = window.localStorage.getItem("opp_visitor_id");
      if (!visitorId) {
        visitorId = `vis_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        window.localStorage.setItem("opp_visitor_id", visitorId);
      }

      fetch("/api/analytics/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitor_id: visitorId, preferences: finalPrefs }),
      }).catch(() => {});
    } catch {
      // Ignore storage errors
    }
    setShowBanner(false);
  };

  return (
    <div
      role="region"
      data-blocking-overlay="true"
      aria-label={locale === "bn" ? "কুকি সম্মতি" : "Cookie Consent"}
      className="fixed inset-x-0 bottom-0 z-50 p-4 sm:p-6 bg-gradient-to-t from-black/80 via-black/60 to-transparent pointer-events-none"
    >
      <div className="mx-auto max-w-4xl pointer-events-auto bg-[#141414] border border-[#242424] text-[#F5F1EA] rounded-xl shadow-2xl p-5 sm:p-6 backdrop-blur-md">
        <div className="flex items-start gap-4">
          <div className="p-2.5 rounded-lg bg-[#C8102E]/20 text-[#C8102E] shrink-0">
            <ShieldCheck className="h-6 w-6" strokeWidth={2} />
          </div>
          <div className="flex-1 space-y-2">
            <h2 className="text-base font-bold tracking-tight text-[#F5F1EA]">
              {locale === "bn"
                ? "One Point Plus ও প্রাইভেসি সম্মতি"
                : "One Point Plus & Privacy Consent"}
            </h2>
            <p className="text-[13px] leading-relaxed text-[#FFF3E6]">
              {locale === "bn"
                ? "নিরাপদ শপিং, কার্ট সংরক্ষণ এবং ক্যাশ অন ডেলিভারি চেকআউটের জন্য আমরা প্রয়োজনীয় কুকি ব্যবহার করি। আপনার সম্মতিতে সাইটের মানোন্নয়নের জন্য অ্যানালিটিক্স কুকিও ব্যবহার করা হয়।"
                : "We use essential cookies to power secure shopping, cart persistence, and cash on delivery checkout. With your consent, we also use analytics and personalization cookies to improve your browsing experience."}
            </p>

            {showManage && (
              <div className="mt-4 pt-4 border-t border-[#242424] space-y-3 bg-[#242424] p-4 rounded-lg">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#C8102E]">
                  {locale === "bn" ? "কুকি পছন্দসমূহ" : "Manage Cookie Preferences"}
                </h3>
                <div className="space-y-3 text-[13px]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#F5F1EA]">
                        {locale === "bn" ? "প্রয়োজনীয় ও নিরাপত্তা" : "Essential & Security"}
                      </p>
                      <p className="text-[11px] text-[#FFF3E6]">
                        {locale === "bn"
                          ? "কার্ট, চেকআউট ও সেশন নিরাপত্তার জন্য আবশ্যক।"
                          : "Required for cart, checkout, and session security."}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={true}
                      disabled
                      aria-label={locale === "bn" ? "প্রয়োজনীয় কুকি" : "Essential Cookies"}
                      className="h-4 w-4 accent-[#C8102E] cursor-not-allowed opacity-80"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#F5F1EA]">
                        {locale === "bn" ? "অ্যানালিটিক্স ও পারফরম্যান্স" : "Analytics & Performance"}
                      </p>
                      <p className="text-[11px] text-[#FFF3E6]">
                        {locale === "bn"
                          ? "ভিজিটর অভিজ্ঞতা এবং সাইটের মান উন্নত করতে সহায়তা করে।"
                          : "Helps us analyze traffic and improve site experience."}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={prefs.analytics}
                      onChange={(e) => setPrefs({ ...prefs, analytics: e.target.checked })}
                      aria-label={locale === "bn" ? "অ্যানালিটিক্স কুকি" : "Analytics Cookies"}
                      className="h-4 w-4 accent-[#C8102E] cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#F5F1EA]">
                        {locale === "bn" ? "মার্কেটিং ও পার্সোনালাইজেশন" : "Marketing & Personalization"}
                      </p>
                      <p className="text-[11px] text-[#FFF3E6]">
                        {locale === "bn"
                          ? "নতুন কালেকশন এবং বিশেষ অফারের তথ্য দেখায়।"
                          : "Tailored offers and seasonal drop highlights."}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={prefs.marketing}
                      onChange={(e) => setPrefs({ ...prefs, marketing: e.target.checked })}
                      aria-label={locale === "bn" ? "মার্কেটিং কুকি" : "Marketing Cookies"}
                      className="h-4 w-4 accent-[#C8102E] cursor-pointer"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => saveConsent(prefs)}
                    className="px-4 py-2 bg-[#C8102E] text-[#141414] font-semibold text-[13px] rounded-lg hover:opacity-90 transition-opacity"
                  >
                    {locale === "bn" ? "পছন্দ সংরক্ষণ করুন" : "Save Preferences"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {!showManage && (
          <div className="mt-5 flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-[#242424]">
            <button
              type="button"
              onClick={() => setShowManage(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#242424] hover:bg-[#2A4A66] text-[#F5F1EA] text-[13px] font-semibold rounded-lg transition-colors"
            >
              <Sliders className="h-4 w-4" />
              {locale === "bn" ? "কুকি ম্যানেজ করুন" : "Manage Cookies"}
            </button>
            <button
              type="button"
              onClick={() => saveConsent({ essential: true, analytics: true, marketing: true })}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#C8102E] hover:opacity-90 text-[#141414] text-[13px] font-bold rounded-lg transition-opacity"
            >
              <Check className="h-4 w-4" />
              {locale === "bn" ? "সব কুকি গ্রহণ করুন" : "Accept All Cookies"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
