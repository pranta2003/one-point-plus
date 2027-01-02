"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Eye, MapPin, Phone, RefreshCw, Search, X } from "lucide-react";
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold text-[#16221F]">
            {isEn ? "Customers CRM" : "কাস্টমার CRM"}
          </h2>
          <p className="text-[12.5px] text-[#5B6561] tabular-nums">
            {total} {isEn ? "registered customers" : "জন নিবন্ধিত গ্রাহক"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              adminApi
                .downloadCustomersCsv()
                .catch((e) => setError(e instanceof Error ? e.message : "Error"))
            }
            className="inline-flex items-center gap-1.5 h-9 px-3 bg-[#FFFFFF] border border-[#D8CEBD] hover:border-[#16221F] rounded text-[12px] font-semibold text-[#16221F]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isEn ? "Export CSV" : "CSV"}</span>
          </button>
          <button
            type="button"
            onClick={loadCustomers}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#0F4C4B] hover:bg-[#0B3A39] text-[#FFFFFF] rounded text-[12px] font-semibold"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{isEn ? "Refresh" : "রিফ্রেশ"}</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-3.5">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-[#5B6561] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder={
              isEn
                ? "Search name, phone, email, district..."
                : "নাম, ফোন, ইমেইল বা জেলা দিয়ে খুঁজুন..."
            }
            className="w-full h-10 pl-9 pr-3 bg-[#FFFBF4] border border-[#D8CEBD] focus:border-[#0F4C4B] focus:outline-none rounded text-[16px] sm:text-[13px]"
          />
        </div>
      </div>

      {error && (
        <div className="p-3 bg-[#FEE2E2] border border-[#FCA5A5] text-[#B42318] rounded text-[12.5px]">
          {error}
        </div>
      )}

      {/* Desktop CRM Table */}
      <div className="hidden md:block bg-[#FFFFFF] border border-[#D8CEBD] rounded-md overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[780px]">
          <thead className="bg-[#FFFBF4] border-b border-[#D8CEBD] text-[#5B6561] uppercase text-[11px] tracking-[0.06em]">
            <tr>
              <th className="py-3 px-4 font-semibold">{isEn ? "Customer" : "গ্রাহক"}</th>
              <th className="py-3 px-4 font-semibold">{isEn ? "Phone & Email" : "ফোন ও ইমেইল"}</th>
              <th className="py-3 px-4 font-semibold">{isEn ? "Location" : "ঠিকানা / জেলা"}</th>
              <th className="py-3 px-4 font-semibold">{isEn ? "Auth" : "প্রোভাইডার"}</th>
              <th className="py-3 px-4 font-semibold text-right">{isEn ? "Orders" : "অর্ডার"}</th>
              <th className="py-3 px-4 font-semibold text-right">{isEn ? "Total Spent" : "মোট খরচ"}</th>
              <th className="py-3 px-4 font-semibold text-right">{isEn ? "Action" : "অ্যাকশন"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D8CEBD]">
            {loading && customers.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-[#5B6561]">
                  {isEn ? "Loading customers..." : "গ্রাহক তথ্য লোড হচ্ছে..."}
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-[#5B6561]">
                  {isEn ? "No customers found." : "কোনো গ্রাহক পাওয়া যায়নি।"}
                </td>
              </tr>
            ) : (
              customers.map((c) => {
                const phone = c.phone || c.mobile;
                const spent =
                  typeof c.total_spent_tk === "number"
                    ? c.total_spent_tk
                    : c.lifetime_spent_tk;
                return (
                  <tr
                    key={c.id}
                    data-admin-customer-row={c.full_name}
                    className="hover:bg-[#FFFBF4]/70"
                  >
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#16221F]">{c.full_name}</p>
                      {c.last_order_at && (
                        <p className="text-[11px] text-[#5B6561] tabular-nums">
                          {isEn ? "Last order:" : "সর্বশেষ:"}{" "}
                          {new Date(c.last_order_at).toLocaleDateString()}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {phone ? (
                        <a
                          href={`tel:${phone}`}
                          className="inline-flex items-center gap-1 font-semibold text-[#0F4C4B] hover:underline tabular-nums"
                        >
                          <Phone className="h-3 w-3" />
                          <span>{phone}</span>
                        </a>
                      ) : (
                        <span className="inline-flex px-2 py-0.5 bg-[#FEF0C7] border border-[#F7D68E] text-[#B54708] rounded text-[11px] font-semibold">
                          {isEn ? "No phone" : "ফোন নেই"}
                        </span>
                      )}
                      <p className="text-[11.5px] text-[#5B6561] mt-0.5">
                        {c.email || "—"}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 max-w-[220px]">
                      <p className="font-medium text-[#16221F]">
                        {c.district || "—"}
                      </p>
                      {c.address && (
                        <p className="text-[11.5px] text-[#5B6561] truncate">
                          {c.address}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 text-[10.5px] font-semibold uppercase bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[#16221F]">
                        {c.auth_provider}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold tabular-nums text-[#16221F]">
                      {c.order_count}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold tabular-nums text-[#0F4C4B]">
                      ৳{spent.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openDetail(c.id)}
                        className="inline-flex items-center gap-1 h-8 px-2.5 bg-[#FFFFFF] border border-[#D8CEBD] hover:border-[#16221F] rounded text-[11.5px] font-semibold text-[#16221F]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>{isEn ? "History" : "বিস্তারিত"}</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile CRM Cards */}
      <div className="md:hidden space-y-3">
        {customers.map((c) => {
          const phone = c.phone || c.mobile;
          const spent =
            typeof c.total_spent_tk === "number"
              ? c.total_spent_tk
              : c.lifetime_spent_tk;
          return (
            <div
              key={c.id}
              data-admin-customer-card={c.full_name}
              className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-[14px] text-[#16221F] truncate">
                    {c.full_name}
                  </p>
                  <p className="text-[12px] text-[#5B6561] truncate">
                    {c.email || "—"}
                  </p>
                </div>
                <span className="px-2 py-0.5 text-[10px] font-semibold uppercase bg-[#FFFBF4] border border-[#D8CEBD] rounded shrink-0">
                  {c.auth_provider}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[12.5px]">
                {phone ? (
                  <a
                    href={`tel:${phone}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#0F4C4B] tabular-nums"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>{phone}</span>
                  </a>
                ) : (
                  <span className="px-2 py-0.5 bg-[#FEF0C7] border border-[#F7D68E] text-[#B54708] rounded text-[11px] font-semibold">
                    {isEn ? "No phone" : "ফোন নেই"}
                  </span>
                )}
                {c.district && (
                  <span className="inline-flex items-center gap-1 text-[#5B6561]">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{c.district}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-[#D8CEBD] pt-2.5">
                <div className="flex items-center gap-4 text-[12.5px] tabular-nums">
                  <span>
                    <strong className="text-[#16221F]">{c.order_count}</strong>{" "}
                    <span className="text-[#5B6561]">
                      {isEn ? "orders" : "অর্ডার"}
                    </span>
                  </span>
                  <span className="font-bold text-[#0F4C4B]">
                    ৳{spent.toLocaleString()}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openDetail(c.id)}
                  className="h-9 px-3 border border-[#D8CEBD] rounded text-[12px] font-semibold text-[#16221F]"
                >
                  {isEn ? "History" : "বিস্তারিত"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-[12.5px]">
          <span className="text-[#5B6561] tabular-nums">
            {isEn ? `Page ${page} of ${totalPages}` : `পৃষ্ঠা ${page} / ${totalPages}`}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-9 px-3 bg-[#FFFFFF] border border-[#D8CEBD] disabled:opacity-50 rounded font-semibold"
            >
              {isEn ? "Previous" : "পূর্ববর্তী"}
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-9 px-3 bg-[#FFFFFF] border border-[#D8CEBD] disabled:opacity-50 rounded font-semibold"
            >
              {isEn ? "Next" : "পরবর্তী"}
            </button>
          </div>
        </div>
      )}

      {/* Customer Detail Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[80] flex justify-end">
          <div
            className="fixed inset-0 bg-[#16221F]/55"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 w-full max-w-[580px] bg-[#FFFBF4] h-full overflow-y-auto border-l border-[#D8CEBD] p-5 space-y-5 shadow-[0_12px_32px_rgba(22,34,31,0.14)]">
            <div className="flex items-center justify-between border-b border-[#D8CEBD] pb-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.06em] font-semibold text-[#5B6561]">
                  {isEn ? "Customer Profile" : "গ্রাহক প্রোফাইল"}
                </p>
                <h3 className="text-[17px] font-bold text-[#16221F]">
                  {detail?.customer.full_name || "..."}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="h-9 w-9 flex items-center justify-center border border-[#D8CEBD] rounded bg-[#FFFFFF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {detailLoading || !detail ? (
              <div className="py-10 text-center text-[13px] text-[#5B6561]">
                {isEn ? "Loading profile..." : "প্রোফাইল লোড হচ্ছে..."}
              </div>
            ) : (
              <div className="space-y-4 text-[13px]">
                <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.06em] text-[#5B6561] font-semibold">
                      {isEn ? "Phone" : "ফোন"}
                    </p>
                    <p className="font-semibold tabular-nums mt-0.5">
                      {detail.customer.phone || detail.customer.mobile || (
                        <span className="text-[#B54708]">
                          {isEn ? "No phone" : "ফোন নেই"}
                        </span>
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.06em] text-[#5B6561] font-semibold">
                      {isEn ? "Email" : "ইমেইল"}
                    </p>
                    <p className="font-medium break-all mt-0.5">
                      {detail.customer.email || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.06em] text-[#5B6561] font-semibold">
                      {isEn ? "District" : "জেলা"}
                    </p>
                    <p className="mt-0.5">{detail.customer.district || "—"}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.06em] text-[#5B6561] font-semibold">
                      {isEn ? "Address" : "ঠিকানা"}
                    </p>
                    <p className="mt-0.5">{detail.customer.address || "—"}</p>
                  </div>
                </div>

                <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-[#16221F]">
                      {isEn ? "Order History" : "অর্ডার ইতিহাস"} (
                      {detail.orders.length})
                    </h4>
                    <span className="text-[13px] font-bold text-[#0F4C4B] tabular-nums">
                      ৳
                      {(
                        detail.customer.total_spent_tk ??
                        detail.customer.lifetime_spent_tk ??
                        0
                      ).toLocaleString()}
                    </span>
                  </div>
                  {detail.orders.length === 0 ? (
                    <p className="text-[#5B6561]">
                      {isEn ? "No orders placed." : "কোনো অর্ডার নেই।"}
                    </p>
                  ) : (
                    <div className="divide-y divide-[#D8CEBD]">
                      {detail.orders.map((o) => (
                        <div
                          key={o.id}
                          className="py-2.5 flex items-center justify-between gap-2"
                        >
                          <div>
                            <p className="font-semibold text-[#16221F] tabular-nums">
                              {o.order_code}
                            </p>
                            <p className="text-[11.5px] text-[#5B6561]">
                              {new Date(o.created_at).toLocaleDateString()} ·{" "}
                              {o.status.toUpperCase()} · {o.district}
                            </p>
                          </div>
                          <span className="font-bold tabular-nums text-[#16221F]">
                            ৳{o.total_tk.toLocaleString()}
                          </span>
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
