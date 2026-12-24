"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheck, Sliders, Check } from "lucide-react";

interface CookiePreferences {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
}

export function CookieConsent() {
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

      // Ensure visitor_id exists
      let visitorId = window.localStorage.getItem("opp_visitor_id");
      if (!visitorId) {
        visitorId = `vis_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        window.localStorage.setItem("opp_visitor_id", visitorId);
      }

      // Non-blocking telemetry post
      fetch("/api/analytics/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitor_id: visitorId, preferences: finalPrefs }),
      }).catch(() => {
        // Ignore analytics endpoint failures
      });
    } catch {
      // Ignore storage errors
    }
    setShowBanner(false);
  };

  return (
    <div
      role="region"
      aria-label="Cookie Consent"
      className="fixed inset-x-0 bottom-0 z-50 p-4 sm:p-6 bg-gradient-to-t from-black/80 via-black/60 to-transparent pointer-events-none"
    >
      <div className="mx-auto max-w-4xl pointer-events-auto bg-[var(--color-pine, #12221F)] border border-[#2a3a35] text-[var(--color-primary-contrast,#faf8f5)] rounded-xl shadow-2xl p-5 sm:p-6 backdrop-blur-md">
        <div className="flex items-start gap-4">
          <div className="p-2.5 rounded-lg bg-[var(--color-accent,#D4AF37)]/20 text-[var(--color-accent,#D4AF37)] shrink-0">
            <ShieldCheck className="h-6 w-6" strokeWidth={2} />
          </div>
          <div className="flex-1 space-y-2">
            <h2 className="text-base font-bold tracking-tight text-white">
              One Point Plus &amp; Privacy Consent
            </h2>
            <p className="text-[13px] leading-relaxed text-[#c7d1cc]">
              We use essential cookies to power secure shopping, cart persistence, and cash on delivery checkout. With your consent, we also use analytics and personalization cookies to improve your browsing experience.
            </p>

            {showManage && (
              <div className="mt-4 pt-4 border-t border-[#2a3a35] space-y-3 bg-[#182a26] p-4 rounded-lg">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent,#D4AF37)]">
                  Manage Cookie Preferences
                </h3>
                <div className="space-y-3 text-[13px]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-white">Essential &amp; Security</p>
                      <p className="text-[11px] text-[#a3b3ac]">Required for cart, checkout, session security.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={true}
                      disabled
                      aria-label="Essential Cookies (Always Active)"
                      className="h-4 w-4 accent-[#D4AF37] cursor-not-allowed opacity-80"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-white">Analytics &amp; Performance</p>
                      <p className="text-[11px] text-[#a3b3ac]">Helps us analyze traffic and fix site issues.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={prefs.analytics}
                      onChange={(e) => setPrefs({ ...prefs, analytics: e.target.checked })}
                      aria-label="Analytics Cookies"
                      className="h-4 w-4 accent-[#D4AF37] cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-white">Marketing &amp; Personalization</p>
                      <p className="text-[11px] text-[#a3b3ac]">Tailored offers and seasonal drop highlights.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={prefs.marketing}
                      onChange={(e) => setPrefs({ ...prefs, marketing: e.target.checked })}
                      aria-label="Marketing Cookies"
                      className="h-4 w-4 accent-[#D4AF37] cursor-pointer"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => saveConsent(prefs)}
                    className="px-4 py-2 bg-[var(--color-accent,#D4AF37)] text-black font-semibold text-[13px] rounded-lg hover:opacity-90 transition-opacity"
                  >
                    Save Preferences (পছন্দ সংরক্ষণ করুন)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {!showManage && (
          <div className="mt-5 flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-[#2a3a35]">
            <button
              type="button"
              onClick={() => setShowManage(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2a3a35] hover:bg-[#3a4f48] text-white text-[13px] font-semibold rounded-lg transition-colors"
            >
              <Sliders className="h-4 w-4" />
              Manage Cookies (কুকি ম্যানেজ করুন)
            </button>
            <button
              type="button"
              onClick={() => saveConsent({ essential: true, analytics: true, marketing: true })}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-[var(--color-accent,#D4AF37)] hover:opacity-90 text-black text-[13px] font-bold rounded-lg transition-opacity"
            >
              <Check className="h-4 w-4" />
              Accept All Cookies (সব কুকি গ্রহণ করুন)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
