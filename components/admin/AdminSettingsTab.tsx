"use client";

import React, { useState, useEffect } from "react";
import type { SiteSettings } from "@/types";
import { api } from "@/lib/api";

interface AdminSettingsTabProps {
  adminKey?: string;
  onSettingsUpdated?: () => void;
}

export function AdminSettingsTab({ adminKey, onSettingsUpdated }: AdminSettingsTabProps) {
  const [settings, setSettings] = useState<SiteSettings>({
    brand_name: "One Point Plus",
    facebook_page_id: "1571746892679063",
    facebook_page_url: "https://www.facebook.com/profile.php?id=1571746892679063",
    delivery_inside_dhaka_tk: 80,
    delivery_outside_dhaka_tk: 120,
    announcement_bar_bn: "সারা দেশে ক্যাশ অন ডেলিভারি · ঢাকার ভিতরে ৮০ টাকা · বাইরে ১২০ টাকা",
    active_season: "winter",
    contact_phone: null,
    whatsapp_number: null,
    shop_address: null,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    api
      .getSettings()
      .then((s) => setSettings(s))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const updated = await api.updateSettings(settings, adminKey);
      setSettings(updated);
      setMessage("সেটিংস সফলভাবে আপডেট করা হয়েছে!");
      onSettingsUpdated?.();
    } catch (err: any) {
      setMessage(err?.message || "সেটিংস আপডেট করতে সমস্যা হয়েছে");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-[var(--color-text-muted)]">লোড হচ্ছে...</div>;
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-[20px] font-bold text-[var(--color-text)]">
          স্টোর সেটিংস (Store Settings)
        </h2>
        <p className="text-[13px] text-[var(--color-text-muted)]">
          ডেলিভারি চার্জ, ফেসবুক পেজ লিংক এবং অন্যান্য গ্লোবাল সেটিংস কনফিগার করুন
        </p>
      </div>

      {message && (
        <div className="bg-[var(--color-ivory)] border border-[var(--color-border)] text-[var(--color-text)] px-4 py-3 rounded-[var(--radius-sm)] text-[13px] font-medium">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 bg-[var(--color-bg)] border border-[var(--color-border)] p-6 rounded-[var(--radius-sm)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
              Brand Name
            </label>
            <input aria-label="Input field"
              type="text"
              value={settings.brand_name}
              disabled
              className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px] opacity-70" />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
              Active Season
            </label>
            <select
              value={settings.active_season}
              onChange={(e) => setSettings({ ...settings, active_season: e.target.value as any })}
              className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
            >
              <option value="winter">Winter (শীতকাল)</option>
              <option value="summer">Summer (গ্রীষ্মকাল)</option>
              <option value="all">All Year (সারাবছর)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
              Facebook Page ID
            </label>
            <input aria-label="Input field"
              type="text"
              value={settings.facebook_page_id}
              onChange={(e) => setSettings({ ...settings, facebook_page_id: e.target.value })}
              className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]" />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
              Facebook Page URL
            </label>
            <input aria-label="Input field"
              type="text"
              value={settings.facebook_page_url}
              onChange={(e) => setSettings({ ...settings, facebook_page_url: e.target.value })}
              className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
              Inside Dhaka Delivery Charge (Tk) *
            </label>
            <input aria-label="Input field"
              type="number"
              value={settings.delivery_inside_dhaka_tk}
              onChange={(e) => setSettings({ ...settings, delivery_inside_dhaka_tk: Number(e.target.value) || 0 })}
              className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]" />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
              Outside Dhaka Delivery Charge (Tk) *
            </label>
            <input aria-label="Input field"
              type="number"
              value={settings.delivery_outside_dhaka_tk}
              onChange={(e) => setSettings({ ...settings, delivery_outside_dhaka_tk: Number(e.target.value) || 0 })}
              className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]" />
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
            Announcement Bar (বাংলা ঘোষণা)
          </label>
          <input aria-label="Input field"
            type="text"
            value={settings.announcement_bar_bn}
            onChange={(e) => setSettings({ ...settings, announcement_bar_bn: e.target.value })}
            className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
              Contact Phone (ঐচ্ছিক)
            </label>
            <input aria-label="017..."
              type="text"
              value={settings.contact_phone ?? ""}
              onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value || null })}
              placeholder="017..."
              className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]" />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
              WhatsApp Number (ঐচ্ছিক)
            </label>
            <input aria-label="017..."
              type="text"
              value={settings.whatsapp_number ?? ""}
              onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value || null })}
              placeholder="017..."
              className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]" />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
              Shop Address (ঐচ্ছিক)
            </label>
            <input aria-label="Dhaka, Bangladesh"
              type="text"
              value={settings.shop_address ?? ""}
              onChange={(e) => setSettings({ ...settings, shop_address: e.target.value || null })}
              placeholder="Dhaka, Bangladesh"
              className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]" />
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--color-border)] flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="h-10 px-6 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] rounded-[var(--radius-sm)] text-[13px] font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "সংরক্ষণ হচ্ছে..." : "সেটিংস সংরক্ষণ করুন (Save Settings)"}
          </button>
        </div>
      </form>
    </div>
  );
}
