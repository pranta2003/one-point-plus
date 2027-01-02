"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RefreshCw,
  Save,
  Settings,
  Shield,
  ShieldCheck,
  Smartphone,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  X,
} from "lucide-react";
import { adminApi } from "@/lib/adminApi";
import type {
  Admin2FASetupResponse,
  AdminStoreSettings,
  AdminTeamMember,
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

function generateTempPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%";
  const bytes = new Uint8Array(16);
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

export function AdminSettingsTab({
  adminUser,
  onAdminUserRefresh,
}: AdminSettingsTabProps) {
  const { locale } = useStore();
  const isEn = locale === "en";
  const isOwner = adminUser?.role === "OWNER";

  // Storefront settings (OWNER-only)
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

  // Team Access state (OWNER-only)
  const [teamMembers, setTeamMembers] = useState<AdminTeamMember[]>([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [teamMsg, setTeamMsg] = useState<string | null>(null);
  const [teamErr, setTeamErr] = useState<string | null>(null);
  const [showAddManager, setShowAddManager] = useState(false);
  const [mgrFullName, setMgrFullName] = useState("");
  const [mgrEmail, setMgrEmail] = useState("");
  const [mgrPassword, setMgrPassword] = useState("");
  const [showMgrPassword, setShowMgrPassword] = useState(false);
  const [creatingMgr, setCreatingMgr] = useState(false);
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);
  const [resetTarget, setResetTarget] = useState<AdminTeamMember | null>(null);
  const [resetPasswordVal, setResetPasswordVal] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetDisable2fa, setResetDisable2fa] = useState(false);
  const [resettingPw, setResettingPw] = useState(false);
  const [recentCredentials, setRecentCredentials] = useState<{
    fullName: string;
    email: string;
    password: string;
  } | null>(null);
  const [copiedCreds, setCopiedCreds] = useState(false);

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

  const loadTeam = useCallback(async () => {
    if (!isOwner) return;
    setTeamLoading(true);
    setTeamErr(null);
    try {
      const res = await adminApi.getTeam();
      setTeamMembers(res.items || []);
    } catch (err) {
      setTeamErr(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to load team accounts."
            : "টিম তালিকা লোড করা যায়নি।"
      );
    } finally {
      setTeamLoading(false);
    }
  }, [isOwner, isEn]);

  useEffect(() => {
    const tasks: Array<Promise<unknown>> = [
      adminApi
        .getSecurityConfig()
        .then((cfg) => setTurnstileBackendActive(Boolean(cfg.turnstileEnabled)))
        .catch(() => setTurnstileBackendActive(false)),
    ];

    if (isOwner) {
      tasks.push(
        adminApi
          .getSettings()
          .then((s) => setSettings(s))
          .catch((err) =>
            setSettingsErr(
              err instanceof Error ? err.message : "Failed to load settings."
            )
          )
      );
      tasks.push(loadTeam());
    }

    Promise.all(tasks).finally(() => setLoading(false));
  }, [isOwner, loadTeam]);

  const copyTextToClipboard = async (text: string) => {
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
  };

  const handleCreateManager = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeamMsg(null);
    setTeamErr(null);

    if (mgrPassword.length < 12) {
      setTeamErr(
        isEn
          ? "Temporary password must be at least 12 characters."
          : "পাসওয়ার্ড কমপক্ষে ১২ অক্ষরের হতে হবে।"
      );
      return;
    }

    setCreatingMgr(true);
    try {
      const created = await adminApi.createTeamManager({
        full_name: mgrFullName.trim(),
        email: mgrEmail.trim().toLowerCase(),
        password: mgrPassword,
      });
      setRecentCredentials({
        fullName: created.full_name,
        email: created.email,
        password: mgrPassword,
      });
      setMgrFullName("");
      setMgrEmail("");
      setMgrPassword("");
      setShowAddManager(false);
      setTeamMsg(
        isEn
          ? `Manager "${created.full_name}" created. Copy and share their credentials below.`
          : `ম্যানেজার "${created.full_name}" তৈরি হয়েছে। নিচ থেকে লগইন তথ্য কপি করে শেয়ার করুন।`
      );
      await loadTeam();
    } catch (err) {
      setTeamErr(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to create manager account."
            : "ম্যানেজার অ্যাকাউন্ট তৈরি করা যায়নি।"
      );
    } finally {
      setCreatingMgr(false);
    }
  };

  const handleToggleMemberStatus = async (member: AdminTeamMember) => {
    setBusyMemberId(member.id);
    setTeamMsg(null);
    setTeamErr(null);
    try {
      const updated = await adminApi.updateTeamMemberStatus(
        member.id,
        !member.is_active
      );
      setTeamMembers((prev) =>
        prev.map((m) => (m.id === member.id ? updated : m))
      );
      setTeamMsg(
        updated.is_active
          ? isEn
            ? `Reactivated "${updated.full_name}".`
            : `"${updated.full_name}" পুনরায় সক্রিয় করা হয়েছে।`
          : isEn
            ? `Suspended "${updated.full_name}". Active sessions blocked immediately.`
            : `"${updated.full_name}" সাময়িকভাবে স্থগিত করা হয়েছে।`
      );
    } catch (err) {
      setTeamErr(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to update account status."
            : "স্ট্যাটাস পরিবর্তন করা যায়নি।"
      );
    } finally {
      setBusyMemberId(null);
    }
  };

  const handleResetMemberPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setTeamMsg(null);
    setTeamErr(null);

    if (resetPasswordVal.length < 12) {
      setTeamErr(
        isEn
          ? "New password must be at least 12 characters."
          : "নতুন পাসওয়ার্ড কমপক্ষে ১২ অক্ষরের হতে হবে।"
      );
      return;
    }

    setResettingPw(true);
    try {
      const res = await adminApi.resetTeamMemberPassword(resetTarget.id, {
        password: resetPasswordVal,
        disable_2fa: resetDisable2fa,
      });
      setRecentCredentials({
        fullName: res.member.full_name,
        email: res.member.email,
        password: resetPasswordVal,
      });
      setTeamMembers((prev) =>
        prev.map((m) => (m.id === resetTarget.id ? res.member : m))
      );
      setResetTarget(null);
      setResetPasswordVal("");
      setResetDisable2fa(false);
      setTeamMsg(
        isEn
          ? `Password reset for "${res.member.full_name}".`
          : `"${res.member.full_name}"-এর পাসওয়ার্ড রিসেট হয়েছে।`
      );
    } catch (err) {
      setTeamErr(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to reset manager password."
            : "পাসওয়ার্ড রিসেট ব্যর্থ হয়েছে।"
      );
    } finally {
      setResettingPw(false);
    }
  };

  const handleDeleteMember = async (member: AdminTeamMember) => {
    const confirmed = window.confirm(
      isEn
        ? `Permanently remove MANAGER "${member.full_name}" (${member.email})? They will lose access immediately.`
        : `ম্যানেজার "${member.full_name}" (${member.email})-কে স্থায়ীভাবে মুছে ফেলবেন?`
    );
    if (!confirmed) return;

    setBusyMemberId(member.id);
    setTeamMsg(null);
    setTeamErr(null);
    try {
      await adminApi.deleteTeamMember(member.id);
      setTeamMembers((prev) => prev.filter((m) => m.id !== member.id));
      if (resetTarget?.id === member.id) setResetTarget(null);
      setTeamMsg(
        isEn
          ? `Removed manager "${member.full_name}".`
          : `ম্যানেজার "${member.full_name}" মুছে ফেলা হয়েছে।`
      );
    } catch (err) {
      setTeamErr(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to remove team member."
            : "অ্যাকাউন্ট মুছে ফেলা যায়নি।"
      );
    } finally {
      setBusyMemberId(null);
    }
  };

  const handleCopyCredentials = async () => {
    if (!recentCredentials) return;
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://one-point-plus.vercel.app";
    const text = [
      `One Point Plus — Operations Console (MANAGER)`,
      `URL: ${origin}/opp-hq-9x4m`,
      `Name: ${recentCredentials.fullName}`,
      `Email: ${recentCredentials.email}`,
      `Temporary Password: ${recentCredentials.password}`,
    ].join("\n");
    await copyTextToClipboard(text);
    setCopiedCreds(true);
    window.setTimeout(() => setCopiedCreds(false), 2000);
  };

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
      if (isOwner) await loadTeam();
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
      if (isOwner) await loadTeam();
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
    await copyTextToClipboard(backupCodes.join("\n"));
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
            ? "Password updated successfully."
            : "পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।")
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
      <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-10 text-center text-[14.5px] text-[#525E5A]">
        {isEn ? "Loading security & settings..." : "সিকিউরিটি ও সেটিংস লোড হচ্ছে..."}
      </div>
    );
  }

  const turnstileFullyActive =
    turnstileBackendActive && HAS_FRONTEND_TURNSTILE_KEY;

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div>
        <h2
          className={`text-2xl sm:text-[26px] font-semibold tracking-[-0.015em] text-[#16221F] ${
            isEn ? "font-editorial-promo" : "leading-relaxed"
          }`}
        >
          {isEn ? "Settings & Access Security" : "সেটিংস ও অ্যাক্সেস সিকিউরিটি"}
        </h2>
        <p className="text-[13.5px] text-[#525E5A] leading-relaxed mt-0.5">
          {isOwner
            ? isEn
              ? "Manage team manager accounts, storefront controls, 2FA, and credentials"
              : "টিম ম্যানেজার অ্যাক্সেস, স্টোরফ্রন্ট সেটিংস, 2FA এবং পাসওয়ার্ড পরিচালনা করুন"
            : isEn
              ? "Manage your personal password and Google Authenticator 2FA protection"
              : "আপনার ব্যক্তিগত পাসওয়ার্ড ও গুগল অথেনটিকেটর 2FA পরিচালনা করুন"}
        </p>
      </div>

      {/* OWNER-ONLY: Team / Staff Access Card */}
      {isOwner && (
        <section
          data-admin-team-card="true"
          className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8CEBD] pb-4">
            <div className="flex items-start gap-2.5">
              <Users
                className="h-5 w-5 text-[#0F4C4B] shrink-0 mt-1"
                strokeWidth={1.75}
              />
              <div>
                <h3
                  className={`text-[19px] sm:text-[21px] font-semibold tracking-[-0.015em] text-[#16221F] ${
                    isEn ? "font-editorial-promo" : "leading-snug"
                  }`}
                >
                  {isEn ? "Team / Staff Access" : "টিম অ্যাক্সেস — ম্যানেজার"}
                </h3>
                <p className="text-[13.5px] text-[#525E5A] leading-relaxed mt-0.5">
                  {isEn
                    ? "Create separate MANAGER logins for order processing without sharing your OWNER account or 2FA."
                    : "আপনার ওনার অ্যাকাউন্ট বা 2FA শেয়ার না করেই অর্ডার পরিচালনার জন্য আলাদা ম্যানেজার লগইন তৈরি করুন।"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadTeam}
                disabled={teamLoading}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 bg-[#FFFFFF] border border-[#D8CEBD] hover:border-[#16221F] rounded text-[14px] font-semibold text-[#16221F]"
              >
                <RefreshCw
                  className={`h-4 w-4 ${teamLoading ? "animate-spin" : ""}`}
                />
                <span className="hidden sm:inline">
                  {isEn ? "Refresh" : "রিফ্রেশ"}
                </span>
              </button>
              <button
                type="button"
                data-admin-add-manager-btn="true"
                onClick={() => {
                  setShowAddManager((prev) => !prev);
                  setTeamErr(null);
                  if (!mgrPassword) setMgrPassword(generateTempPassword());
                }}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 bg-[#0F4C4B] hover:bg-[#0B3A39] text-[#FFFFFF] rounded text-[14px] font-semibold transition-colors active:scale-[0.98]"
              >
                <UserPlus className="h-4 w-4" />
                <span>{isEn ? "+ Add Manager" : "+ নতুন ম্যানেজার"}</span>
              </button>
            </div>
          </div>

          {teamMsg && (
            <div className="p-3.5 bg-[#DCFCE7]/60 border border-[#86EFAC] rounded text-[14px] font-medium text-[#067647]">
              {teamMsg}
            </div>
          )}
          {teamErr && (
            <div className="p-3.5 bg-[#FEE2E2] border border-[#FCA5A5] rounded text-[14px] text-[#B42318]">
              {teamErr}
            </div>
          )}

          {/* One-Time Credentials Handoff Banner */}
          {recentCredentials && (
            <div
              data-admin-credentials-callout="true"
              className="p-4 bg-[#FFFBF4] border border-[#0F4C4B] rounded-md space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[14.5px] font-semibold text-[#16221F]">
                  {isEn
                    ? `Login Credentials for ${recentCredentials.fullName} (Shown Once)`
                    : `${recentCredentials.fullName}-এর লগইন তথ্য (একবার দেখানো হচ্ছে)`}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-copy-credentials-btn="true"
                    onClick={handleCopyCredentials}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 bg-[#0F4C4B] hover:bg-[#0B3A39] text-[#FFFFFF] rounded text-[13.5px] font-semibold"
                  >
                    {copiedCreds ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    <span>
                      {copiedCreds
                        ? isEn
                          ? "Copied Credentials"
                          : "কপি হয়েছে"
                        : isEn
                          ? "Copy Credentials"
                          : "লগইন তথ্য কপি"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecentCredentials(null)}
                    aria-label={isEn ? "Dismiss credentials" : "বন্ধ করুন"}
                    className="h-9 w-9 inline-flex items-center justify-center border border-[#D8CEBD] rounded bg-[#FFFFFF] text-[#525E5A]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14px]">
                <div className="px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D8CEBD] rounded">
                  <span className="block text-xs uppercase tracking-[0.08em] text-[#5C6662] font-semibold">
                    {isEn ? "Email" : "ইমেইল"}
                  </span>
                  <span className="font-semibold text-[#16221F] break-all">
                    {recentCredentials.email}
                  </span>
                </div>
                <div className="px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D8CEBD] rounded">
                  <span className="block text-xs uppercase tracking-[0.08em] text-[#5C6662] font-semibold">
                    {isEn ? "Temporary Password" : "অস্থায়ী পাসওয়ার্ড"}
                  </span>
                  <code className="font-mono font-semibold text-[#16221F] break-all">
                    {recentCredentials.password}
                  </code>
                </div>
              </div>
            </div>
          )}

          {/* Inline + Add Manager Form */}
          {showAddManager && (
            <form
              onSubmit={handleCreateManager}
              data-admin-add-manager-form="true"
              className="p-4 sm:p-5 bg-[#FFFBF4] border border-[#D8CEBD] rounded-md space-y-4"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-[16px] font-semibold text-[#16221F]">
                  {isEn ? "Create New Manager Account" : "নতুন ম্যানেজার অ্যাকাউন্ট তৈরি"}
                </h4>
                <button
                  type="button"
                  onClick={() => setShowAddManager(false)}
                  className="h-9 w-9 inline-flex items-center justify-center border border-[#D8CEBD] rounded bg-[#FFFFFF] text-[#525E5A]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-[13px] font-semibold text-[#525E5A] mb-1">
                    {isEn ? "Full Name *" : "পূর্ণ নাম *"}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={mgrFullName}
                    onChange={(e) => setMgrFullName(e.target.value)}
                    placeholder={isEn ? "e.g. Tanvir Hasan" : "যেমন: তানভীর হাসান"}
                    className="w-full min-h-[40px] px-3.5 bg-[#FFFFFF] border border-[#D8CEBD] focus:border-[#0F4C4B] focus:outline-none rounded text-[14px] text-[#16221F]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#525E5A] mb-1">
                    {isEn ? "Email Address *" : "ইমেইল ঠিকানা *"}
                  </label>
                  <input
                    type="email"
                    required
                    value={mgrEmail}
                    onChange={(e) => setMgrEmail(e.target.value)}
                    placeholder="manager@onepointplus.bd"
                    className="w-full min-h-[40px] px-3.5 bg-[#FFFFFF] border border-[#D8CEBD] focus:border-[#0F4C4B] focus:outline-none rounded text-[14px] text-[#16221F]"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[13px] font-semibold text-[#525E5A]">
                      {isEn ? "Temporary Password (12+ chars) *" : "পাসওয়ার্ড (১২+ অক্ষর) *"}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMgrPassword(generateTempPassword());
                        setShowMgrPassword(true);
                      }}
                      className="text-[12.5px] font-semibold text-[#0F4C4B] hover:underline"
                    >
                      {isEn ? "Generate" : "তৈরি করুন"}
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showMgrPassword ? "text" : "password"}
                      required
                      minLength={12}
                      value={mgrPassword}
                      onChange={(e) => setMgrPassword(e.target.value)}
                      placeholder="Min 12 characters"
                      className="w-full min-h-[40px] pl-3.5 pr-11 bg-[#FFFFFF] border border-[#D8CEBD] focus:border-[#0F4C4B] focus:outline-none rounded text-[14px] text-[#16221F]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowMgrPassword((prev) => !prev)}
                      aria-label={
                        showMgrPassword
                          ? isEn
                            ? "Hide password"
                            : "পাসওয়ার্ড লুকান"
                          : isEn
                            ? "Show password"
                            : "পাসওয়ার্ড দেখুন"
                      }
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center text-[#525E5A] hover:text-[#16221F]"
                    >
                      {showMgrPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-[13px] text-[#525E5A] leading-relaxed">
                  {isEn
                    ? "Role is strictly locked to MANAGER (Orders, CRM, Read-Only Products; blocked from Settings, Products edit, and Team)."
                    : "ম্যানেজার শুধু অর্ডার, কাস্টমার ও ইনভেন্টরি দেখতে পারবেন; সেটিংস, পণ্য এডিট ও টিম অ্যাক্সেস ব্লক থাকবে।"}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddManager(false)}
                    className="min-h-[40px] px-3.5 py-2 bg-[#FFFFFF] border border-[#D8CEBD] rounded text-[14px] font-semibold text-[#525E5A]"
                  >
                    {isEn ? "Cancel" : "বাতিল"}
                  </button>
                  <button
                    type="submit"
                    disabled={creatingMgr}
                    className="min-h-[40px] px-4 py-2 bg-[#0F4C4B] hover:bg-[#0B3A39] disabled:opacity-60 text-[#FFFFFF] rounded text-[14px] font-semibold"
                  >
                    {creatingMgr
                      ? isEn
                        ? "Creating..."
                        : "তৈরি হচ্ছে..."
                      : isEn
                        ? "Create Manager"
                        : "ম্যানেজার তৈরি করুন"}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Inline Reset Password Form for Selected Manager */}
          {resetTarget && (
            <form
              onSubmit={handleResetMemberPassword}
              className="p-4 sm:p-5 bg-[#FFFBF4] border border-[#0F4C4B] rounded-md space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-[15.5px] font-semibold text-[#16221F]">
                  {isEn
                    ? `Reset Password — ${resetTarget.full_name} (${resetTarget.email})`
                    : `পাসওয়ার্ড রিসেট — ${resetTarget.full_name}`}
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setResetTarget(null);
                    setResetPasswordVal("");
                    setResetDisable2fa(false);
                  }}
                  className="h-9 w-9 inline-flex items-center justify-center border border-[#D8CEBD] rounded bg-[#FFFFFF]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[13px] font-semibold text-[#525E5A]">
                      {isEn ? "New Password (12+ chars)" : "নতুন পাসওয়ার্ড (১২+ অক্ষর)"}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setResetPasswordVal(generateTempPassword());
                        setShowResetPassword(true);
                      }}
                      className="text-[12.5px] font-semibold text-[#0F4C4B] hover:underline"
                    >
                      {isEn ? "Generate" : "তৈরি করুন"}
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showResetPassword ? "text" : "password"}
                      required
                      minLength={12}
                      value={resetPasswordVal}
                      onChange={(e) => setResetPasswordVal(e.target.value)}
                      className="w-full min-h-[40px] pl-3.5 pr-11 bg-[#FFFFFF] border border-[#D8CEBD] rounded text-[14px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetPassword((p) => !p)}
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center text-[#525E5A]"
                    >
                      {showResetPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2.5 min-h-[40px] text-[14px] text-[#16221F] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={resetDisable2fa}
                    onChange={(e) => setResetDisable2fa(e.target.checked)}
                  />
                  <span>
                    {isEn
                      ? "Also disable their 2FA (if phone lost)"
                      : "তাদের 2FA-ও রিসেট করুন (ফোন হারালে)"}
                  </span>
                </label>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={resettingPw}
                  className="min-h-[40px] px-4 py-2 bg-[#16221F] hover:bg-[#243631] text-[#FFFFFF] rounded text-[14px] font-semibold"
                >
                  {resettingPw
                    ? isEn
                      ? "Saving..."
                      : "সংরক্ষণ হচ্ছে..."
                    : isEn
                      ? "Save New Password"
                      : "নতুন পাসওয়ার্ড সংরক্ষণ"}
                </button>
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="min-h-[40px] px-3.5 py-2 bg-[#FFFFFF] border border-[#D8CEBD] rounded text-[14px] font-semibold text-[#525E5A]"
                >
                  {isEn ? "Cancel" : "বাতিল"}
                </button>
              </div>
            </form>
          )}

          {/* Team Members Table / Responsive Cards */}
          {teamLoading && teamMembers.length === 0 ? (
            <p className="py-6 text-center text-[14px] text-[#525E5A]">
              {isEn ? "Loading team accounts..." : "টিম অ্যাকাউন্ট লোড হচ্ছে..."}
            </p>
          ) : (
            <div className="overflow-x-auto border border-[#D8CEBD] rounded-md">
              <table className="w-full text-left text-[14.5px] sm:text-[15px] min-w-[720px]">
                <thead className="bg-[#FFFBF4] border-b border-[#D8CEBD] text-[#5C6662] uppercase text-xs tracking-[0.08em]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">
                      {isEn ? "Member" : "সদস্য"}
                    </th>
                    <th className="py-3 px-4 font-semibold">
                      {isEn ? "Role" : "ভূমিকা"}
                    </th>
                    <th className="py-3 px-4 font-semibold">
                      {isEn ? "Status & 2FA" : "স্ট্যাটাস ও 2FA"}
                    </th>
                    <th className="py-3 px-4 font-semibold">
                      {isEn ? "Last Login" : "সর্বশেষ লগইন"}
                    </th>
                    <th className="py-3 px-4 font-semibold text-right">
                      {isEn ? "Controls" : "নিয়ন্ত্রণ"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8CEBD]">
                  {teamMembers.map((member) => {
                    const isMemberOwner = member.role === "OWNER";
                    const busy = busyMemberId === member.id;
                    return (
                      <tr
                        key={member.id}
                        data-admin-team-row={member.email}
                        className="hover:bg-[#FFFBF4]/70"
                      >
                        <td className="py-3.5 px-4">
                          <p
                            data-admin-primary-cell="true"
                            className="text-[14.5px] sm:text-[15px] font-medium text-[#16221F]"
                          >
                            {member.full_name}
                          </p>
                          <p
                            data-admin-secondary-meta="true"
                            className="text-[13px] sm:text-[13.5px] text-[#525E5A] leading-relaxed"
                          >
                            {member.email}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded border text-[12px] font-semibold uppercase tracking-wider ${
                              isMemberOwner
                                ? "bg-[#16221F] border-[#16221F] text-[#F5F1E8]"
                                : "bg-[#E6F4F1] border-[#A7D7D2] text-[#0F4C4B]"
                            }`}
                          >
                            {member.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded border text-[12px] font-semibold ${
                                member.is_active
                                  ? "bg-[#DCFCE7] border-[#86EFAC] text-[#067647]"
                                  : "bg-[#FEE2E2] border-[#FCA5A5] text-[#B42318]"
                              }`}
                            >
                              {member.is_active
                                ? isEn
                                  ? "Active"
                                  : "সক্রিয়"
                                : isEn
                                  ? "Suspended"
                                  : "স্থগিত"}
                            </span>
                            <span
                              className={`inline-flex px-2 py-0.5 rounded border text-[12px] font-medium ${
                                member.two_factor_enabled
                                  ? "bg-[#DCFCE7]/50 border-[#86EFAC] text-[#067647]"
                                  : "bg-[#FFFBF4] border-[#D8CEBD] text-[#525E5A]"
                              }`}
                            >
                              {member.two_factor_enabled ? "2FA On" : "No 2FA"}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-[13.5px] text-[#525E5A] tabular-nums">
                          {member.last_login_at
                            ? new Date(member.last_login_at).toLocaleString(
                                isEn ? "en-GB" : "bn-BD",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )
                            : isEn
                              ? "Never"
                              : "কখনো নয়"}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          {isMemberOwner ? (
                            <span className="text-[13px] font-medium text-[#525E5A]">
                              {isEn ? "Primary Owner" : "মূল ওনার"}
                            </span>
                          ) : (
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleToggleMemberStatus(member)}
                                className={`inline-flex items-center gap-1 min-h-[36px] px-3 py-1.5 rounded border text-[13px] font-semibold transition-colors ${
                                  member.is_active
                                    ? "bg-[#FEF0C7] border-[#F7D68E] text-[#B54708] hover:bg-[#FDE68A]"
                                    : "bg-[#DCFCE7] border-[#86EFAC] text-[#067647] hover:bg-[#BBF7D0]"
                                }`}
                              >
                                {member.is_active ? (
                                  <>
                                    <UserX className="h-3.5 w-3.5" />
                                    <span>{isEn ? "Suspend" : "স্থগিত"}</span>
                                  </>
                                ) : (
                                  <>
                                    <UserCheck className="h-3.5 w-3.5" />
                                    <span>{isEn ? "Activate" : "চালু"}</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => {
                                  setResetTarget(member);
                                  setResetPasswordVal(generateTempPassword());
                                  setShowResetPassword(true);
                                  setResetDisable2fa(false);
                                }}
                                className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1.5 bg-[#FFFFFF] border border-[#D8CEBD] hover:border-[#16221F] rounded text-[13px] font-semibold text-[#16221F]"
                              >
                                <KeyRound className="h-3.5 w-3.5" />
                                <span>{isEn ? "Reset PW" : "রিসেট"}</span>
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDeleteMember(member)}
                                aria-label={isEn ? "Remove manager" : "মুছে ফেলুন"}
                                className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1.5 bg-[#FFFFFF] border border-[#FCA5A5] hover:bg-[#FEE2E2] rounded text-[13px] font-semibold text-[#B42318]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>{isEn ? "Remove" : "মুছুন"}</span>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Top Security Row: 2FA + Security Shield Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Google Authenticator 2FA Card */}
        <div
          data-admin-2fa-card="true"
          className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#D8CEBD] pb-3.5">
            <div className="flex items-center gap-2">
              <Smartphone
                className="h-5 w-5 text-[#0F4C4B]"
                strokeWidth={1.75}
              />
              <h3
                className={`text-[18px] sm:text-[19px] font-semibold text-[#16221F] ${
                  isEn ? "font-editorial-promo" : ""
                }`}
              >
                {isEn
                  ? "Google Authenticator 2FA"
                  : "গুগল অথেনটিকেটর 2FA"}
              </h3>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded border text-[12px] font-semibold ${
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
            <div className="p-3.5 bg-[#DCFCE7]/60 border border-[#86EFAC] rounded text-[14px] font-medium text-[#067647]">
              {tfaMsg}
            </div>
          )}
          {tfaErr && (
            <div className="p-3.5 bg-[#FEE2E2] border border-[#FCA5A5] rounded text-[14px] text-[#B42318]">
              {tfaErr}
            </div>
          )}

          {backupCodes && (
            <div className="p-4 bg-[#FFFBF4] border border-[#0F4C4B] rounded-md space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[14px] font-semibold text-[#16221F]">
                  {isEn
                    ? "8 Single-Use Recovery Codes (Shown Once)"
                    : "৮টি একবার ব্যবহারযোগ্য রিকভারি কোড"}
                </p>
                <button
                  type="button"
                  onClick={handleCopyBackupCodes}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 bg-[#0F4C4B] text-[#FFFFFF] rounded text-[13px] font-semibold"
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
              <div className="grid grid-cols-2 gap-2 font-mono text-[14px] tabular-nums">
                {backupCodes.map((code) => (
                  <div
                    key={code}
                    className="px-3 py-2 bg-[#FFFFFF] border border-[#D8CEBD] rounded text-center font-semibold text-[#16221F]"
                  >
                    {code}
                  </div>
                ))}
              </div>
            </div>
          )}

          {!twoFactorEnabled && !setupData && (
            <div className="space-y-3.5">
              <p className="text-[14.5px] text-[#525E5A] leading-relaxed">
                {isEn
                  ? "Protect your Operations Console account with a 6-digit rotating code from Google Authenticator and 8 single-use backup codes."
                  : "গুগল অথেনটিকেটরের ৬ ডিজিটের কোড এবং ৮টি ব্যাকআপ কোড দিয়ে আপনার অ্যাডমিন অ্যাকাউন্ট সুরক্ষিত করুন।"}
              </p>
              <button
                type="button"
                data-admin-2fa-setup-btn="true"
                disabled={tfaBusy}
                onClick={handleStart2FASetup}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 bg-[#0F4C4B] hover:bg-[#0B3A39] disabled:opacity-60 text-[#FFFFFF] text-[14px] font-semibold rounded transition-colors active:scale-[0.98]"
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
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-[#FFFBF4] border border-[#D8CEBD] rounded-md">
                <img
                  src={setupData.qrCodeDataUrl}
                  alt="Google Authenticator QR Code"
                  className="h-40 w-40 bg-[#FFFFFF] p-2 border border-[#D8CEBD] rounded shrink-0"
                />
                <div className="space-y-2 text-[14px] min-w-0">
                  <p className="font-semibold text-[#16221F]">
                    {isEn
                      ? "1. Scan with Google Authenticator"
                      : "১. গুগল অথেনটিকেটর দিয়ে স্ক্যান করুন"}
                  </p>
                  <p className="text-[13.5px] text-[#525E5A]">
                    {isEn
                      ? "Or enter this setup key manually:"
                      : "অথবা এই কী ম্যানুয়ালি যোগ করুন:"}
                  </p>
                  <code className="block px-3 py-2 bg-[#FFFFFF] border border-[#D8CEBD] rounded text-[13px] break-all font-mono text-[#16221F]">
                    {setupData.manualEntryKey}
                  </code>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-[#525E5A]">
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
                    className="min-h-[42px] w-40 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[16px] tracking-[0.2em] font-semibold tabular-nums text-center"
                  />
                  <button
                    type="submit"
                    disabled={tfaBusy}
                    className="min-h-[42px] px-4 py-2 bg-[#0F4C4B] hover:bg-[#0B3A39] text-[#FFFFFF] text-[14px] font-semibold rounded"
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
                    className="min-h-[42px] px-3.5 py-2 border border-[#D8CEBD] rounded text-[14px] font-medium text-[#525E5A]"
                  >
                    {isEn ? "Cancel" : "বাতিল"}
                  </button>
                </div>
              </div>
            </form>
          )}

          {twoFactorEnabled && (
            <div className="space-y-3">
              <p className="text-[14.5px] text-[#525E5A] leading-relaxed">
                {isEn
                  ? `TOTP 2FA is protecting your account. Remaining single-use backup codes: ${adminUser?.backup_codes_remaining ?? 8}.`
                  : `আপনার অ্যাকাউন্টে 2FA চালু আছে। অবশিষ্ট ব্যাকআপ কোড: ${adminUser?.backup_codes_remaining ?? 8}টি।`}
              </p>
              {!showDisableForm ? (
                <button
                  type="button"
                  onClick={() => setShowDisableForm(true)}
                  className="min-h-[40px] px-4 py-2 border border-[#FCA5A5] text-[#B42318] hover:bg-[#FEE2E2] rounded text-[14px] font-semibold"
                >
                  {isEn ? "Disable 2FA" : "2FA বন্ধ করুন"}
                </button>
              ) : (
                <form
                  onSubmit={handleDisable2FA}
                  className="p-4 bg-[#FFFBF4] border border-[#D8CEBD] rounded space-y-3"
                >
                  <input
                    type="password"
                    required
                    value={disablePassword}
                    onChange={(e) => setDisablePassword(e.target.value)}
                    placeholder={isEn ? "Current password" : "বর্তমান পাসওয়ার্ড"}
                    className="w-full min-h-[40px] px-3.5 bg-[#FFFFFF] border border-[#D8CEBD] rounded text-[14px]"
                  />
                  <input
                    type="text"
                    required
                    value={disableCode}
                    onChange={(e) => setDisableCode(e.target.value)}
                    placeholder={
                      isEn ? "6-digit authenticator code" : "৬ ডিজিটের কোড"
                    }
                    className="w-full min-h-[40px] px-3.5 bg-[#FFFFFF] border border-[#D8CEBD] rounded text-[14px] tabular-nums"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={tfaBusy}
                      className="min-h-[40px] px-4 py-2 bg-[#B42318] text-[#FFFFFF] text-[14px] font-semibold rounded"
                    >
                      {isEn ? "Confirm Disable" : "বন্ধ নিশ্চিত করুন"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDisableForm(false)}
                      className="min-h-[40px] px-3.5 py-2 border border-[#D8CEBD] rounded text-[14px]"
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
          <div className="flex items-center gap-2 border-b border-[#D8CEBD] pb-3.5">
            <Shield className="h-5 w-5 text-[#0F4C4B]" strokeWidth={1.75} />
            <h3
              className={`text-[18px] sm:text-[19px] font-semibold text-[#16221F] ${
                isEn ? "font-editorial-promo" : ""
              }`}
            >
              {isEn ? "Security Shield Status" : "সিকিউরিটি শিল্ড স্ট্যাটাস"}
            </h3>
          </div>

          <div className="divide-y divide-[#D8CEBD] text-[14.5px]">
            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-[#16221F]">
                  {isEn ? "Layer 1 · Secret Admin URL" : "লেয়ার ১ · গোপন অ্যাডমিন URL"}
                </p>
                <p className="text-[13px] text-[#525E5A] leading-relaxed">
                  {isEn
                    ? "/admin returns 404 · noindex, nofollow enforced"
                    : "/admin এ ৪0৪ রিটার্ন · সার্চ ইঞ্জিন ব্লকড"}
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded border bg-[#DCFCE7] border-[#86EFAC] text-[#067647] text-[12px] font-semibold shrink-0">
                {isEn ? "Active" : "সক্রিয়"}
              </span>
            </div>

            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-[#16221F]">
                  {isEn ? "Layer 2 · Redis Brute-Force Lockout" : "লেয়ার ২ · রেডিস ব্রুট-ফোর্স লকআউট"}
                </p>
                <p className="text-[13px] text-[#525E5A] leading-relaxed">
                  {isEn
                    ? "5 failed tries per IP/email → 30 min HTTP 429 block"
                    : "৫ বার ভুল চেষ্টায় ৩০ মিনিটের জন্য লক"}
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded border bg-[#DCFCE7] border-[#86EFAC] text-[#067647] text-[12px] font-semibold shrink-0">
                {isEn ? "5 tries / 30m" : "৫ বার / ৩০ মি."}
              </span>
            </div>

            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-[#16221F]">
                  {isEn ? "Layer 3 · Cloudflare Turnstile" : "লেয়ার ৩ · ক্লাউডফ্লেয়ার টার্নস্টাইল"}
                </p>
                <p className="text-[13px] text-[#525E5A] leading-relaxed">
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
                className={`px-2.5 py-0.5 rounded border text-[12px] font-semibold shrink-0 ${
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
                <p className="font-medium text-[#16221F]">
                  {isEn ? "RBAC & Instant Kill-Switch" : "RBAC ও তাৎক্ষণিক কিল-সুইচ"}
                </p>
                <p className="text-[13px] text-[#525E5A] leading-relaxed">
                  {isEn
                    ? "OWNER vs MANAGER isolation · suspended JWTs revoked live"
                    : "ওনার ও ম্যানেজার আলাদা অনুমতি · স্থগিত করলে সাথে সাথে লগআউট"}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-[#DCFCE7] border-[#86EFAC] text-[#067647] text-[12px] font-semibold shrink-0">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{isEn ? "Active" : "সক্রিয়"}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: OWNER Storefront Settings + Change Password */}
      <div
        className={`grid grid-cols-1 ${
          isOwner ? "lg:grid-cols-3" : "lg:grid-cols-2"
        } gap-6`}
      >
        {isOwner && (
          <form
            onSubmit={handleSaveSettings}
            data-admin-storefront-settings-card="true"
            className="lg:col-span-2 bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center gap-2 border-b border-[#D8CEBD] pb-3.5">
              <Settings className="h-5 w-5 text-[#0F4C4B]" strokeWidth={1.75} />
              <h3
                className={`text-[18px] sm:text-[19px] font-semibold text-[#16221F] ${
                  isEn ? "font-editorial-promo" : ""
                }`}
              >
                {isEn ? "Live Storefront Settings" : "লাইভ স্টোরফ্রন্ট সেটিংস"}
              </h3>
            </div>

            {settingsMsg && (
              <div className="p-3.5 bg-[#DCFCE7]/60 border border-[#86EFAC] rounded text-[14px] font-medium text-[#067647]">
                {settingsMsg}
              </div>
            )}
            {settingsErr && (
              <div className="p-3.5 bg-[#FEE2E2] border border-[#FCA5A5] rounded text-[14px] text-[#B42318]">
                {settingsErr}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-[14px]">
              <div>
                <label className="block text-[13px] font-semibold text-[#525E5A] mb-1">
                  {isEn
                    ? "Inside Dhaka Fee (Tk)"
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
                  className="w-full min-h-[40px] px-3.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[14px] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-[#525E5A] mb-1">
                  {isEn
                    ? "Outside Dhaka Fee (Tk)"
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
                  className="w-full min-h-[40px] px-3.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[14px] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-[#525E5A] mb-1">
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
                  className="w-full min-h-[40px] px-3.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[14px] tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-3.5 text-[14px]">
              <div>
                <label className="block text-[13px] font-semibold text-[#525E5A] mb-1">
                  {isEn ? "Offer Ribbon Text (Bangla)" : "অফার রিবন টেক্সট (বাংলা)"}
                </label>
                <input
                  type="text"
                  value={settings.announcement_bn}
                  onChange={(e) =>
                    setSettings({ ...settings, announcement_bn: e.target.value })
                  }
                  className="w-full min-h-[40px] px-3.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-[#525E5A] mb-1">
                  {isEn ? "Offer Ribbon Text (English)" : "অফার রিবন টেক্সট (EN)"}
                </label>
                <input
                  type="text"
                  value={settings.announcement_en}
                  onChange={(e) =>
                    setSettings({ ...settings, announcement_en: e.target.value })
                  }
                  className="w-full min-h-[40px] px-3.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[14px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-[14px]">
              <div>
                <label className="block text-[13px] font-semibold text-[#525E5A] mb-1">
                  {isEn ? "Support Phone" : "সাপোর্ট ফোন"}
                </label>
                <input
                  type="text"
                  value={settings.support_phone || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, support_phone: e.target.value })
                  }
                  placeholder="01XXXXXXXXX"
                  className="w-full min-h-[40px] px-3.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[14px] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-[#525E5A] mb-1">
                  {isEn ? "Support Email" : "সাপোর্ট ইমেইল"}
                </label>
                <input
                  type="email"
                  value={settings.support_email || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, support_email: e.target.value })
                  }
                  placeholder="support@onepointplus.bd"
                  className="w-full min-h-[40px] px-3.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[14px]"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-[14.5px] font-medium cursor-pointer pt-1">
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

            <div className="pt-3.5 border-t border-[#D8CEBD]">
              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 bg-[#0F4C4B] hover:bg-[#0B3A39] disabled:opacity-60 text-[#FFFFFF] text-[14px] font-semibold rounded transition-colors active:scale-[0.98]"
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
        )}

        {/* Change Own Password Card (OWNER & MANAGER) */}
        <form
          onSubmit={handleChangePassword}
          data-admin-password-card="true"
          className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-5 sm:p-6 space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 border-b border-[#D8CEBD] pb-3.5">
            <Lock className="h-5 w-5 text-[#B42318]" strokeWidth={1.75} />
            <h3
              className={`text-[18px] sm:text-[19px] font-semibold text-[#16221F] ${
                isEn ? "font-editorial-promo" : ""
              }`}
            >
              {isEn ? "Change Password" : "পাসওয়ার্ড পরিবর্তন"}
            </h3>
          </div>

          {pwMsg && (
            <div className="p-3.5 bg-[#DCFCE7]/60 border border-[#86EFAC] rounded text-[14px] font-medium text-[#067647]">
              {pwMsg}
            </div>
          )}
          {pwErr && (
            <div className="p-3.5 bg-[#FEE2E2] border border-[#FCA5A5] rounded text-[14px] text-[#B42318]">
              {pwErr}
            </div>
          )}

          <div className="space-y-3.5 text-[14px]">
            <div>
              <label className="block text-[13px] font-semibold text-[#525E5A] mb-1">
                {isEn ? "Current Password" : "বর্তমান পাসওয়ার্ড"}
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full min-h-[40px] px-3.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-[#525E5A] mb-1">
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
                className="w-full min-h-[40px] px-3.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-[#525E5A] mb-1">
                {isEn ? "Confirm New Password" : "নতুন পাসওয়ার্ড নিশ্চিত করুন"}
              </label>
              <input
                type="password"
                required
                minLength={12}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full min-h-[40px] px-3.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[14px]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={changingPw}
            className="w-full min-h-[42px] px-4 py-2 bg-[#16221F] hover:bg-[#243631] disabled:opacity-60 text-[#FFFFFF] text-[14px] font-semibold rounded transition-colors active:scale-[0.98]"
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
