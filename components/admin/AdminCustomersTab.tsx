"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Eye, RefreshCw, Search, ShoppingCart, X } from "lucide-react";
import { adminApi } from "@/lib/adminApi";
import type { AdminCustomer, AdminCustomerDetailResponse } from "@/types/admin";
import { useStore } from "@/context/StoreProvider";

export function AdminCustomersTab() {
  const { locale } = useStore();
  const isEn = locale === "en";

  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detail, setDetail] = useState<AdminCustomerDetailResponse | null>(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getCustomers({
        q: search.trim() || undefined,
        page,
        limit: 20,
      });
      setCustomers(res.items);
      setTotal(res.total);
      setTotalPages(Math.max(1, res.total_pages));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to load customers."
            : "গ্রাহক তালিকা লোড করতে সমস্যা হয়েছে।"
      );
    } finally {
      setLoading(false);
    }
  }, [search, page, isEn]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const openDetail = async (id: string) => {
    setDrawerOpen(true);
    setDetailLoading(true);
    try {
      const res = await adminApi.getCustomerDetail(id);
      setDetail(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load customer.");
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-bold text-[#1E2421]">
            {isEn ? "Customers CRM" : "কাস্টমার CRM"}
          </h2>
          <p className="text-[12px] text-[#555C56] tabular-nums">
            {total} {isEn ? "registered customers" : "জন নিবন্ধিত গ্রাহক"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => adminApi.downloadCustomersCsv().catch((e) => setError(e.message))}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#FFFDF9] border border-[#DFD8CA] hover:border-[#16221F] rounded-[2px] text-[12px] font-semibold"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isEn ? "Export CSV" : "CSV ডাউনলোড"}</span>
          </button>
          <button
            type="button"
            onClick={loadCustomers}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#16221F] text-[#FAF7F2] rounded-[2px] text-[12px] font-semibold"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{isEn ? "Refresh" : "রিফ্রেশ"}</span>
          </button>
        </div>
      </div>

      <div className="bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px] p-3.5">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-[#555C56] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder={
              isEn
                ? "Search name, mobile, email, district..."
                : "নাম, মোবাইল, ইমেইল বা জেলা..."
            }
            className="w-full h-9 pl-9 pr-3 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] text-[13px]"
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
              <th className="py-2.5 px-3 font-semibold">{isEn ? "Customer" : "গ্রাহক"}</th>
              <th className="py-2.5 px-3 font-semibold">{isEn ? "Contact" : "যোগাযোগ"}</th>
              <th className="py-2.5 px-3 font-semibold">{isEn ? "Provider" : "প্রোভাইডার"}</th>
              <th className="py-2.5 px-3 font-semibold">{isEn ? "District" : "জেলা"}</th>
              <th className="py-2.5 px-3 font-semibold text-right">{isEn ? "Orders" : "অর্ডার"}</th>
              <th className="py-2.5 px-3 font-semibold text-right">{isEn ? "Lifetime Spent" : "মোট খরচ"}</th>
              <th className="py-2.5 px-3 font-semibold text-right">{isEn ? "Action" : "অ্যাকশন"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DFD8CA]">
            {loading && customers.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#555C56]">
                  {isEn ? "Loading customers..." : "গ্রাহক তথ্য লোড হচ্ছে..."}
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#555C56]">
                  {isEn ? "No customers found." : "কোনো গ্রাহক পাওয়া যায়নি।"}
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAF7F2]">
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#1E2421]">{c.full_name}</span>
                      {c.has_active_cart && (
                        <span
                          title={isEn ? "Active Cart" : "সক্রিয় কার্ট"}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#D9B44A]/30 text-[#16221F] text-[10px] font-bold rounded-[2px]"
                        >
                          <ShoppingCart className="h-3 w-3" />
                          <span>৳{c.active_cart_subtotal.toLocaleString()}</span>
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-[#555C56]">
                    <p className="tabular-nums text-[#1E2421]">{c.mobile || "—"}</p>
                    <p className="text-[11px]">{c.email || "—"}</p>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px]">
                      {c.auth_provider}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-[#555C56]">{c.district || "—"}</td>
                  <td className="py-2.5 px-3 text-right font-semibold tabular-nums">
                    {c.order_count}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-[#16221F] tabular-nums">
                    ৳{c.lifetime_spent_tk.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => openDetail(c.id)}
                      className="inline-flex items-center gap-1 h-8 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] hover:border-[#16221F] rounded-[2px] text-[11px] font-semibold"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{isEn ? "Profile" : "প্রোফাইল"}</span>
                    </button>
                  </td>
                </tr>
              ))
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

      {/* Customer Detail Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[80] flex justify-end">
          <div
            className="fixed inset-0 bg-[#16221F]/55"
            onClick={() => setDrawerOpen(false)}
          />
          <div
            className="relative z-10 w-full max-w-[600px] bg-[#FAF7F2] h-full overflow-y-auto border-l border-[#DFD8CA] p-5 space-y-5"
            data-lenis-prevent
          >
            <div className="flex items-center justify-between border-b border-[#DFD8CA] pb-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[#555C56]">
                  {isEn ? "Customer Profile" : "গ্রাহক প্রোফাইল"}
                </p>
                <h3 className="text-[17px] font-bold text-[#1E2421]">
                  {detail?.customer.full_name || "..."}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="h-8 w-8 flex items-center justify-center border border-[#DFD8CA] rounded-[2px] bg-[#FFFDF9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {detailLoading || !detail ? (
              <div className="py-10 text-center text-[13px] text-[#555C56]">
                {isEn ? "Loading profile..." : "প্রোফাইল লোড হচ্ছে..."}
              </div>
            ) : (
              <div className="space-y-4 text-[12px]">
                <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-4 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[#555C56] font-semibold">{isEn ? "Mobile" : "মোবাইল"}</p>
                    <p className="font-bold tabular-nums">{detail.customer.mobile || "—"}</p>
                  </div>
                  <div>
                    <p className="text-[#555C56] font-semibold">{isEn ? "Email" : "ইমেইল"}</p>
                    <p className="font-medium break-all">{detail.customer.email || "—"}</p>
                  </div>
                  <div>
                    <p className="text-[#555C56] font-semibold">{isEn ? "District" : "জেলা"}</p>
                    <p>{detail.customer.district || "—"}</p>
                  </div>
                  <div>
                    <p className="text-[#555C56] font-semibold">{isEn ? "Address" : "ঠিকানা"}</p>
                    <p>{detail.customer.address || "—"}</p>
                  </div>
                </div>

                {detail.active_cart && (
                  <div className="bg-[#F3EFE6] border border-[#D9B44A]/60 rounded-[2px] p-4 space-y-2">
                    <div className="flex items-center justify-between font-bold text-[#16221F]">
                      <span>{isEn ? "Active Cart" : "বর্তমান কার্ট"}</span>
                      <span className="tabular-nums">
                        ৳{detail.active_cart.subtotal.toLocaleString()}
                      </span>
                    </div>
                    {detail.active_cart.items_json.map((it, idx) => (
                      <p key={idx} className="text-[11px] text-[#1E2421]">
                        {it.name_en} ({it.size || "—"}) × {it.qty}
                      </p>
                    ))}
                  </div>
                )}

                <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-4 space-y-2">
                  <h4 className="font-bold text-[#1E2421]">
                    {isEn ? "Order History" : "অর্ডার ইতিহাস"} ({detail.orders.length})
                  </h4>
                  {detail.orders.length === 0 ? (
                    <p className="text-[#555C56]">{isEn ? "No orders placed." : "কোনো অর্ডার নেই।"}</p>
                  ) : (
                    <div className="divide-y divide-[#DFD8CA]">
                      {detail.orders.map((o) => (
                        <div key={o.id} className="py-2 flex items-center justify-between">
                          <div>
                            <p className="font-bold text-[#16221F] tabular-nums">{o.order_code}</p>
                            <p className="text-[11px] text-[#555C56]">
                              {new Date(o.created_at).toLocaleDateString()} · {o.status}
                            </p>
                          </div>
                          <span className="font-bold tabular-nums">
                            ৳{o.total_tk.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-4 space-y-2">
                  <h4 className="font-bold text-[#1E2421]">
                    {isEn ? "Support Messages" : "সাপোর্ট বার্তা"} ({detail.support_messages.length})
                  </h4>
                  {detail.support_messages.length === 0 ? (
                    <p className="text-[#555C56]">{isEn ? "No messages." : "কোনো বার্তা নেই।"}</p>
                  ) : (
                    <div className="space-y-2">
                      {detail.support_messages.map((m) => (
                        <div key={m.id} className="p-2.5 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px]">
                          <div className="flex justify-between font-semibold">
                            <span>{m.subject}</span>
                            <span className="uppercase text-[10px]">{m.status}</span>
                          </div>
                          <p className="text-[#555C56] mt-1">{m.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
