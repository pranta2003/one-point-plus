"use client";

import React, { useEffect, useState } from "react";
import { Lock, Save, Settings } from "lucide-react";
import { adminApi } from "@/lib/adminApi";
import type { AdminStoreSettings } from "@/types/admin";
import { useStore } from "@/context/StoreProvider";

export function AdminSettingsTab() {
  const { locale } = useStore();
  const isEn = locale === "en";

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
  const [saving, setSaving] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);
  const [settingsErr, setSettingsErr] = useState<string | null>(null);

  // Change Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPw, setChangingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .getSettings()
      .then((s) => setSettings(s))
      .catch((err) =>
        setSettingsErr(
          err instanceof Error ? err.message : "Failed to load settings."
        )
      )
      .finally(() => setLoading(false));
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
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
          ? "Store settings saved and published."
          : "স্টোর সেটিংস সফলভাবে সংরক্ষিত হয়েছে।"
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
      setSaving(false);
    }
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
          (isEn ? "Password updated successfully." : "পাসওয়ার্ড পরিবর্তন হয়েছে।")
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

  if (loading) {
    return (
      <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-10 text-center text-[13px] text-[#555C56]">
        {isEn ? "Loading settings..." : "সেটিংস লোড হচ্ছে..."}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Store Settings Form */}
      <form
        onSubmit={handleSaveSettings}
        className="lg:col-span-2 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2 border-b border-[#DFD8CA] pb-3">
          <Settings className="h-4 w-4 text-[#16221F]" />
          <h2 className="text-[16px] font-bold text-[#1E2421]">
            {isEn ? "Live Storefront Settings" : "লাইভ স্টোরফ্রন্ট সেটিংস"}
          </h2>
        </div>

        {settingsMsg && (
          <div className="p-3 bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px] text-[12px] font-medium text-[#16221F]">
            {settingsMsg}
          </div>
        )}
        {settingsErr && (
          <div className="p-3 bg-[#8B3A2B]/10 border border-[#8B3A2B]/40 rounded-[2px] text-[12px] text-[#8B3A2B]">
            {settingsErr}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12px]">
          <div>
            <label className="block font-semibold text-[#555C56] mb-1">
              {isEn ? "Inside Dhaka Fee (Tk)" : "ঢাকার ভিতরে চার্জ (টাকা)"}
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
              className="w-full h-9 px-3 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#555C56] mb-1">
              {isEn ? "Outside Dhaka Fee (Tk)" : "ঢাকার বাইরে চার্জ (টাকা)"}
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
              className="w-full h-9 px-3 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#555C56] mb-1">
              {isEn ? "Default Low-Stock Threshold" : "ডিফল্ট কম স্টক সীমা"}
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
              className="w-full h-9 px-3 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px]"
            />
          </div>
        </div>

        <div className="space-y-3 text-[12px]">
          <div>
            <label className="block font-semibold text-[#555C56] mb-1">
              {isEn ? "Announcement Banner (EN)" : "ঘোষণা ব্যানার (EN)"}
            </label>
            <input
              type="text"
              value={settings.announcement_en}
              onChange={(e) =>
                setSettings({ ...settings, announcement_en: e.target.value })
              }
              className="w-full h-9 px-3 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#555C56] mb-1">
              {isEn ? "Announcement Banner (BN)" : "ঘোষণা ব্যানার (বাংলা)"}
            </label>
            <input
              type="text"
              value={settings.announcement_bn}
              onChange={(e) =>
                setSettings({ ...settings, announcement_bn: e.target.value })
              }
              className="w-full h-9 px-3 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
          <div>
            <label className="block font-semibold text-[#555C56] mb-1">
              {isEn ? "Support Phone" : "সাপোর্ট ফোন"}
            </label>
            <input
              type="text"
              value={settings.support_phone || ""}
              onChange={(e) =>
                setSettings({ ...settings, support_phone: e.target.value })
              }
              placeholder="01XXXXXXXXX"
              className="w-full h-9 px-3 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#555C56] mb-1">
              {isEn ? "Support Email" : "সাপোর্ট ইমেইল"}
            </label>
            <input
              type="email"
              value={settings.support_email || ""}
              onChange={(e) =>
                setSettings({ ...settings, support_email: e.target.value })
              }
              placeholder="support@onepointplus.com"
              className="w-full h-9 px-3 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px]"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2.5 text-[12px] font-semibold cursor-pointer pt-1">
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

        <div className="pt-2 border-t border-[#DFD8CA]">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 h-10 px-5 bg-[#16221F] hover:bg-[#23342E] disabled:opacity-60 text-[#FAF7F2] text-[13px] font-semibold rounded-[2px]"
          >
            <Save className="h-4 w-4" />
            <span>
              {saving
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

      {/* Change Admin Password Form */}
      <form
        onSubmit={handleChangePassword}
        className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-5 sm:p-6 space-y-4 h-fit"
      >
        <div className="flex items-center gap-2 border-b border-[#DFD8CA] pb-3">
          <Lock className="h-4 w-4 text-[#8B3A2B]" />
          <h2 className="text-[16px] font-bold text-[#1E2421]">
            {isEn ? "Change Admin Password" : "অ্যাডমিন পাসওয়ার্ড পরিবর্তন"}
          </h2>
        </div>

        {pwMsg && (
          <div className="p-3 bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px] text-[12px] font-medium text-[#16221F]">
            {pwMsg}
          </div>
        )}
        {pwErr && (
          <div className="p-3 bg-[#8B3A2B]/10 border border-[#8B3A2B]/40 rounded-[2px] text-[12px] text-[#8B3A2B]">
            {pwErr}
          </div>
        )}

        <div className="space-y-3 text-[12px]">
          <div>
            <label className="block font-semibold text-[#555C56] mb-1">
              {isEn ? "Current Password" : "বর্তমান পাসওয়ার্ড"}
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full h-9 px-3 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#555C56] mb-1">
              {isEn ? "New Password (min 12 chars)" : "নতুন পাসওয়ার্ড (কমপক্ষে ১২ অক্ষর)"}
            </label>
            <input
              type="password"
              required
              minLength={12}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full h-9 px-3 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#555C56] mb-1">
              {isEn ? "Confirm New Password" : "নতুন পাসওয়ার্ড নিশ্চিত করুন"}
            </label>
            <input
              type="password"
              required
              minLength={12}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full h-9 px-3 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={changingPw}
          className="w-full h-10 bg-[#8B3A2B] hover:bg-[#6E2C20] disabled:opacity-60 text-[#FAF7F2] text-[13px] font-semibold rounded-[2px]"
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
  );
}
