"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, MessageSquare, Phone, RefreshCw, Send, User } from "lucide-react";
import { adminApi } from "@/lib/adminApi";
import type { AdminSupportMessage } from "@/types/admin";
import { useStore } from "@/context/StoreProvider";

interface AdminMessagesTabProps {
  onRefreshStats?: () => void;
}

type MsgStatusFilter = "" | "open" | "replied" | "closed";

export function AdminMessagesTab({ onRefreshStats }: AdminMessagesTabProps) {
  const { locale } = useStore();
  const isEn = locale === "en";

  const [messages, setMessages] = useState<AdminSupportMessage[]>([]);
  const [openCount, setOpenCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState<MsgStatusFilter>("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getMessages({
        status: statusFilter || undefined,
        page,
        limit: 20,
      });
      setMessages(res.items);
      setOpenCount(res.open_count || 0);
      setTotalPages(Math.max(1, res.total_pages));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to load messages."
            : "বার্তা লোড করতে সমস্যা হয়েছে।"
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page, isEn]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleReply = async (id: string) => {
    const text = (replyDrafts[id] || "").trim();
    if (!text) return;
    setBusyId(id);
    setError(null);
    try {
      await adminApi.replyMessage(id, text, "replied");
      setReplyDrafts((prev) => ({ ...prev, [id]: "" }));
      await loadMessages();
      onRefreshStats?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reply.");
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkClosed = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      await adminApi.updateMessageStatus(id, "closed");
      await loadMessages();
      onRefreshStats?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setBusyId(null);
    }
  };

  const filters: Array<{ id: MsgStatusFilter; label: string }> = [
    { id: "", label: isEn ? "All" : "সব" },
    { id: "open", label: isEn ? `Open (${openCount})` : `খোলা (${openCount})` },
    { id: "replied", label: isEn ? "Replied" : "উত্তর দেওয়া" },
    { id: "closed", label: isEn ? "Closed" : "বন্ধ" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-bold text-[#1E2421]">
            {isEn ? "Customer Support Messages" : "গ্রাহক সাপোর্ট বার্তা"}
          </h2>
          <p className="text-[12px] text-[#555C56] tabular-nums">
            {openCount} {isEn ? "open inquiries awaiting response" : "টি খোলা বার্তা"}
          </p>
        </div>
        <button
          type="button"
          onClick={loadMessages}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#16221F] text-[#FAF7F2] rounded-[2px] text-[12px] font-semibold"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>{isEn ? "Refresh" : "রিফ্রেশ"}</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px] p-3">
        {filters.map((f) => (
          <button
            key={f.id || "all"}
            type="button"
            onClick={() => {
              setPage(1);
              setStatusFilter(f.id);
            }}
            className={`h-8 px-3 rounded-[2px] text-[12px] font-semibold border transition-colors ${
              statusFilter === f.id
                ? "bg-[#16221F] text-[#FAF7F2] border-[#16221F]"
                : "bg-[#FFFDF9] text-[#1E2421] border-[#DFD8CA] hover:border-[#16221F]"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3 bg-[#8B3A2B]/10 border border-[#8B3A2B]/40 text-[#8B3A2B] rounded-[2px] text-[12px]">
          {error}
        </div>
      )}

      {loading && messages.length === 0 ? (
        <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-10 text-center text-[13px] text-[#555C56]">
          {isEn ? "Loading messages..." : "বার্তা লোড হচ্ছে..."}
        </div>
      ) : messages.length === 0 ? (
        <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-10 text-center text-[13px] text-[#555C56]">
          <MessageSquare className="h-7 w-7 mx-auto mb-2 opacity-40" />
          {isEn ? "No support messages found." : "কোনো বার্তা পাওয়া যায়নি।"}
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFD8CA] pb-2.5 text-[12px]">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-bold text-[#16221F] inline-flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" />
                    {m.sender_name}
                  </span>
                  <span className="text-[#555C56] inline-flex items-center gap-1 tabular-nums">
                    <Phone className="h-3.5 w-3.5" />
                    {m.sender_contact}
                  </span>
                  {m.user?.email && (
                    <span className="text-[11px] text-[#555C56]">
                      ({m.user.email})
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[#555C56] tabular-nums">
                    {new Date(m.created_at).toLocaleString()}
                  </span>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-[2px] border ${
                      m.status === "open"
                        ? "bg-[#8B3A2B]/10 border-[#8B3A2B]/30 text-[#8B3A2B]"
                        : m.status === "replied"
                          ? "bg-[#D9B44A]/25 border-[#D9B44A] text-[#16221F]"
                          : "bg-[#F3EFE6] border-[#DFD8CA] text-[#555C56]"
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-[13px] font-bold text-[#1E2421]">{m.subject}</p>
                <p className="text-[13px] text-[#1E2421] mt-1 whitespace-pre-wrap">
                  {m.message}
                </p>
              </div>

              {m.admin_reply && (
                <div className="bg-[#F3EFE6] border-l-2 border-[#16221F] p-3 text-[12px]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#555C56]">
                    {isEn ? "Admin Reply" : "অ্যাডমিন উত্তর"}
                  </p>
                  <p className="text-[#1E2421] mt-0.5 whitespace-pre-wrap">
                    {m.admin_reply}
                  </p>
                </div>
              )}

              {m.status !== "closed" && (
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    type="text"
                    value={replyDrafts[m.id] || ""}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({ ...prev, [m.id]: e.target.value }))
                    }
                    placeholder={
                      isEn ? "Write a reply to customer..." : "গ্রাহককে উত্তর লিখুন..."
                    }
                    className="flex-1 h-9 px-3 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px] text-[12px]"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === m.id || !(replyDrafts[m.id] || "").trim()}
                      onClick={() => handleReply(m.id)}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#16221F] hover:bg-[#23342E] disabled:opacity-50 text-[#FAF7F2] rounded-[2px] text-[12px] font-semibold"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{isEn ? "Send Reply" : "উত্তর পাঠান"}</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === m.id}
                      onClick={() => handleMarkClosed(m.id)}
                      className="inline-flex items-center gap-1.5 h-9 px-3 bg-[#FFFDF9] border border-[#DFD8CA] hover:border-[#16221F] rounded-[2px] text-[12px] font-semibold"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isEn ? "Mark Closed" : "বন্ধ করুন"}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-[12px]">
          <span className="text-[#555C56] tabular-nums">
            {isEn ? `Page ${page} of ${totalPages}` : `পৃষ্ঠা ${page} / ${totalPages}`}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-8 px-3 bg-[#FFFDF9] border border-[#DFD8CA] disabled:opacity-50 rounded-[2px] font-semibold"
            >
              {isEn ? "Previous" : "পূর্ববর্তী"}
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 px-3 bg-[#FFFDF9] border border-[#DFD8CA] disabled:opacity-50 rounded-[2px] font-semibold"
            >
              {isEn ? "Next" : "পরবর্তী"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
