"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, Search, ShoppingCart } from "lucide-react";
import { adminApi } from "@/lib/adminApi";
import type { AdminCartSession } from "@/types/admin";
import { useStore } from "@/context/StoreProvider";

type CartFilter = "all" | "active" | "abandoned" | "converted";

export function AdminCartsTab() {
  const { locale } = useStore();
  const isEn = locale === "en";

  const [filter, setFilter] = useState<CartFilter>("all");
  const [search, setSearch] = useState("");
  const [carts, setCarts] = useState<AdminCartSession[]>([]);
  const [summary, setSummary] = useState({
    active_count: 0,
    abandoned_count: 0,
    abandoned_value_tk: 0,
    converted_count: 0,
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCarts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getCarts({
        filter,
        q: search.trim() || undefined,
        page,
        limit: 20,
      });
      setCarts(res.items);
      if (res.summary) setSummary(res.summary);
      setTotalPages(Math.max(1, res.total_pages));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to load carts."
            : "কার্ট তথ্য লোড করতে সমস্যা হয়েছে।"
      );
    } finally {
      setLoading(false);
    }
  }, [filter, search, page, isEn]);

  useEffect(() => {
    loadCarts();
  }, [loadCarts]);

  const filterTabs: Array<{ id: CartFilter; label: string }> = [
    { id: "all", label: isEn ? "All" : "সব" },
    { id: "active", label: isEn ? `Active (${summary.active_count})` : `সক্রিয় (${summary.active_count})` },
    { id: "abandoned", label: isEn ? `Abandoned (${summary.abandoned_count})` : `পরিত্যক্ত (${summary.abandoned_count})` },
    { id: "converted", label: isEn ? `Converted (${summary.converted_count})` : `সম্পন্ন (${summary.converted_count})` },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-bold text-[#1E2421]">
            {isEn ? "Live & Abandoned Carts" : "লাইভ ও পরিত্যক্ত কার্ট"}
          </h2>
          <p className="text-[12px] text-[#555C56] tabular-nums">
            {isEn ? "Abandoned value:" : "পরিত্যক্ত কার্ট মূল্য:"}{" "}
            <strong className="text-[#8B3A2B]">
              ৳{summary.abandoned_value_tk.toLocaleString()}
            </strong>
          </p>
        </div>
        <button
          type="button"
          onClick={loadCarts}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#16221F] text-[#FAF7F2] rounded-[2px] text-[12px] font-semibold"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>{isEn ? "Refresh" : "রিফ্রেশ"}</span>
        </button>
      </div>

      {/* Filter & Search */}
      <div className="bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {filterTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setPage(1);
                setFilter(t.id);
              }}
              className={`h-8 px-3 rounded-[2px] text-[12px] font-semibold border transition-colors ${
                filter === t.id
                  ? "bg-[#16221F] text-[#FAF7F2] border-[#16221F]"
                  : "bg-[#FFFDF9] text-[#1E2421] border-[#DFD8CA] hover:border-[#16221F]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-72">
          <Search className="h-4 w-4 text-[#555C56] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder={
              isEn ? "Session ID, name or contact..." : "সেশন আইডি বা যোগাযোগ..."
            }
            className="w-full h-9 pl-9 pr-3 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] text-[12px]"
          />
        </div>
      </div>

      {error && (
        <div className="p-3 bg-[#8B3A2B]/10 border border-[#8B3A2B]/40 text-[#8B3A2B] rounded-[2px] text-[12px]">
          {error}
        </div>
      )}

      <div
        className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] overflow-x-auto"
        data-lenis-prevent
      >
        <table className="w-full text-left text-[12px] min-w-[760px]">
          <thead className="bg-[#F3EFE6] border-b border-[#DFD8CA] text-[#555C56] uppercase text-[11px] tracking-wider">
            <tr>
              <th className="py-2.5 px-3 font-semibold">{isEn ? "Session / Customer" : "সেশন / গ্রাহক"}</th>
              <th className="py-2.5 px-3 font-semibold">{isEn ? "Items" : "পণ্য তালিকা"}</th>
              <th className="py-2.5 px-3 font-semibold text-right">{isEn ? "Subtotal" : "সাবটোটাল"}</th>
              <th className="py-2.5 px-3 font-semibold">{isEn ? "State" : "অবস্থা"}</th>
              <th className="py-2.5 px-3 font-semibold text-right">{isEn ? "Last Active" : "সর্বশেষ সক্রিয়"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DFD8CA]">
            {loading && carts.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#555C56]">
                  {isEn ? "Loading carts..." : "কার্ট লোড হচ্ছে..."}
                </td>
              </tr>
            ) : carts.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#555C56]">
                  <ShoppingCart className="h-6 w-6 mx-auto mb-1 opacity-40" />
                  {isEn ? "No cart sessions match this filter." : "কোনো কার্ট পাওয়া যায়নি।"}
                </td>
              </tr>
            ) : (
              carts.map((c) => {
                const contactHint =
                  c.user?.mobile ||
                  c.user?.email ||
                  c.customer_contact ||
                  null;
                const displayName =
                  c.user?.full_name ||
                  c.customer_name ||
                  (isEn ? "Guest Visitor" : "অতিথি ভিজিটর");
                return (
                  <tr key={c.id} className="hover:bg-[#FAF7F2] align-top">
                    <td className="py-2.5 px-3">
                      <p className="font-semibold text-[#1E2421]">{displayName}</p>
                      {contactHint && (
                        <p className="text-[11px] font-medium text-[#16221F] tabular-nums">
                          {contactHint}
                        </p>
                      )}
                      <p className="text-[10px] text-[#555C56] font-mono truncate max-w-[180px]">
                        {c.session_id}
                      </p>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="space-y-0.5">
                        {(c.items_json || []).map((it, idx) => (
                          <p key={idx} className="text-[11px] text-[#1E2421]">
                            {isEn ? it.name_en : it.name_bn || it.name_en}{" "}
                            <span className="text-[#555C56]">
                              ({it.size || "—"} / {it.colour || "—"}) × {it.qty}
                            </span>
                          </p>
                        ))}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-[#16221F] tabular-nums">
                      ৳{c.subtotal.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3">
                      {c.converted_order_id ? (
                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-[#16221F] text-[#FAF7F2] rounded-[2px]">
                          {isEn ? "Converted" : "অর্ডার সম্পন্ন"}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-[#F3EFE6] border border-[#DFD8CA] text-[#1E2421] rounded-[2px]">
                          {c.item_count} {isEn ? "items" : "টি পণ্য"}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right text-[11px] text-[#555C56] tabular-nums">
                      {new Date(c.last_active_at).toLocaleString()}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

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
