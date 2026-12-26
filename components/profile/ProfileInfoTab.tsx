"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Edit3, Loader2 } from "lucide-react";
import type { UserProfile } from "@/lib/api";

interface ProfileInfoTabProps {
  user: UserProfile;
  locale: "bn" | "en";
  onSaveProfile: (patch: Partial<UserProfile>) => Promise<void>;
}

export function ProfileInfoTab({
  user,
  locale,
  onSaveProfile,
}: ProfileInfoTabProps) {
  const [form, setForm] = useState({
    full_name: user.full_name || "",
    mobile: user.mobile || "",
    email: user.email || "",
    address: user.address || "",
    district: user.district || "",
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setForm({
      full_name: user.full_name || "",
      mobile: user.mobile || "",
      email: user.email || "",
      address: user.address || "",
      district: user.district || "",
    });
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    setErrorMsg("");
    try {
      await onSaveProfile(form);
      setSavedMsg(
        locale === "bn"
          ? "আপনার তথ্য সফলভাবে সংরক্ষণ করা হয়েছে।"
          : "Account information saved successfully."
      );
      setTimeout(() => setSavedMsg(""), 4000);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : locale === "bn"
          ? "তথ্য আপডেট করা যায়নি।"
          : "Could not save changes."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full h-10 px-3 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px] text-[13.5px] text-[#1E2421] placeholder:text-[#737373] focus:outline-none focus:border-[#16221F]";

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-5 sm:p-6 space-y-5"
    >
      <div className="border-b border-[#DFD8CA] pb-3 flex items-center gap-2">
        <Edit3 className="h-4 w-4 text-[#8B3A2B]" aria-hidden="true" />
        <h2 className="text-[16px] font-bold text-[#1E2421]">
          {locale === "bn" ? "অ্যাকাউন্ট ও ডেলিভারি তথ্য" : "Account & Delivery Info"}
        </h2>
      </div>

      {savedMsg && (
        <p className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[13px] rounded-[2px] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedMsg}</span>
        </p>
      )}
      {errorMsg && (
        <p className="p-3 bg-red-50 border border-red-200 text-red-700 text-[13px] rounded-[2px]">
          {errorMsg}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-[12.5px] font-semibold text-[#1E2421]">
            {locale === "bn" ? "পূর্ণ নাম" : "Full Name"}
          </label>
          <input
            type="text"
            required
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[12.5px] font-semibold text-[#1E2421]">
            {locale === "bn" ? "মোবাইল নম্বর" : "Mobile Number"}
          </label>
          <input
            type="tel"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            placeholder="01XXXXXXXXX"
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[12.5px] font-semibold text-[#1E2421]">
            {locale === "bn" ? "ইমেল ঠিকানা" : "Email Address"}
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="name@example.com"
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[12.5px] font-semibold text-[#1E2421]">
            {locale === "bn" ? "জেলা" : "District"}
          </label>
          <input
            type="text"
            value={form.district}
            onChange={(e) => setForm({ ...form, district: e.target.value })}
            placeholder={locale === "bn" ? "যেমন: ঢাকা, চট্টগ্রাম" : "e.g. Dhaka, Chattogram"}
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <label className="block text-[12.5px] font-semibold text-[#1E2421]">
            {locale === "bn" ? "বিস্তারিত ডেলিভারি ঠিকানা" : "Delivery Address"}
          </label>
          <textarea
            rows={3}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder={
              locale === "bn"
                ? "বাসা/হোল্ডিং নম্বর, রোড, এলাকা..."
                : "House/Road, Area, Landmark..."
            }
            className="w-full p-3 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px] text-[13.5px] text-[#1E2421] placeholder:text-[#737373] focus:outline-none focus:border-[#16221F]"
          />
        </div>
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="h-10 px-6 bg-[#16221F] text-[#FAF7F2] text-[13px] font-semibold rounded-[2px] hover:bg-[#8B3A2B] inline-flex items-center gap-2 transition-colors disabled:opacity-50"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{locale === "bn" ? "পরিবর্তন সেভ করুন" : "Save Changes"}</span>
        </button>
      </div>
    </form>
  );
}
