"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldAlert,
  ShieldCheck,
  User,
} from "lucide-react";
import { adminApi, AdminApiError } from "@/lib/adminApi";
import type { AdminUser } from "@/types/admin";
import { useStore } from "@/context/StoreProvider";

interface AdminLoginProps {
  onSuccess: (admin: AdminUser) => void;
  sessionMessage?: string | null;
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: "light" | "dark" | "auto";
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

const TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";

function formatCountdown(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function AdminLogin({ onSuccess, sessionMessage }: AdminLoginProps) {
  const { locale, setLocale } = useStore();
  const isEn = locale === "en";

  const [step, setStep] = useState<"credentials" | "two_factor">("credentials");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Layer 3: Cloudflare Turnstile
  const [turnstileRequired, setTurnstileRequired] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);

  // Layer 4: TOTP 2FA step
  const [mfaToken, setMfaToken] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [useBackupCode, setUseBackupCode] = useState(false);

  // Layer 2: Lockout countdown
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Check backend security-config on mount
  useEffect(() => {
    let active = true;
    adminApi
      .getSecurityConfig()
      .then((cfg) => {
        if (!active) return;
        setTurnstileRequired(
          Boolean(cfg.turnstileEnabled && TURNSTILE_SITE_KEY.length > 0)
        );
      })
      .catch(() => {
        if (active) setTurnstileRequired(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Load and render Cloudflare Turnstile when enabled on both server & frontend
  useEffect(() => {
    if (!turnstileRequired || step !== "credentials" || !TURNSTILE_SITE_KEY) {
      return;
    }

    let cancelled = false;

    const mountWidget = () => {
      if (cancelled || !turnstileContainerRef.current || !window.turnstile) {
        return;
      }
      if (turnstileWidgetIdRef.current) {
        window.turnstile.remove(turnstileWidgetIdRef.current);
        turnstileWidgetIdRef.current = null;
      }
      turnstileWidgetIdRef.current = window.turnstile.render(
        turnstileContainerRef.current,
        {
          sitekey: TURNSTILE_SITE_KEY,
          theme: "light",
          callback: (token: string) => setTurnstileToken(token),
          "expired-callback": () => setTurnstileToken(""),
          "error-callback": () => setTurnstileToken(""),
        }
      );
    };

    if (window.turnstile) {
      mountWidget();
    } else {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[data-opp-turnstile="true"]'
      );
      if (existing) {
        existing.addEventListener("load", mountWidget);
      } else {
        const script = document.createElement("script");
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.dataset.oppTurnstile = "true";
        script.addEventListener("load", mountWidget);
        document.head.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      if (turnstileWidgetIdRef.current && window.turnstile) {
        window.turnstile.remove(turnstileWidgetIdRef.current);
        turnstileWidgetIdRef.current = null;
      }
    };
  }, [turnstileRequired, step]);

  // Countdown tick for 429 brute-force lockout
  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const id = window.setInterval(() => {
      setLockoutSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [lockoutSeconds]);

  const resetTurnstile = () => {
    setTurnstileToken("");
    if (turnstileWidgetIdRef.current && window.turnstile) {
      window.turnstile.reset(turnstileWidgetIdRef.current);
    }
  };

  const handleCredentialsSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;

    if (!username.trim() || !password) {
      setErrorMessage(
        isEn
          ? "Enter both your admin email and password."
          : "অনুগ্রহ করে অ্যাডমিন ইমেইল ও পাসওয়ার্ড দিন।"
      );
      return;
    }

    if (turnstileRequired && !turnstileToken) {
      setErrorMessage(
        isEn
          ? "Please complete the Cloudflare security check first."
          : "অনুগ্রহ করে ক্লাউডফ্লেয়ার সিকিউরিটি যাচাই সম্পন্ন করুন।"
      );
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await adminApi.login(
        username.trim(),
        password,
        turnstileRequired ? turnstileToken : undefined
      );

      if (res.requiresTwoFactor && res.mfaToken) {
        setMfaToken(res.mfaToken);
        setTotpCode("");
        setUseBackupCode(false);
        setStep("two_factor");
        return;
      }

      if (res.admin) {
        onSuccess(res.admin);
      }
    } catch (err) {
      resetTurnstile();
      if (err instanceof AdminApiError) {
        if (err.status === 429) {
          const secs = err.retryAfterSeconds || 1800;
          setLockoutSeconds(secs);
          setErrorMessage(
            isEn
              ? `Too many failed attempts. Locked for ${Math.ceil(secs / 60)} minutes.`
              : `অতিরিক্ত ভুল চেষ্টার কারণে ${Math.ceil(secs / 60)} মিনিটের জন্য লক করা হয়েছে।`
          );
        } else if (err.status === 401) {
          setErrorMessage(
            isEn
              ? "Invalid email or password."
              : "ভুল ইমেইল অথবা পাসওয়ার্ড।"
          );
        } else {
          setErrorMessage(err.message);
        }
      } else {
        setErrorMessage(
          isEn
            ? "Unable to reach the authentication server."
            : "অথেনটিকেশন সার্ভারের সাথে সংযোগ করা যায়নি।"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTwoFactorSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;

    const cleanCode = totpCode.trim();
    if (cleanCode.length < 6) {
      setErrorMessage(
        isEn
          ? "Enter your 6-digit authenticator code or recovery code."
          : "৬ ডিজিটের অথেনটিকেটর কোড অথবা ব্যাকআপ কোড লিখুন।"
      );
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await adminApi.verifyTwoFactor(mfaToken, cleanCode);
      onSuccess(res.admin);
    } catch (err) {
      if (err instanceof AdminApiError) {
        if (err.status === 429) {
          const secs = err.retryAfterSeconds || 1800;
          setLockoutSeconds(secs);
          setErrorMessage(
            isEn
              ? `Too many failed attempts. Locked for ${Math.ceil(secs / 60)} minutes.`
              : `অতিরিক্ত ভুল চেষ্টার কারণে ${Math.ceil(secs / 60)} মিনিটের জন্য লক করা হয়েছে।`
          );
        } else if (err.code === "INVALID_MFA_TOKEN") {
          setStep("credentials");
          setMfaToken("");
          setErrorMessage(
            isEn
              ? "2FA session expired. Please sign in again."
              : "২-ফ্যাক্টর সেশন শেষ হয়েছে। আবার সাইন ইন করুন।"
          );
        } else {
          setErrorMessage(
            isEn
              ? err.message || "Invalid authenticator or backup code."
              : "কোডটি সঠিক নয়। আবার চেষ্টা করুন।"
          );
        }
      } else {
        setErrorMessage(
          isEn
            ? "Verification failed. Please try again."
            : "যাচাইকরণ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-admin-login-screen="true"
      className="min-h-screen bg-[#FFFBF4] text-[#16221F] flex flex-col justify-center py-10 px-4 sm:px-6"
    >
      <div className="mx-auto w-full max-w-[420px] space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#525E5A] hover:text-[#16221F] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isEn ? "Back to Store" : "স্টোরে ফিরে যান"}</span>
          </Link>

          <div className="inline-flex items-center border border-[#D8CEBD] bg-[#FFFFFF] rounded p-0.5 text-[13px] font-semibold">
            <button
              type="button"
              onClick={() => setLocale("bn")}
              className={`px-2.5 py-1 rounded transition-colors ${
                locale === "bn"
                  ? "bg-[#16221F] text-[#F5F1E8]"
                  : "text-[#525E5A] hover:text-[#16221F]"
              }`}
            >
              বাং
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`px-2.5 py-1 rounded transition-colors ${
                locale === "en"
                  ? "bg-[#16221F] text-[#F5F1E8]"
                  : "text-[#525E5A] hover:text-[#16221F]"
              }`}
            >
              EN
            </button>
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md overflow-hidden">
          <div className="bg-[#16221F] px-6 py-5 border-b border-[#243631]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#9CC7C5]">
                  One Point Plus · HQ
                </p>
                <h1
                  className={`text-2xl sm:text-[26px] font-semibold tracking-[-0.015em] text-[#F5F1E8] mt-1 ${
                    isEn ? "font-editorial-promo" : "leading-snug"
                  }`}
                >
                  {step === "two_factor"
                    ? isEn
                      ? "Two-Factor Verification"
                      : "২-ফ্যাক্টর যাচাইকরণ"
                    : isEn
                      ? "Operations Console"
                      : "অপারেশনস কনসোল"}
                </h1>
              </div>
              <div className="h-10 w-10 rounded bg-[#0F4C4B] border border-[#9CC7C5]/25 flex items-center justify-center text-[#F5F1E8] shrink-0">
                {step === "two_factor" ? (
                  <KeyRound className="h-5 w-5" strokeWidth={1.75} />
                ) : (
                  <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
                )}
              </div>
            </div>
            <p className="text-[13.5px] text-[#F5F1E8]/80 mt-2 leading-relaxed">
              {step === "two_factor"
                ? isEn
                  ? "Enter the 6-digit code from Google Authenticator."
                  : "গুগল অথেনটিকেটর অ্যাপের ৬ ডিজিটের কোড দিন।"
                : isEn
                  ? "Restricted owner & manager console. Isolated tab session."
                  : "শুধুমাত্র অনুমোদিত ওনার ও ম্যানেজার সাইন-ইন প্রযোজ্য।"}
            </p>
          </div>

          <div className="p-6 space-y-4">
            {sessionMessage && !errorMessage && lockoutSeconds === 0 && (
              <div className="p-3.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[14px] text-[#16221F] font-medium leading-relaxed">
                {sessionMessage}
              </div>
            )}

            {lockoutSeconds > 0 && (
              <div
                role="alert"
                data-admin-lockout-alert="true"
                className="p-3.5 rounded border bg-[#FEE2E2] border-[#FCA5A5] text-[#B42318] text-[14px] flex items-start gap-2.5"
              >
                <Clock className="h-4 w-4 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-semibold">
                    {isEn ? "Login Temporarily Locked" : "লগইন সাময়িকভাবে লক"}
                  </p>
                  <p className="text-[13.5px] tabular-nums">
                    {isEn
                      ? `Retry available in ${formatCountdown(lockoutSeconds)}`
                      : `পুনরায় চেষ্টা করতে পারবেন ${formatCountdown(lockoutSeconds)} পরে`}
                  </p>
                </div>
              </div>
            )}

            {errorMessage && lockoutSeconds === 0 && (
              <div
                role="alert"
                className="p-3.5 rounded border bg-[#FEE2E2]/70 border-[#FCA5A5] text-[#B42318] text-[14px] flex items-start gap-2.5"
              >
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <p className="font-medium leading-relaxed">{errorMessage}</p>
              </div>
            )}

            {step === "credentials" ? (
              <form onSubmit={handleCredentialsSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-username"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5C6662]"
                  >
                    {isEn ? "Admin Email" : "অ্যাডমিন ইমেইল"}
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-[#525E5A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-username"
                      type="email"
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="admin@onepointplus.bd"
                      className="w-full min-h-[44px] pl-10 pr-3.5 bg-[#FFFBF4] border border-[#D8CEBD] focus:border-[#0F4C4B] focus:outline-none rounded text-[15px] text-[#16221F]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5C6662]"
                  >
                    {isEn ? "Password" : "পাসওয়ার্ড"}
                  </label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-[#525E5A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={isEn ? "Enter password" : "পাসওয়ার্ড লিখুন"}
                      className="w-full min-h-[44px] pl-10 pr-11 bg-[#FFFBF4] border border-[#D8CEBD] focus:border-[#0F4C4B] focus:outline-none rounded text-[15px] text-[#16221F]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword
                          ? isEn
                            ? "Hide password"
                            : "পাসওয়ার্ড লুকান"
                          : isEn
                            ? "Show password"
                            : "পাসওয়ার্ড দেখুন"
                      }
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center text-[#525E5A] hover:text-[#16221F]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {turnstileRequired && (
                  <div className="pt-1">
                    <div
                      ref={turnstileContainerRef}
                      data-admin-turnstile="true"
                      className="min-h-[65px] flex items-center justify-center"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || lockoutSeconds > 0}
                  className="w-full min-h-[44px] px-4 py-2.5 bg-[#0F4C4B] hover:bg-[#0B3A39] disabled:opacity-55 text-[#FFFFFF] font-semibold text-[15px] rounded transition-colors active:scale-[0.98]"
                >
                  {loading
                    ? isEn
                      ? "Verifying..."
                      : "যাচাই করা হচ্ছে..."
                    : isEn
                      ? "Sign In to Console"
                      : "কনসোলে সাইন ইন করুন"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleTwoFactorSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-2fa-code"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5C6662]"
                  >
                    {useBackupCode
                      ? isEn
                        ? "Single-Use Recovery Code"
                        : "একবার ব্যবহারযোগ্য ব্যাকআপ কোড"
                      : isEn
                        ? "6-Digit Authenticator Code"
                        : "৬ ডিজিটের অথেনটিকেটর কোড"}
                  </label>
                  <input
                    id="admin-2fa-code"
                    type="text"
                    inputMode={useBackupCode ? "text" : "numeric"}
                    autoComplete="one-time-code"
                    autoFocus
                    maxLength={useBackupCode ? 12 : 6}
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    placeholder={useBackupCode ? "XXXX-XXXX" : "000000"}
                    className="w-full h-12 px-4 text-center tracking-[0.25em] font-semibold tabular-nums bg-[#FFFBF4] border border-[#D8CEBD] focus:border-[#0F4C4B] focus:outline-none rounded text-[18px] text-[#16221F]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || lockoutSeconds > 0}
                  className="w-full min-h-[44px] px-4 py-2.5 bg-[#0F4C4B] hover:bg-[#0B3A39] disabled:opacity-55 text-[#FFFFFF] font-semibold text-[15px] rounded transition-colors active:scale-[0.98]"
                >
                  {loading
                    ? isEn
                      ? "Verifying Code..."
                      : "কোড যাচাই হচ্ছে..."
                    : isEn
                      ? "Verify & Open Console"
                      : "যাচাই করে প্রবেশ করুন"}
                </button>

                <div className="flex items-center justify-between pt-1 text-[13.5px]">
                  <button
                    type="button"
                    onClick={() => {
                      setUseBackupCode((prev) => !prev);
                      setTotpCode("");
                      setErrorMessage(null);
                    }}
                    className="font-semibold text-[#0F4C4B] hover:underline"
                  >
                    {useBackupCode
                      ? isEn
                        ? "Use 6-digit authenticator code"
                        : "৬ ডিজিটের কোড ব্যবহার করুন"
                      : isEn
                        ? "Use a backup recovery code"
                        : "ব্যাকআপ কোড ব্যবহার করুন"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setStep("credentials");
                      setMfaToken("");
                      setTotpCode("");
                      setErrorMessage(null);
                    }}
                    className="font-medium text-[#525E5A] hover:text-[#16221F]"
                  >
                    {isEn ? "Back" : "ফিরে যান"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
