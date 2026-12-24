"use client";

import React, { useState, useEffect } from "react";
import { MessageSquare, Send, CheckCircle2, AlertCircle, Clock, CornerDownRight, Phone, User, Tag } from "lucide-react";
import { api, type CustomerMessage } from "@/lib/api";
import { useStore } from "@/context/StoreProvider";

export default function MessagesPage() {
  const { user, mounted } = useStore();

  const [form, setForm] = useState({
    sender_name: user?.full_name || "",
    sender_contact: user?.mobile || "",
    subject: "",
    message: "",
  });

  const [messages, setMessages] = useState<CustomerMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const loadMyMessages = async (contact?: string) => {
    try {
      const list = await api.getMyMessages(contact || user?.mobile);
      setMessages(list);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        sender_name: user.full_name || prev.sender_name,
        sender_contact: user.mobile || prev.sender_contact,
      }));
      loadMyMessages(user.mobile);
    } else {
      loadMyMessages();
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!form.sender_name.trim() || !form.sender_contact.trim() || !form.message.trim()) {
      setErrorMsg("দয়া করে নাম, যোগাযোগ নম্বর এবং বার্তা পূরণ করুন");
      return;
    }

    setLoading(true);
    try {
      await api.createMessage(form);
      setSuccessMsg("আপনার বার্তা সফলভাবে পাঠানো হয়েছে! One Point Plus শীঘ্রই উত্তর দিবে।");
      setForm((prev) => ({ ...prev, subject: "", message: "" }));
      loadMyMessages(form.sender_contact);
    } catch (err: any) {
      setErrorMsg(err?.message || "বার্তা পাঠাতে সমস্যা হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[900px] px-3 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Banner */}
      <div className="bg-[var(--color-pine)] text-[var(--color-primary-contrast)] p-6 sm:p-8 rounded-[var(--radius-md)] flex items-center justify-between gap-4 shadow-[var(--shadow-overlay)] border border-[#2a3a35]">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 bg-[var(--color-accent)] text-[var(--color-primary-contrast)] px-2.5 py-0.5 rounded-[var(--radius-sm)] text-[12px] font-semibold">
            <MessageSquare className="h-4 w-4" />
            <span>One Point Plus In-App Messaging</span>
          </div>
          <h1 className="text-[24px] sm:text-[30px] font-bold">সরাসরি ইন-অ্যাপ মেসেজিং (Direct Support)</h1>
          <p className="text-[14px] text-[var(--color-header-text)]">
            পোশাকের সাইজ, স্টক, কাস্টম অর্ডার বা ডেলিভারি সম্পর্কে যেকোনো প্রশ্ন করুন—আমরা সরাসরি উত্তর দিচ্ছি।
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-[var(--radius-sm)] text-[14px] flex items-center gap-2">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-[var(--radius-sm)] text-[14px] flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Send Message Form */}
        <div className="lg:col-span-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] p-6 shadow-[var(--shadow-card)] space-y-6">
          <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-3">
            <Send className="h-5 w-5 text-[var(--color-pine)]" />
            <h2 className="text-[18px] font-bold text-[var(--color-text)]">নতুন বার্তা পাঠান</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-[12px] font-semibold text-[var(--color-text-muted)]">আপনার নাম *</label>
              <input
                type="text"
                value={form.sender_name}
                onChange={(e) => setForm({ ...form, sender_name: e.target.value })}
                placeholder="পূর্ণ নাম"
                required
                className="w-full h-10 px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[12px] font-semibold text-[var(--color-text-muted)]">মোবাইল নম্বর / যোগাযোগ *</label>
              <input
                type="text"
                value={form.sender_contact}
                onChange={(e) => setForm({ ...form, sender_contact: e.target.value })}
                placeholder="01712345678"
                required
                className="w-full h-10 px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[12px] font-semibold text-[var(--color-text-muted)]">বিষয় (Subject)</label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="যেমন: পোলো টি-শার্ট সাইজ সম্পর্কে"
                className="w-full h-10 px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[12px] font-semibold text-[var(--color-text-muted)]">আপনার বার্তা (Message) *</label>
              <textarea
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="আপনার জিজ্ঞাসা বিস্তারিত লিখুন..."
                rows={4}
                required
                className="w-full p-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] font-semibold rounded-[var(--radius-sm)] text-[14px] hover:bg-[var(--color-accent)] transition-colors disabled:opacity-50"
            >
              {loading ? "পাঠানো হচ্ছে..." : "বার্তা পাঠান (Send Message)"}
            </button>
          </form>
        </div>

        {/* Message Threads */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] p-6 shadow-[var(--shadow-card)] space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-[var(--color-pine)]" />
                <h2 className="text-[18px] font-bold text-[var(--color-text)]">বার্তা ও উত্তর থ্রেড (Conversations)</h2>
              </div>
              <button
                type="button"
                onClick={() => loadMyMessages(form.sender_contact)}
                className="text-[12px] font-semibold text-[var(--color-pine)] hover:underline"
              >
                রিফ্রেশ করুন
              </button>
            </div>

            {messages.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <MessageSquare className="h-12 w-12 text-[var(--color-text-muted)] mx-auto" />
                <p className="text-[15px] font-semibold text-[var(--color-text)]">কোনো বার্তা পাওয়া যায়নি।</p>
                <p className="text-[13px] text-[var(--color-text-muted)]">বাম পাশের ফর্ম থেকে আপনার প্রথম বার্তা পাঠান।</p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-5 rounded-[var(--radius-sm)] space-y-3"
                  >
                    <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2 text-[13px]">
                      <div className="font-bold text-[var(--color-pine)] flex items-center gap-2">
                        <Tag className="h-4 w-4" />
                        <span>{item.subject || "সাধারণ জিজ্ঞাসা"}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[12px] text-[var(--color-text-muted)]">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{new Date(item.created_at).toLocaleString("bn-BD")}</span>
                      </div>
                    </div>

                    <div className="space-y-1 text-[14px] text-[var(--color-text)]">
                      <p className="font-medium text-[var(--color-text-muted)] text-[12px]">আপনার বার্তা:</p>
                      <p className="bg-[var(--color-surface)] p-3 rounded border border-[var(--color-border)]">{item.message}</p>
                    </div>

                    {item.reply ? (
                      <div className="space-y-1 text-[14px] text-[var(--color-text)] pt-2 border-t border-[var(--color-border)]">
                        <div className="flex items-center gap-1.5 text-[12px] font-bold text-[var(--color-accent)]">
                          <CornerDownRight className="h-4 w-4" />
                          <span>One Point Plus অ্যাডমিন উত্তর:</span>
                        </div>
                        <p className="bg-[var(--color-pine)] text-[var(--color-primary-contrast)] p-3 rounded text-[14px]">
                          {item.reply}
                        </p>
                      </div>
                    ) : (
                      <div className="text-[12px] text-amber-700 bg-amber-50 p-2.5 rounded border border-amber-200">
                        ⏳ অ্যাডমিনের উত্তরের অপেক্ষায় রয়েছে...
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
