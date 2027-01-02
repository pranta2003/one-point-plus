"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Lock, ShieldAlert, ShieldCheck, User } from "lucide-react";
import { adminApi, AdminApiError } from "@/lib/adminApi";
import type { AdminUser } from "@/types/admin";
import { useStore } from "@/context/StoreProvider";

interface AdminLoginProps {
  onSuccess: (admin: AdminUser) => void;
  sessionMessage?: string | null;
}

export function AdminLogin({ onSuccess, sessionMessage }: AdminLoginProps) {
  const { locale, setLocale } = useStore();
  const isEn = locale === "en";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorState, setErrorState] = useState<{
    message: string;
    kind: "auth" | "locked" | "rate" | "general";
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setErrorState({
        kind: "auth",
        message: isEn
          ? "Enter both your User ID and Password."
          : "অনুগ্রহ করে ইউজার আইডি ও পাসওয়ার্ড দিন।",
      });
      return;
    }

    setLoading(true);
    setErrorState(null);
    try {
      const res = await adminApi.login(username.trim(), password);
      onSuccess(res.admin);
    } catch (err) {
      if (err instanceof AdminApiError) {
        if (err.code === "ACCOUNT_LOCKED") {
          setErrorState({ kind: "locked", message: err.message });
        } else if (err.code === "RATE_LIMIT_EXCEEDED" || err.status === 429) {
          setErrorState({ kind: "rate", message: err.message });
        } else if (err.status === 401 || err.code === "INVALID_CREDENTIALS") {
          setErrorState({
            kind: "auth",
            message: isEn
              ? err.message || "Invalid User ID or Password."
              : "ভুল ইউজার আইডি অথবা পাসওয়ার্ড।",
          });
        } else {
          setErrorState({ kind: "general", message: err.message });
        }
      } else {
        setErrorState({
          kind: "general",
          message: isEn
            ? "Unable to reach the authentication server."
            : "অথেনটিকেশন সার্ভারের সাথে সংযোগ করা যায়নি।",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-104px)] bg-[#FAF7F2] flex flex-col justify-center py-10 px-4 sm:px-6">
      <div className="mx-auto w-full max-w-[440px] space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#555C56] hover:text-[#16221F] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{isEn ? "Back to Storefront" : "স্টোরে ফিরে যান"}</span>
          </Link>

          <div className="inline-flex items-center border border-[#DFD8CA] bg-[#FFFDF9] rounded-[2px] p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setLocale("bn")}
              className={`px-2 py-1 rounded-[2px] transition-colors ${
                locale === "bn"
                  ? "bg-[#16221F] text-[#FAF7F2]"
                  : "text-[#555C56] hover:text-[#16221F]"
              }`}
            >
              বাং
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`px-2 py-1 rounded-[2px] transition-colors ${
                locale === "en"
                  ? "bg-[#16221F] text-[#FAF7F2]"
                  : "text-[#555C56] hover:text-[#16221F]"
              }`}
            >
              EN
            </button>
          </div>
        </div>

        <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] overflow-hidden">
          <div className="bg-[#16221F] px-6 py-5 border-b border-[#23342E]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D9B44A]">
                  One Point Plus
                </p>
                <h1 className="text-[20px] font-bold text-[#FAF7F2] mt-1">
                  {isEn ? "Business Operations Console" : "বিজনেস অপারেশনস কনসোল"}
                </h1>
              </div>
              <div className="h-10 w-10 rounded-[2px] bg-[#23342E] border border-[#D9B44A]/40 flex items-center justify-center text-[#D9B44A]">
                <ShieldCheck className="h-5 w-5" />
              </div>
            </div>
            <p className="text-[12px] text-[#FAF7F2]/75 mt-1.5">
              {isEn
                ? "Authorized owner sign-in required. Session is isolated to this browser tab."
                : "শুধুমাত্র অনুমোদিত ওনার সাইন-ইন প্রযোজ্য।"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {sessionMessage && !errorState && (
              <div className="p-3 bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px] text-[12px] text-[#1E2421] font-medium">
                {sessionMessage}
              </div>
            )}

            {errorState && (
              <div
                role="alert"
                className={`p-3.5 rounded-[2px] border text-[13px] flex items-start gap-2.5 ${
                  errorState.kind === "locked" || errorState.kind === "rate"
                    ? "bg-[#8B3A2B]/10 border-[#8B3A2B]/40 text-[#8B3A2B]"
                    : "bg-[#8B3A2B]/5 border-[#8B3A2B]/30 text-[#8B3A2B]"
                }`}
              >
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    {errorState.kind === "locked"
                      ? isEn
                        ? "Account Temporarily Locked"
                        : "অ্যাকাউন্ট সাময়িকভাবে লক"
                      : errorState.kind === "rate"
                        ? isEn
                          ? "Too Many Attempts"
                          : "অতিরিক্ত চেষ্টা"
                        : isEn
                          ? "Sign-In Failed"
                          : "সাইন-ইন ব্যর্থ হয়েছে"}
                  </p>
                  <p className="text-[12px] mt-0.5 opacity-90">{errorState.message}</p>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="admin-username"
                className="block text-[12px] font-semibold uppercase tracking-[0.04em] text-[#1E2421]"
              >
                {isEn ? "Admin Email / User ID" : "অ্যাডমিন ইমেইল / ইউজার আইডি"}
              </label>
              <div className="relative">
                <User className="h-4 w-4 text-[#555C56] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={
                    isEn
                      ? "Enter admin email or user ID"
                      : "অ্যাডমিন ইমেইল বা ইউজার আইডি লিখুন"
                  }
                  className="w-full h-11 pl-9 pr-3 bg-[#FAF7F2] border border-[#DFD8CA] focus:border-[#16221F] focus:outline-none rounded-[2px] text-[14px] text-[#1E2421]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-[12px] font-semibold uppercase tracking-[0.04em] text-[#1E2421]"
              >
                {isEn ? "Password" : "পাসওয়ার্ড"}
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-[#555C56] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isEn ? "Enter password" : "পাসওয়ার্ড লিখুন"}
                  className="w-full h-11 pl-9 pr-11 bg-[#FAF7F2] border border-[#DFD8CA] focus:border-[#16221F] focus:outline-none rounded-[2px] text-[14px] text-[#1E2421]"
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
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center text-[#555C56] hover:text-[#16221F]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-[#16221F] hover:bg-[#23342E] disabled:opacity-60 text-[#FAF7F2] font-semibold text-[14px] rounded-[2px] transition-colors flex items-center justify-center gap-2"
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
        </div>
      </div>
    </div>
  );
}
