"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, RefreshCw, Search, ShieldAlert } from "lucide-react";
import { adminApi } from "@/lib/adminApi";
import type {
  AdminAuditEntry,
  AdminChatLog,
  AdminConsentLog,
  AdminSubscriber,
} from "@/types/admin";
import { useStore } from "@/context/StoreProvider";

type LogsSubTab = "chat" | "subscribers" | "consent" | "audit";

export function AdminLogsTab() {
  const { locale } = useStore();
  const isEn = locale === "en";

  const [subTab, setSubTab] = useState<LogsSubTab>("chat");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Chat logs
  const [chatLogs, setChatLogs] = useState<AdminChatLog[]>([]);
  const [blockedOnly, setBlockedOnly] = useState(false);
  const [blockedCount, setBlockedCount] = useState(0);
  const [chatQuery, setChatQuery] = useState("");

  // Subscribers
  const [subscribers, setSubscribers] = useState<AdminSubscriber[]>([]);
  const [subSummary, setSubSummary] = useState({ total: 0, email: 0, whatsapp: 0 });

  // Consent logs
  const [consentLogs, setConsentLogs] = useState<AdminConsentLog[]>([]);
  const [consentSummary, setConsentSummary] = useState({
    total_consents: 0,
    analytics_opted_in: 0,
    marketing_opted_in: 0,
  });

  // Audit logs
  const [auditLogs, setAuditLogs] = useState<AdminAuditEntry[]>([]);
  const [auditQuery, setAuditQuery] = useState("");
  const [expandedAuditId, setExpandedAuditId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (subTab === "chat") {
        const res = await adminApi.getChatLogs({
          blocked_only: blockedOnly || undefined,
          q: chatQuery.trim() || undefined,
          page,
          limit: 30,
        });
        setChatLogs(res.items);
        setBlockedCount(res.blocked_count || 0);
        setTotalPages(Math.max(1, res.total_pages));
      } else if (subTab === "subscribers") {
        const res = await adminApi.getSubscribers({ page, limit: 30 });
        setSubscribers(res.items);
        if (res.summary) setSubSummary(res.summary);
        setTotalPages(Math.max(1, res.total_pages));
      } else if (subTab === "consent") {
        const res = await adminApi.getConsentLogs({ page, limit: 30 });
        setConsentLogs(res.items);
        if (res.summary) setConsentSummary(res.summary);
        setTotalPages(Math.max(1, res.total_pages));
      } else {
        const res = await adminApi.getAuditLogs({
          q: auditQuery.trim() || undefined,
          page,
          limit: 30,
        });
        setAuditLogs(res.items);
        setTotalPages(Math.max(1, res.total_pages));
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to load logs."
            : "লগ লোড করতে সমস্যা হয়েছে।"
      );
    } finally {
      setLoading(false);
    }
  }, [subTab, blockedOnly, chatQuery, auditQuery, page, isEn]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const subTabs: Array<{ id: LogsSubTab; label: string }> = [
    { id: "chat", label: isEn ? "Chatbot Logs" : "চ্যাটবট লগ" },
    { id: "subscribers", label: isEn ? "Subscribers" : "সাবস্ক্রাইবার" },
    { id: "consent", label: isEn ? "Consent Logs" : "কনসেন্ট লগ" },
    { id: "audit", label: isEn ? "Audit Log" : "অডিট লগ" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-bold text-[#1E2421]">
            {isEn ? "Logs, Security & Growth" : "লগ, নিরাপত্তা ও গ্রোথ"}
          </h2>
          <p className="text-[12px] text-[#555C56]">
            {isEn
              ? "AI guardrail alerts, subscriber growth, privacy consent, and full admin audit trail"
              : "এআই গার্ডরেইল অ্যালার্ট, সাবস্ক্রাইবার ও অডিট ইতিহাস"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {subTab === "subscribers" && (
            <button
              type="button"
              onClick={() =>
                adminApi.downloadSubscribersCsv().catch((e) => setError(e.message))
              }
              className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#FFFDF9] border border-[#DFD8CA] hover:border-[#16221F] rounded-[2px] text-[12px] font-semibold"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isEn ? "Export CSV" : "CSV ডাউনলোড"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#16221F] text-[#FAF7F2] rounded-[2px] text-[12px] font-semibold"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{isEn ? "Refresh" : "রিফ্রেশ"}</span>
          </button>
        </div>
      </div>

      {/* Sub-tab bar */}
      <div className="flex flex-wrap gap-1.5 bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px] p-2.5">
        {subTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setPage(1);
              setSubTab(t.id);
            }}
            className={`h-8 px-3.5 rounded-[2px] text-[12px] font-semibold border transition-colors ${
              subTab === t.id
                ? "bg-[#16221F] text-[#FAF7F2] border-[#16221F]"
                : "bg-[#FFFDF9] text-[#1E2421] border-[#DFD8CA] hover:border-[#16221F]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3 bg-[#8B3A2B]/10 border border-[#8B3A2B]/40 text-[#8B3A2B] rounded-[2px] text-[12px]">
          {error}
        </div>
      )}

      {/* 1. Chatbot Logs */}
      {subTab === "chat" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-3">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="h-4 w-4 text-[#555C56] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={chatQuery}
                onChange={(e) => {
                  setPage(1);
                  setChatQuery(e.target.value);
                }}
                placeholder={
                  isEn ? "Search session or message..." : "সেশন বা বার্তা খুঁজুন..."
                }
                className="w-full h-9 pl-9 pr-3 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px] text-[12px]"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-[12px] font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={blockedOnly}
                onChange={(e) => {
                  setPage(1);
                  setBlockedOnly(e.target.checked);
                }}
              />
              <ShieldAlert className="h-4 w-4 text-[#8B3A2B]" />
              <span className="text-[#8B3A2B]">
                {isEn
                  ? `Blocked by Guardrail (${blockedCount})`
                  : `গার্ডরেইল ব্লক (${blockedCount})`}
              </span>
            </label>
          </div>

          <div
            className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] overflow-x-auto"
            data-lenis-prevent
          >
            <table className="w-full text-left text-[12px] min-w-[700px]">
              <thead className="bg-[#F3EFE6] border-b border-[#DFD8CA] text-[#555C56] uppercase text-[11px]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">{isEn ? "Session" : "সেশন"}</th>
                  <th className="py-2.5 px-3 font-semibold">{isEn ? "Role" : "ভূমিকা"}</th>
                  <th className="py-2.5 px-3 font-semibold">{isEn ? "Content" : "বার্তা"}</th>
                  <th className="py-2.5 px-3 font-semibold">{isEn ? "Guardrail" : "নিরাপত্তা"}</th>
                  <th className="py-2.5 px-3 font-semibold text-right">{isEn ? "Time" : "সময়"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFD8CA]">
                {chatLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#555C56]">
                      {loading
                        ? isEn
                          ? "Loading..."
                          : "লোড হচ্ছে..."
                        : isEn
                          ? "No chat logs found."
                          : "কোনো চ্যাট লগ নেই।"}
                    </td>
                  </tr>
                ) : (
                  chatLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#FAF7F2]">
                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#555C56]">
                        {log.session_id.slice(0, 18)}
                      </td>
                      <td className="py-2.5 px-3 uppercase text-[10px] font-bold">
                        {log.role}
                      </td>
                      <td className="py-2.5 px-3 max-w-[380px] break-words">
                        {log.content}
                      </td>
                      <td className="py-2.5 px-3">
                        {log.blocked_by_guardrail ? (
                          <span className="px-2 py-0.5 bg-[#8B3A2B] text-[#FAF7F2] text-[10px] font-bold uppercase rounded-[2px]">
                            {isEn ? "Blocked" : "ব্লকড"}
                          </span>
                        ) : (
                          <span className="text-[11px] text-[#555C56]">OK</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right text-[11px] text-[#555C56] tabular-nums">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. Subscribers */}
      {subTab === "subscribers" && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-3">
              <p className="text-[11px] text-[#555C56] font-semibold">
                {isEn ? "Total Subscribers" : "মোট সাবস্ক্রাইবার"}
              </p>
              <p className="text-[20px] font-bold tabular-nums">{subSummary.total}</p>
            </div>
            <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-3">
              <p className="text-[11px] text-[#555C56] font-semibold">Email</p>
              <p className="text-[20px] font-bold tabular-nums">{subSummary.email}</p>
            </div>
            <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-3">
              <p className="text-[11px] text-[#555C56] font-semibold">WhatsApp</p>
              <p className="text-[20px] font-bold tabular-nums">{subSummary.whatsapp}</p>
            </div>
          </div>

          <div
            className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] overflow-x-auto"
            data-lenis-prevent
          >
            <table className="w-full text-left text-[12px]">
              <thead className="bg-[#F3EFE6] border-b border-[#DFD8CA] text-[#555C56] uppercase text-[11px]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">{isEn ? "Contact" : "যোগাযোগ"}</th>
                  <th className="py-2.5 px-3 font-semibold">{isEn ? "Channel" : "চ্যানেল"}</th>
                  <th className="py-2.5 px-3 font-semibold">{isEn ? "Source" : "উৎস"}</th>
                  <th className="py-2.5 px-3 font-semibold text-right">{isEn ? "Subscribed" : "তারিখ"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFD8CA]">
                {subscribers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-[#555C56]">
                      {isEn ? "No subscribers yet." : "কোনো সাবস্ক্রাইবার নেই।"}
                    </td>
                  </tr>
                ) : (
                  subscribers.map((s) => (
                    <tr key={s.id} className="hover:bg-[#FAF7F2]">
                      <td className="py-2.5 px-3 font-semibold">{s.contact}</td>
                      <td className="py-2.5 px-3 uppercase text-[10px] font-bold">{s.channel}</td>
                      <td className="py-2.5 px-3 text-[#555C56]">{s.source}</td>
                      <td className="py-2.5 px-3 text-right text-[11px] text-[#555C56] tabular-nums">
                        {new Date(s.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Consent Logs */}
      {subTab === "consent" && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-3">
              <p className="text-[11px] text-[#555C56] font-semibold">
                {isEn ? "Total Records" : "মোট রেকর্ড"}
              </p>
              <p className="text-[20px] font-bold tabular-nums">
                {consentSummary.total_consents}
              </p>
            </div>
            <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-3">
              <p className="text-[11px] text-[#555C56] font-semibold">
                {isEn ? "Analytics Opt-In" : "অ্যানালিটিক্স"}
              </p>
              <p className="text-[20px] font-bold tabular-nums">
                {consentSummary.analytics_opted_in}
              </p>
            </div>
            <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-3">
              <p className="text-[11px] text-[#555C56] font-semibold">
                {isEn ? "Marketing Opt-In" : "মার্কেটিং"}
              </p>
              <p className="text-[20px] font-bold tabular-nums">
                {consentSummary.marketing_opted_in}
              </p>
            </div>
          </div>

          <div
            className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] overflow-x-auto"
            data-lenis-prevent
          >
            <table className="w-full text-left text-[12px]">
              <thead className="bg-[#F3EFE6] border-b border-[#DFD8CA] text-[#555C56] uppercase text-[11px]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">{isEn ? "Session" : "সেশন"}</th>
                  <th className="py-2.5 px-3 font-semibold">Analytics</th>
                  <th className="py-2.5 px-3 font-semibold">Marketing</th>
                  <th className="py-2.5 px-3 font-semibold text-right">{isEn ? "Recorded" : "সময়"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFD8CA]">
                {consentLogs.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAF7F2]">
                    <td className="py-2.5 px-3 font-mono text-[11px]">
                      {c.session_id || "—"}
                    </td>
                    <td className="py-2.5 px-3">
                      {c.analytics ? (isEn ? "Granted" : "সম্মত") : isEn ? "Denied" : "না"}
                    </td>
                    <td className="py-2.5 px-3">
                      {c.marketing ? (isEn ? "Granted" : "সম্মত") : isEn ? "Denied" : "না"}
                    </td>
                    <td className="py-2.5 px-3 text-right text-[11px] text-[#555C56] tabular-nums">
                      {new Date(c.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Audit Log */}
      {subTab === "audit" && (
        <div className="space-y-3">
          <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-3">
            <div className="relative max-w-md">
              <Search className="h-4 w-4 text-[#555C56] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={auditQuery}
                onChange={(e) => {
                  setPage(1);
                  setAuditQuery(e.target.value);
                }}
                placeholder={
                  isEn
                    ? "Search admin username, summary, entity ID..."
                    : "ইউজারনেম বা সারাংশ খুঁজুন..."
                }
                className="w-full h-9 pl-9 pr-3 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px] text-[12px]"
              />
            </div>
          </div>

          <div className="space-y-2">
            {auditLogs.map((entry) => {
              const expanded = expandedAuditId === entry.id;
              const hasDiff = Boolean(entry.before_json || entry.after_json);
              return (
                <div
                  key={entry.id}
                  className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-3.5 text-[12px]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-[#16221F] text-[#D9B44A] text-[10px] font-bold uppercase rounded-[2px]">
                        {entry.action}
                      </span>
                      <span className="font-semibold text-[#1E2421]">{entry.summary}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-[#555C56] tabular-nums">
                      <span>@{entry.admin_username}</span>
                      <span>{new Date(entry.created_at).toLocaleString()}</span>
                      {hasDiff && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedAuditId(expanded ? null : entry.id)
                          }
                          className="text-[#16221F] font-semibold hover:underline"
                        >
                          {expanded
                            ? isEn
                              ? "Hide Diff"
                              : "ডিফ লুকান"
                            : isEn
                              ? "View Diff"
                              : "ডিফ দেখুন"}
                        </button>
                      )}
                    </div>
                  </div>

                  {expanded && hasDiff && (
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#DFD8CA]">
                      <div>
                        <p className="text-[10px] font-bold uppercase text-[#8B3A2B] mb-1">
                          Before
                        </p>
                        <pre className="p-2 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px] text-[11px] overflow-x-auto">
                          {JSON.stringify(entry.before_json ?? null, null, 2)}
                        </pre>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase text-[#16221F] mb-1">
                          After
                        </p>
                        <pre className="p-2 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px] text-[11px] overflow-x-auto">
                          {JSON.stringify(entry.after_json ?? null, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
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
