"use client";

import React, { useState, useEffect } from "react";
import { MessageSquare, Send, CheckCircle2, AlertCircle, Clock, User, Phone, Tag, CornerDownRight } from "lucide-react";
import { api, type CustomerMessage } from "@/lib/api";

interface AdminMessagesTabProps {
  adminKey: string;
  onRefreshStats?: () => void;
}

export function AdminMessagesTab({ adminKey, onRefreshStats }: AdminMessagesTabProps) {
  const [messages, setMessages] = useState<CustomerMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const loadMessages = async () => {
    setLoading(true);
    try {
      const list = await api.getAdminMessages(adminKey);
      setMessages(list);
    } catch (err: any) {
      setErrorMsg(err?.message || "বার্তা লোড করতে সমস্যা হয়েছে");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, [adminKey]);

  const handleReplySubmit = async (id: string) => {
    const text = replyInputs[id];
    if (!text || !text.trim()) return;
    setReplyingId(id);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await api.replyAdminMessage(id, text.trim(), adminKey);
      setSuccessMsg("সফলভাবে উত্তর পাঠানো হয়েছে!");
      setReplyInputs({ ...replyInputs, [id]: "" });
      await loadMessages();
      if (onRefreshStats) onRefreshStats();
    } catch (err: any) {
      setErrorMsg(err?.message || "উত্তর পাঠাতে সমস্যা হয়েছে");
    } finally {
      setReplyingId(null);
    }
  };

  const pendingCount = messages.filter((m) => m.status === "pending").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--color-ivory)] p-6 rounded-[var(--radius-md)] border border-[var(--color-border)]">
        <div>
          <h2 className="text-[20px] font-bold text-[var(--color-text)] flex items-center gap-2">
            <MessageSquare className="h-6 w-6 text-[var(--color-pine)]" />
            <span>গ্রাহক বার্তা ইনবক্স (Customer Messages)</span>
          </h2>
          <p className="text-[13px] text-[var(--color-text-muted)]">
            গ্রাহকদের পাঠানো সমস্ত ইন-অ্যাপ জিজ্ঞাসা পড়ুন এবং সরাসরি উত্তর দিন।
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] rounded-full text-[13px] font-semibold tabular-nums">
            Pending: {pendingCount}
          </span>
          <button
            type="button"
            onClick={loadMessages}
            className="h-10 px-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[13px] font-semibold hover:bg-[var(--color-border)]/50"
          >
            রিফ্রেশ
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-[var(--radius-sm)] text-[14px]">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-[var(--radius-sm)] text-[14px]">
          {successMsg}
        </div>
      )}

      {loading && messages.length === 0 ? (
        <p className="text-[14px] text-[var(--color-text-muted)] text-center py-12">বার্তা লোড হচ্ছে...</p>
      ) : messages.length === 0 ? (
        <div className="text-center py-12 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] space-y-2">
          <MessageSquare className="h-10 w-10 text-[var(--color-text-muted)] mx-auto" />
          <p className="text-[15px] font-semibold text-[var(--color-text)]">কোনো গ্রাহক বার্তা নেই।</p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((item) => (
            <div
              key={item.id}
              className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] p-6 shadow-[var(--shadow-card)] space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3 text-[13px]">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-[var(--color-pine)] flex items-center gap-1.5">
                    <User className="h-4 w-4" /> {item.sender_name}
                  </span>
                  <span className="text-[var(--color-text-muted)] flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" /> {item.sender_contact}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2.5 py-0.5 rounded text-[11px] font-bold uppercase ${
                      item.status === "pending"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {item.status}
                  </span>
                  <span className="text-[var(--color-text-muted)] flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {new Date(item.created_at).toLocaleString("bn-BD")}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[14px] font-bold text-[var(--color-text)]">
                  <Tag className="h-4 w-4 text-[var(--color-pine)]" />
                  <span>{item.subject || "সাধারণ জিজ্ঞাসা"}</span>
                </div>
                <p className="p-3.5 bg-[var(--color-ivory)] rounded-[var(--radius-sm)] border border-[var(--color-border)] text-[14px] text-[var(--color-text)]">
                  {item.message}
                </p>
              </div>

              {item.reply && (
                <div className="p-3.5 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] rounded-[var(--radius-sm)] space-y-1">
                  <div className="flex items-center gap-1 text-[12px] font-bold text-[var(--color-accent)]">
                    <CornerDownRight className="h-4 w-4" />
                    <span>আপনার উত্তর ({new Date(item.replied_at || "2026-01-01T00:00:00.000Z").toLocaleString("bn-BD")}):</span>
                  </div>
                  <p className="text-[14px]">{item.reply}</p>
                </div>
              )}

              {/* Reply Input Form */}
              <div className="pt-2 border-t border-[var(--color-border)] space-y-2">
                <label className="block text-[12px] font-semibold text-[var(--color-text-muted)]">
                  {item.reply ? "উত্তর সংশোধন করুন / নতুন উত্তর দিন" : "উত্তর লিখুন (Reply to customer)"}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyInputs[item.id] ?? ""}
                    onChange={(e) => setReplyInputs({ ...replyInputs, [item.id]: e.target.value })}
                    placeholder="এখানে উত্তর লিখুন..."
                    className="flex-1 h-10 px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
                  />
                  <button
                    type="button"
                    disabled={replyingId === item.id}
                    onClick={() => handleReplySubmit(item.id)}
                    className="inline-flex items-center gap-1.5 h-10 px-5 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] font-semibold rounded-[var(--radius-sm)] text-[13px] hover:bg-[var(--color-accent)] transition-colors disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    <span>{replyingId === item.id ? "পাঠানো হচ্ছে..." : "উত্তর পাঠান"}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
