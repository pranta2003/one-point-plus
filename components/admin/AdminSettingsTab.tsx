"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  Copy,
  KeyRound,
  Lock,
  Save,
  Settings,
  Shield,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { adminApi } from "@/lib/adminApi";
import type {
  Admin2FASetupResponse,
  AdminStoreSettings,
  AdminUser,
} from "@/types/admin";
import { useStore } from "@/context/StoreProvider";

interface AdminSettingsTabProps {
  adminUser?: AdminUser | null;
  onAdminUserRefresh?: () => Promise<void> | void;
}

const HAS_FRONTEND_TURNSTILE_KEY = Boolean(
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim()
);

export function AdminSettingsTab({
  adminUser,
  onAdminUserRefresh,
}: AdminSettingsTabProps) {
  const { locale } = useStore();
  const isEn = locale === "en";

  // Storefront settings
  const [settings, setSettings] = useState<AdminStoreSettings>({
    id: "default",
    delivery_inside_dhaka: 80,
    delivery_outside_dhaka: 120,
    cod_enabled: true,
    announcement_en:
      "Cash on Delivery nationwide · Inside Dhaka 80 Tk · Outside Dhaka 120 Tk",
    announcement_bn:
      "সারা দেশে ক্যাশ অন ডেলিভারি · ঢাকার ভিতরে ৮০ টাকা · বাইরে ১২০ টাকা",
    support_phone: "",
    support_email: "",
    default_low_stock: 5,
  });
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);
  const [settingsErr, setSettingsErr] = useState<string | null>(null);

  // Security shield status
  const [turnstileBackendActive, setTurnstileBackendActive] = useState(false);

  // Google Authenticator 2FA state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(
    Boolean(adminUser?.two_factor_enabled)
  );
  const [setupData, setSetupData] = useState<Admin2FASetupResponse | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [copiedBackupCodes, setCopiedBackupCodes] = useState(false);
  const [disablePassword, setDisablePassword] = useState("");
  const [disableCode, setDisableCode] = useState("");
  const [showDisableForm, setShowDisableForm] = useState(false);
  const [tfaBusy, setTfaBusy] = useState(false);
  const [tfaMsg, setTfaMsg] = useState<string | null>(null);
  const [tfaErr, setTfaErr] = useState<string | null>(null);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPw, setChangingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);

  useEffect(() => {
    setTwoFactorEnabled(Boolean(adminUser?.two_factor_enabled));
  }, [adminUser?.two_factor_enabled]);

  useEffect(() => {
    Promise.all([
      adminApi.getSettings().then((s) => setSettings(s)),
      adminApi
        .getSecurityConfig()
        .then((cfg) => setTurnstileBackendActive(Boolean(cfg.turnstileEnabled)))
        .catch(() => setTurnstileBackendActive(false)),
    ])
      .catch((err) =>
        setSettingsErr(
          err instanceof Error ? err.message : "Failed to load settings."
        )
      )
      .finally(() => setLoading(false));
  }, []);

  const handleStart2FASetup = async () => {
    setTfaBusy(true);
    setTfaErr(null);
    setTfaMsg(null);
    setBackupCodes(null);
    try {
      const data = await adminApi.setupTwoFactor();
      setSetupData(data);
    } catch (err) {
      setTfaErr(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to initialize 2FA setup."
            : "2FA সেটআপ শুরু করা যায়নি।"
      );
    } finally {
      setTfaBusy(false);
    }
  };

  const handleEnable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setTfaBusy(true);
    setTfaErr(null);
    setTfaMsg(null);
    try {
      const res = await adminApi.enableTwoFactor(verifyCode.trim());
      setTwoFactorEnabled(true);
      setBackupCodes(res.backupCodes);
      setSetupData(null);
      setVerifyCode("");
      setTfaMsg(
        isEn
          ? "Google Authenticator 2FA is now active. Save your 8 recovery codes below!"
          : "গুগল অথেনটিকেটর 2FA চালু হয়েছে। নিচের ৮টি রিকভারি কোড নিরাপদে সংরক্ষণ করুন!"
      );
      await onAdminUserRefresh?.();
    } catch (err) {
      setTfaErr(
        err instanceof Error
          ? err.message
          : isEn
            ? "Invalid 6-digit code."
            : "৬ ডিজিটের কোডটি সঠিক নয়।"
      );
    } finally {
      setTfaBusy(false);
    }
  };

  const handleDisable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setTfaBusy(true);
    setTfaErr(null);
    setTfaMsg(null);
    try {
      await adminApi.disableTwoFactor(disablePassword, disableCode.trim());
      setTwoFactorEnabled(false);
      setShowDisableForm(false);
      setDisablePassword("");
      setDisableCode("");
      setBackupCodes(null);
      setTfaMsg(
        isEn ? "Two-factor authentication disabled." : "2FA বন্ধ করা হয়েছে।"
      );
      await onAdminUserRefresh?.();
    } catch (err) {
      setTfaErr(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to disable 2FA."
            : "2FA বন্ধ করা যায়নি।"
      );
    } finally {
      setTfaBusy(false);
    }
  };

  const handleCopyBackupCodes = async () => {
    if (!backupCodes) return;
    const text = backupCodes.join("\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopiedBackupCodes(true);
    window.setTimeout(() => setCopiedBackupCodes(false), 2000);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    setPwErr(null);

    if (newPassword.length < 12) {
      setPwErr(
        isEn
          ? "New password must be at least 12 characters."
          : "নতুন পাসওয়ার্ড কমপক্ষে ১২ অক্ষরের হতে হবে।"
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwErr(
        isEn
          ? "New password and confirmation do not match."
          : "নতুন পাসওয়ার্ড ও কনফার্মেশন মিলছে না।"
      );
      return;
    }

    setChangingPw(true);
    try {
      const res = await adminApi.changePassword(currentPassword, newPassword);
      setPwMsg(
        res.message ||
          (isEn
            ? "Admin password updated successfully."
            : "অ্যাডমিন পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।")
      );
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPwErr(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to change password."
            : "পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে।"
      );
    } finally {
      setChangingPw(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMsg(null);
    setSettingsErr(null);
    try {
      const updated = await adminApi.updateSettings({
        delivery_inside_dhaka: Number(settings.delivery_inside_dhaka),
        delivery_outside_dhaka: Number(settings.delivery_outside_dhaka),
        cod_enabled: settings.cod_enabled,
        announcement_en: settings.announcement_en,
        announcement_bn: settings.announcement_bn,
        support_phone: settings.support_phone || null,
        support_email: settings.support_email || null,
        default_low_stock: Number(settings.default_low_stock),
      });
      setSettings(updated);
      setSettingsMsg(
        isEn
          ? "Storefront settings saved and published."
          : "স্টোরফ্রন্ট সেটিংস সংরক্ষণ ও প্রকাশ করা হয়েছে।"
      );
    } catch (err) {
      setSettingsErr(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to save settings."
            : "সেটিংস সংরক্ষণ ব্যর্থ হয়েছে।"
      );
    } finally {
      setSavingSettings(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-10 text-center text-[13px] text-[#5B6561]">
        {isEn ? "Loading security & settings..." : "সিকিউরিটি ও সেটিংস লোড হচ্ছে..."}
      </div>
    );
  }

  const turnstileFullyActive =
    turnstileBackendActive && HAS_FRONTEND_TURNSTILE_KEY;

  return (
    <div className="space-y-6">
      {/* Top Security Row: 2FA + Security Shield Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Google Authenticator 2FA Card */}
        <div
          data-admin-2fa-card="true"
          className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#D8CEBD] pb-3">
            <div className="flex items-center gap-2">
              <Smartphone
                className="h-4 w-4 text-[#0F4C4B]"
                strokeWidth={1.75}
              />
              <h2 className="text-[16px] font-semibold text-[#16221F]">
                {isEn
                  ? "Google Authenticator 2FA"
                  : "গুগল অথেনটিকেটর 2FA"}
              </h2>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded border text-[11px] font-semibold ${
                twoFactorEnabled
                  ? "bg-[#DCFCE7] border-[#86EFAC] text-[#067647]"
                  : "bg-[#FEF0C7] border-[#F7D68E] text-[#B54708]"
              }`}
            >
              {twoFactorEnabled
                ? isEn
                  ? "Active"
                  : "চালু আছে"
                : isEn
                  ? "Inactive"
                  : "বন্ধ আছে"}
            </span>
          </div>

          {tfaMsg && (
            <div className="p-3 bg-[#DCFCE7]/60 border border-[#86EFAC] rounded text-[12.5px] font-medium text-[#067647]">
              {tfaMsg}
            </div>
          )}
          {tfaErr && (
            <div className="p-3 bg-[#FEE2E2] border border-[#FCA5A5] rounded text-[12.5px] text-[#B42318]">
              {tfaErr}
            </div>
          )}

          {backupCodes && (
            <div className="p-4 bg-[#FFFBF4] border border-[#0F4C4B] rounded-md space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12.5px] font-semibold text-[#16221F]">
                  {isEn
                    ? "8 Single-Use Recovery Codes (Shown Once)"
                    : "৮টি একবার ব্যবহারযোগ্য রিকভারি কোড"}
                </p>
                <button
                  type="button"
                  onClick={handleCopyBackupCodes}
                  className="inline-flex items-center gap-1 h-8 px-2.5 bg-[#0F4C4B] text-[#FFFFFF] rounded text-[11.5px] font-semibold"
                >
                  {copiedBackupCodes ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {copiedBackupCodes
                      ? isEn
                        ? "Copied"
                        : "কপি হয়েছে"
                      : isEn
                        ? "Copy All"
                        : "সব কপি"}
                  </span>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono text-[13px] tabular-nums">
                {backupCodes.map((code) => (
                  <div
                    key={code}
                    className="px-3 py-1.5 bg-[#FFFFFF] border border-[#D8CEBD] rounded text-center font-semibold text-[#16221F]"
                  >
                    {code}
                  </div>
                ))}
              </div>
            </div>
          )}

          {!twoFactorEnabled && !setupData && (
            <div className="space-y-3">
              <p className="text-[13px] text-[#5B6561] leading-relaxed">
                {isEn
                  ? "Protect your Operations Console with a 6-digit rotating code from Google Authenticator and 8 single-use backup codes."
                  : "গুগল অথেনটিকেটরের ৬ ডিজিটের কোড এবং ৮টি ব্যাকআপ কোড দিয়ে আপনার অ্যাডমিন কনসোল সুরক্ষিত করুন।"}
              </p>
              <button
                type="button"
                data-admin-2fa-setup-btn="true"
                disabled={tfaBusy}
                onClick={handleStart2FASetup}
                className="inline-flex items-center gap-2 h-10 px-4 bg-[#0F4C4B] hover:bg-[#0B3A39] disabled:opacity-60 text-[#FFFFFF] text-[13px] font-semibold rounded"
              >
                <KeyRound className="h-4 w-4" />
                <span>
                  {tfaBusy
                    ? isEn
                      ? "Generating QR..."
                      : "QR তৈরি হচ্ছে..."
                    : isEn
                      ? "Enable 2FA"
                      : "2FA চালু করুন"}
                </span>
              </button>
            </div>
          )}

          {setupData && !twoFactorEnabled && (
            <form onSubmit={handleEnable2FA} className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-4 p-3.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded-md">
                <img
                  src={setupData.qrCodeDataUrl}
                  alt="Google Authenticator QR Code"
                  className="h-40 w-40 bg-[#FFFFFF] p-2 border border-[#D8CEBD] rounded shrink-0"
                />
                <div className="space-y-2 text-[12.5px] min-w-0">
                  <p className="font-semibold text-[#16221F]">
                    {isEn
                      ? "1. Scan with Google Authenticator"
                      : "১. গুগল অথেনটিকেটর দিয়ে স্ক্যান করুন"}
                  </p>
                  <p className="text-[#5B6561]">
                    {isEn
                      ? "Or enter this setup key manually:"
                      : "অথবা এই কী ম্যানুয়ালি যোগ করুন:"}
                  </p>
                  <code className="block px-2.5 py-1.5 bg-[#FFFFFF] border border-[#D8CEBD] rounded text-[11.5px] break-all font-mono text-[#16221F]">
                    {setupData.manualEntryKey}
                  </code>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#5B6561]">
                  {isEn
                    ? "2. Enter 6-digit code to verify & activate"
                    : "২. যাচাই করতে ৬ ডিজিটের কোড দিন"}
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={verifyCode}
                    onChange={(e) => setVerifyCode(e.target.value)}
                    placeholder="000000"
                    className="h-10 w-40 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[16px] tracking-[0.2em] font-semibold tabular-nums text-center"
                  />
                  <button
                    type="submit"
                    disabled={tfaBusy}
                    className="h-10 px-4 bg-[#0F4C4B] hover:bg-[#0B3A39] text-[#FFFFFF] text-[13px] font-semibold rounded"
                  >
                    {tfaBusy
                      ? isEn
                        ? "Activating..."
                        : "চালু হচ্ছে..."
                      : isEn
                        ? "Verify & Activate"
                        : "যাচাই ও চালু করুন"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSetupData(null);
                      setVerifyCode("");
                    }}
                    className="h-10 px-3 border border-[#D8CEBD] rounded text-[12.5px] font-medium text-[#5B6561]"
                  >
                    {isEn ? "Cancel" : "বাতিল"}
                  </button>
                </div>
              </div>
            </form>
          )}

          {twoFactorEnabled && (
            <div className="space-y-3">
              <p className="text-[13px] text-[#5B6561]">
                {isEn
                  ? `TOTP 2FA is protecting this owner account. Remaining single-use backup codes: ${adminUser?.backup_codes_remaining ?? 8}.`
                  : `এই অ্যাডমিন অ্যাকাউন্টে 2FA চালু আছে। অবশিষ্ট ব্যাকআপ কোড: ${adminUser?.backup_codes_remaining ?? 8}টি।`}
              </p>
              {!showDisableForm ? (
                <button
                  type="button"
                  onClick={() => setShowDisableForm(true)}
                  className="h-9 px-3.5 border border-[#FCA5A5] text-[#B42318] hover:bg-[#FEE2E2] rounded text-[12.5px] font-semibold"
                >
                  {isEn ? "Disable 2FA" : "2FA বন্ধ করুন"}
                </button>
              ) : (
                <form
                  onSubmit={handleDisable2FA}
                  className="p-3.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded space-y-2.5"
                >
                  <input
                    type="password"
                    required
                    value={disablePassword}
                    onChange={(e) => setDisablePassword(e.target.value)}
                    placeholder={isEn ? "Current password" : "বর্তমান পাসওয়ার্ড"}
                    className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#D8CEBD] rounded text-[14px]"
                  />
                  <input
                    type="text"
                    required
                    value={disableCode}
                    onChange={(e) => setDisableCode(e.target.value)}
                    placeholder={
                      isEn ? "6-digit authenticator code" : "৬ ডিজিটের কোড"
                    }
                    className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#D8CEBD] rounded text-[14px] tabular-nums"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={tfaBusy}
                      className="h-9 px-4 bg-[#B42318] text-[#FFFFFF] text-[12.5px] font-semibold rounded"
                    >
                      {isEn ? "Confirm Disable" : "বন্ধ নিশ্চিত করুন"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDisableForm(false)}
                      className="h-9 px-3 border border-[#D8CEBD] rounded text-[12.5px]"
                    >
                      {isEn ? "Cancel" : "বাতিল"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Security Shield Status Card */}
        <div
          data-admin-shield-card="true"
          className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-[#D8CEBD] pb-3">
            <Shield className="h-4 w-4 text-[#0F4C4B]" strokeWidth={1.75} />
            <h2 className="text-[16px] font-semibold text-[#16221F]">
              {isEn ? "Security Shield Status" : "সিকিউরিটি শিল্ড স্ট্যাটাস"}
            </h2>
          </div>

          <div className="divide-y divide-[#D8CEBD] text-[13px]">
            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-[#16221F]">
                  {isEn ? "Layer 1 · Secret Admin URL" : "লেয়ার ১ · গোপন অ্যাডমিন URL"}
                </p>
                <p className="text-[12px] text-[#5B6561]">
                  {isEn
                    ? "/admin returns 404 · noindex, nofollow enforced"
                    : "/admin এ ৪0৪ রিটার্ন · সার্চ ইঞ্জিন ব্লকড"}
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded border bg-[#DCFCE7] border-[#86EFAC] text-[#067647] text-[11px] font-semibold shrink-0">
                {isEn ? "Active" : "সক্রিয়"}
              </span>
            </div>

            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-[#16221F]">
                  {isEn ? "Layer 2 · Redis Brute-Force Lockout" : "লেয়ার ২ · রেডিস ব্রুট-ফোর্স লকআউট"}
                </p>
                <p className="text-[12px] text-[#5B6561]">
                  {isEn
                    ? "5 failed tries per IP/email → 30 min HTTP 429 block"
                    : "৫ বার ভুল চেষ্টায় ৩০ মিনিটের জন্য লক"}
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded border bg-[#DCFCE7] border-[#86EFAC] text-[#067647] text-[11px] font-semibold shrink-0">
                {isEn ? "5 tries / 30m" : "৫ বার / ৩০ মি."}
              </span>
            </div>

            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-[#16221F]">
                  {isEn ? "Layer 3 · Cloudflare Turnstile" : "লেয়ার ৩ · ক্লাউডফ্লেয়ার টার্নস্টাইল"}
                </p>
                <p className="text-[12px] text-[#5B6561]">
                  {turnstileFullyActive
                    ? isEn
                      ? "Bot verification active on login"
                      : "লগইনে বট ভেরিফিকেশন চালু আছে"
                    : isEn
                      ? "Ready — add Turnstile keys in Vercel & Render"
                      : "প্রস্তুত — Vercel ও Render-এ Turnstile কী যোগ করুন"}
                </p>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded border text-[11px] font-semibold shrink-0 ${
                  turnstileFullyActive
                    ? "bg-[#DCFCE7] border-[#86EFAC] text-[#067647]"
                    : "bg-[#FEF0C7] border-[#F7D68E] text-[#B54708]"
                }`}
              >
                {turnstileFullyActive
                  ? isEn
                    ? "Active"
                    : "সক্রিয়"
                  : isEn
                    ? "Ready"
                    : "প্রস্তুত"}
              </span>
            </div>

            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-[#16221F]">
                  {isEn ? "JWT Scope & IDOR Guard" : "JWT স্কোপ ও IDOR গার্ড"}
                </p>
                <p className="text-[12px] text-[#5B6561]">
                  {isEn
                    ? "Customer JWTs & MFA tokens rejected with 403"
                    : "কাস্টমার টোকেন ও অসম্পূর্ণ MFA টোকেন ৪0৩ দিয়ে ব্লক"}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-[#DCFCE7] border-[#86EFAC] text-[#067647] text-[11px] font-semibold shrink-0">
                <ShieldCheck className="h-3 w-3" />
                <span>{isEn ? "Active" : "সক্রিয়"}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Storefront Settings + Change Password */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleSaveSettings}
          className="lg:col-span-2 bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-[#D8CEBD] pb-3">
            <Settings className="h-4 w-4 text-[#0F4C4B]" strokeWidth={1.75} />
            <h2 className="text-[16px] font-semibold text-[#16221F]">
              {isEn ? "Live Storefront Settings" : "লাইভ স্টোরফ্রন্ট সেটিংস"}
            </h2>
          </div>

          {settingsMsg && (
            <div className="p-3 bg-[#DCFCE7]/60 border border-[#86EFAC] rounded text-[12.5px] font-medium text-[#067647]">
              {settingsMsg}
            </div>
          )}
          {settingsErr && (
            <div className="p-3 bg-[#FEE2E2] border border-[#FCA5A5] rounded text-[12.5px] text-[#B42318]">
              {settingsErr}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[13px]">
            <div>
              <label className="block text-[11.5px] font-semibold text-[#5B6561] mb-1">
                {isEn
                  ? "Inside Dhaka Fee (Non-Panjabi, Tk)"
                  : "ঢাকার ভিতরে চার্জ (টাকা)"}
              </label>
              <input
                type="number"
                min={0}
                value={settings.delivery_inside_dhaka}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    delivery_inside_dhaka: Number(e.target.value),
                  })
                }
                className="w-full h-10 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold text-[#5B6561] mb-1">
                {isEn
                  ? "Outside Dhaka Fee (Non-Panjabi, Tk)"
                  : "ঢাকার বাইরে চার্জ (টাকা)"}
              </label>
              <input
                type="number"
                min={0}
                value={settings.delivery_outside_dhaka}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    delivery_outside_dhaka: Number(e.target.value),
                  })
                }
                className="w-full h-10 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold text-[#5B6561] mb-1">
                {isEn ? "Default Low-Stock Alert" : "ডিফল্ট কম স্টক সীমা"}
              </label>
              <input
                type="number"
                min={0}
                value={settings.default_low_stock}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    default_low_stock: Number(e.target.value),
                  })
                }
                className="w-full h-10 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-3 text-[13px]">
            <div>
              <label className="block text-[11.5px] font-semibold text-[#5B6561] mb-1">
                {isEn ? "Offer Ribbon Text (Bangla)" : "অফার রিবন টেক্সট (বাংলা)"}
              </label>
              <input
                type="text"
                value={settings.announcement_bn}
                onChange={(e) =>
                  setSettings({ ...settings, announcement_bn: e.target.value })
                }
                className="w-full h-10 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold text-[#5B6561] mb-1">
                {isEn ? "Offer Ribbon Text (English)" : "অফার রিবন টেক্সট (EN)"}
              </label>
              <input
                type="text"
                value={settings.announcement_en}
                onChange={(e) =>
                  setSettings({ ...settings, announcement_en: e.target.value })
                }
                className="w-full h-10 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
            <div>
              <label className="block text-[11.5px] font-semibold text-[#5B6561] mb-1">
                {isEn ? "Support Phone" : "সাপোর্ট ফোন"}
              </label>
              <input
                type="text"
                value={settings.support_phone || ""}
                onChange={(e) =>
                  setSettings({ ...settings, support_phone: e.target.value })
                }
                placeholder="01XXXXXXXXX"
                className="w-full h-10 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold text-[#5B6561] mb-1">
                {isEn ? "Support Email" : "সাপোর্ট ইমেইল"}
              </label>
              <input
                type="email"
                value={settings.support_email || ""}
                onChange={(e) =>
                  setSettings({ ...settings, support_email: e.target.value })
                }
                placeholder="support@onepointplus.bd"
                className="w-full h-10 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 text-[13px] font-medium cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={settings.cod_enabled}
              onChange={(e) =>
                setSettings({ ...settings, cod_enabled: e.target.checked })
              }
            />
            <span>
              {isEn
                ? "Enable Cash on Delivery (COD) at Checkout"
                : "চেকআউটে ক্যাশ অন ডেলিভারি (COD) চালু রাখুন"}
            </span>
          </label>

          <div className="pt-3 border-t border-[#D8CEBD]">
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 h-10 px-5 bg-[#0F4C4B] hover:bg-[#0B3A39] disabled:opacity-60 text-[#FFFFFF] text-[13px] font-semibold rounded"
            >
              <Save className="h-4 w-4" />
              <span>
                {savingSettings
                  ? isEn
                    ? "Saving..."
                    : "সংরক্ষণ হচ্ছে..."
                  : isEn
                    ? "Save Store Settings"
                    : "সেটিংস সংরক্ষণ করুন"}
              </span>
            </button>
          </div>
        </form>

        {/* Change Password Card */}
        <form
          onSubmit={handleChangePassword}
          data-admin-password-card="true"
          className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-5 sm:p-6 space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 border-b border-[#D8CEBD] pb-3">
            <Lock className="h-4 w-4 text-[#B42318]" strokeWidth={1.75} />
            <h2 className="text-[16px] font-semibold text-[#16221F]">
              {isEn ? "Change Password" : "পাসওয়ার্ড পরিবর্তন"}
            </h2>
          </div>

          {pwMsg && (
            <div className="p-3 bg-[#DCFCE7]/60 border border-[#86EFAC] rounded text-[12.5px] font-medium text-[#067647]">
              {pwMsg}
            </div>
          )}
          {pwErr && (
            <div className="p-3 bg-[#FEE2E2] border border-[#FCA5A5] rounded text-[12.5px] text-[#B42318]">
              {pwErr}
            </div>
          )}

          <div className="space-y-3 text-[13px]">
            <div>
              <label className="block text-[11.5px] font-semibold text-[#5B6561] mb-1">
                {isEn ? "Current Password" : "বর্তমান পাসওয়ার্ড"}
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full h-10 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold text-[#5B6561] mb-1">
                {isEn
                  ? "New Password (min 12 chars)"
                  : "নতুন পাসওয়ার্ড (কমপক্ষে ১২ অক্ষর)"}
              </label>
              <input
                type="password"
                required
                minLength={12}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full h-10 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold text-[#5B6561] mb-1">
                {isEn ? "Confirm New Password" : "নতুন পাসওয়ার্ড নিশ্চিত করুন"}
              </label>
              <input
                type="password"
                required
                minLength={12}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-10 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={changingPw}
            className="w-full h-10 bg-[#16221F] hover:bg-[#243631] disabled:opacity-60 text-[#FFFFFF] text-[13px] font-semibold rounded"
          >
            {changingPw
              ? isEn
                ? "Updating..."
                : "আপডেট হচ্ছে..."
              : isEn
                ? "Update Password"
                : "পাসওয়ার্ড আপডেট করুন"}
          </button>
        </form>
      </div>
    </div>
  );
}
