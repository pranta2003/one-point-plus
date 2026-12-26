"use client";

import React, { useState } from "react";
import { CheckCircle2, Eye, EyeOff, Loader2, Lock, LogOut, ShieldCheck } from "lucide-react";
import type { UserProfile } from "@/lib/api";

interface ProfileSecurityTabProps {
  user: UserProfile;
  locale: "bn" | "en";
  onUpdatePassword: (password: string) => Promise<void>;
  onLogout: () => void;
}

export function ProfileSecurityTab({
  user,
  locale,
  onUpdatePassword,
  onLogout,
}: ProfileSecurityTabProps) {
  const isGoogle = user.provider === "google";
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSavedMsg("");

    if (newPassword.length < 6) {
      setErrorMsg(
        locale === "bn"
          ? "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।"
          : "Password must be at least 6 characters."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg(
        locale === "bn"
          ? "দুটি পাসওয়ার্ড মেলেনি।"
          : "Passwords do not match."
      );
      return;
    }

    setSaving(true);
    try {
      await onUpdatePassword(newPassword);
      setNewPassword("");
      setConfirmPassword("");
      setSavedMsg(
        locale === "bn"
          ? "পাসওয়ার্ড সফলভাবে আপডেট হয়েছে।"
          : "Password updated successfully."
      );
      setTimeout(() => setSavedMsg(""), 4000);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : locale === "bn"
          ? "পাসওয়ার্ড আপডেট করা যায়নি।"
          : "Could not update password."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-[2px] p-5 sm:p-6 space-y-6">
      <div className="border-b border-[#D8CEBD] pb-3 flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-[#0F4C4B]" aria-hidden="true" />
        <h2 className="text-[16px] font-bold text-[#16221F]">
          {locale === "bn" ? "নিরাপত্তা ও লগইন" : "Security & Sign In"}
        </h2>
      </div>

      {/* Sign-in Provider Card */}
      <div className="bg-[#FFFBF4] border border-[#D8CEBD] rounded-[2px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[12px] text-[#574D43]">
            {locale === "bn" ? "সংযুক্ত অ্যাকাউন্ট মাধ্যম" : "Connected Sign-In Provider"}
          </p>
          <p className="text-[14px] font-bold text-[#16221F] mt-0.5">
            {isGoogle
              ? locale === "bn"
                ? "Google অ্যাকাউন্ট (OAuth)"
                : "Google Account (OAuth)"
              : locale === "bn"
              ? "One Point Plus লোকাল অ্যাকাউন্ট"
              : "One Point Plus Local Account"}
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="h-9 px-4 border border-[#D8CEBD] bg-[#FFFFFF] text-[#B91C1C] text-[12.5px] font-semibold rounded-[2px] hover:border-[#B91C1C] inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{locale === "bn" ? "সাইন আউট" : "Sign Out"}</span>
        </button>
      </div>

      {/* Optional Password Update */}
      <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-[440px]">
        <h3 className="text-[14px] font-bold text-[#16221F] flex items-center gap-2">
          <Lock className="h-4 w-4 text-[#574D43]" aria-hidden="true" />
          <span>
            {locale === "bn"
              ? "পাসওয়ার্ড পরিবর্তন / সেট করুন"
              : "Update or Set Password"}
          </span>
        </h3>

        {savedMsg && (
          <p className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[12.5px] rounded-[2px] flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{savedMsg}</span>
          </p>
        )}
        {errorMsg && (
          <p className="p-3 bg-red-50 border border-red-200 text-red-700 text-[12.5px] rounded-[2px]">
            {errorMsg}
          </p>
        )}

        <div className="space-y-1.5">
          <label className="block text-[12.5px] font-semibold text-[#16221F]">
            {locale === "bn" ? "নতুন পাসওয়ার্ড" : "New Password"}
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-10 pl-3 pr-10 bg-[#FFFBF4] border border-[#D8CEBD] rounded-[2px] text-[13.5px] text-[#16221F] focus:outline-none focus:border-[#16221F]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#574D43] hover:text-[#16221F]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[12.5px] font-semibold text-[#16221F]">
            {locale === "bn" ? "পাসওয়ার্ড নিশ্চিত করুন" : "Confirm Password"}
          </label>
          <input
            type={showPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full h-10 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded-[2px] text-[13.5px] text-[#16221F] focus:outline-none focus:border-[#16221F]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="h-10 px-5 bg-[#16221F] text-[#F5F1EA] text-[13px] font-semibold rounded-[2px] hover:bg-[#0F4C4B] inline-flex items-center gap-2 transition-colors disabled:opacity-50"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{locale === "bn" ? "পাসওয়ার্ড সেভ করুন" : "Update Password"}</span>
        </button>
      </form>
    </div>
  );
}
