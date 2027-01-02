"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Eye,
  Phone,
  Printer,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { adminApi } from "@/lib/adminApi";
import { formatAdminVariant, formatOrderForPathao } from "@/lib/adminAlerts";
import type {
  AdminOrder,
  AdminOrderDetailResponse,
  AdminOrderStatus,
  AdminPaymentMethod,
  AdminPaymentStatus,
} from "@/types/admin";
import { useStore } from "@/context/StoreProvider";

interface AdminOrdersTabProps {
  onRefreshStats?: () => void;
  initialInspectOrderId?: string | null;
  onClearInspectOrder?: () => void;
  unreadOrdersCount?: number;
  onMarkOrdersSeen?: () => void;
  liveOrdersVersion?: number;
}

const ORDER_STATUSES: AdminOrderStatus[] = [
  "new",
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

function getStatusLabel(status: AdminOrderStatus, isEn: boolean): string {
  const labels: Record<AdminOrderStatus, { en: string; bn: string }> = {
    new: { en: "New", bn: "নতুন" },
    pending: { en: "Pending", bn: "পেন্ডিং" },
    confirmed: { en: "Confirmed", bn: "নিশ্চিত" },
    packed: { en: "Processing", bn: "প্রসেসিং" },
    shipped: { en: "Shipped", bn: "শিপড" },
    delivered: { en: "Delivered", bn: "ডেলিভারড" },
    cancelled: { en: "Cancelled", bn: "বাতিল" },
    returned: { en: "Returned", bn: "রিটার্নড" },
  };
  return isEn ? labels[status].en : labels[status].bn;
}

const PAYMENT_STATUSES: AdminPaymentStatus[] = [
  "unpaid",
  "pending",
  "paid",
  "partial",
  "refunded",
  "failed",
  "cancelled",
  "verification_pending",
];

const PAYMENT_METHODS: AdminPaymentMethod[] = [
  "cod",
  "sslcommerz",
  "bkash",
  "nagad",
  "rocket",
  "bank",
];

const COURIERS = ["Pathao", "Steadfast", "RedX", "Sundarban", "Other"];

export function AdminOrdersTab({
  onRefreshStats,
  initialInspectOrderId,
  onClearInspectOrder,
  unreadOrdersCount = 0,
  onMarkOrdersSeen,
  liveOrdersVersion = 0,
}: AdminOrdersTabProps) {
  const { locale } = useStore();
  const isEn = locale === "en";

  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [areaFilter, setAreaFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detail, setDetail] = useState<AdminOrderDetailResponse | null>(null);

  // Editable drawer fields
  const [editStatus, setEditStatus] = useState<AdminOrderStatus>("new");
  const [editPaymentStatus, setEditPaymentStatus] =
    useState<AdminPaymentStatus>("unpaid");
  const [editPaymentMethod, setEditPaymentMethod] =
    useState<AdminPaymentMethod>("cod");
  const [editCourier, setEditCourier] = useState("");
  const [editTracking, setEditTracking] = useState("");
  const [editQuotedSubtotal, setEditQuotedSubtotal] = useState("");
  const [editQuoteNote, setEditQuoteNote] = useState("");
  const [editInternalNote, setEditInternalNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getOrders({
        status: statusFilter || undefined,
        payment_status: paymentFilter || undefined,
        area: areaFilter || undefined,
        q: search.trim() || undefined,
        from: fromDate || undefined,
        to: toDate || undefined,
        page,
        limit: 20,
      });
      setOrders(res.items);
      setTotal(res.total);
      setTotalPages(Math.max(1, res.total_pages));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to load orders."
            : "অর্ডার লোড করতে সমস্যা হয়েছে।"
      );
    } finally {
      setLoading(false);
    }
  }, [
    statusFilter,
    paymentFilter,
    areaFilter,
    search,
    fromDate,
    toDate,
    page,
    isEn,
  ]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders, liveOrdersVersion]);

  const openOrderDrawer = useCallback(
    async (orderId: string) => {
      setDrawerOpen(true);
      setDetailLoading(true);
      setSaveMessage(null);
      try {
        const data = await adminApi.getOrderDetail(orderId);
        setDetail(data);
        const o = data.order;
        setEditStatus(o.status);
        setEditPaymentStatus(o.payment_status);
        setEditPaymentMethod(o.payment_method);
        setEditCourier(o.courier_name || "");
        setEditTracking(o.tracking_code || "");
        setEditQuotedSubtotal(
          o.quoted_subtotal !== null && o.quoted_subtotal !== undefined
            ? String(o.quoted_subtotal)
            : String(o.subtotal_tk || "")
        );
        setEditQuoteNote(o.quote_note || "");
        setEditInternalNote(o.internal_note || "");
      } catch (err) {
        setSaveMessage(
          err instanceof Error
            ? err.message
            : isEn
              ? "Failed to load order details."
              : "অর্ডার বিস্তারিত লোড করা যায়নি।"
        );
      } finally {
        setDetailLoading(false);
      }
    },
    [isEn]
  );

  useEffect(() => {
    if (initialInspectOrderId) {
      openOrderDrawer(initialInspectOrderId);
      onClearInspectOrder?.();
    }
  }, [initialInspectOrderId, onClearInspectOrder, openOrderDrawer]);

  const handleCopyPathao = async (order: AdminOrder) => {
    const text = formatOrderForPathao(order);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    setCopiedOrderId(order.id);
    window.setTimeout(() => {
      setCopiedOrderId((prev) => (prev === order.id ? null : prev));
    }, 2000);
  };

  const handleInlineStatusChange = async (
    orderId: string,
    nextStatus: AdminOrderStatus
  ) => {
    setUpdatingStatusId(orderId);
    setError(null);
    try {
      const updated = await adminApi.updateOrder(orderId, {
        status: nextStatus,
      });
      setOrders((prev) =>
        prev.map((item) =>
          item.id === orderId ? { ...item, status: updated.status } : item
        )
      );
      if (detail?.order.id === orderId) {
        setEditStatus(updated.status);
      }
      onRefreshStats?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to update order status."
            : "অর্ডার স্ট্যাটাস আপডেট ব্যর্থ হয়েছে।"
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const payload: Parameters<typeof adminApi.updateOrder>[1] = {
        status: editStatus,
        payment_status: editPaymentStatus,
        payment_method: editPaymentMethod,
        courier_name: editCourier || null,
        tracking_code: editTracking.trim() || null,
        quote_note: editQuoteNote.trim() || null,
        internal_note: editInternalNote.trim() || null,
      };
      if (
        detail.order.has_inbox_priced_items &&
        editQuotedSubtotal.trim() !== ""
      ) {
        const parsed = Number(editQuotedSubtotal);
        if (!Number.isNaN(parsed) && parsed >= 0) {
          payload.quoted_subtotal = Math.round(parsed);
        }
      }
      await adminApi.updateOrder(detail.order.id, payload);
      await openOrderDrawer(detail.order.id);
      await loadOrders();
      onRefreshStats?.();
      setSaveMessage(isEn ? "Order updated." : "অর্ডার আপডেট হয়েছে।");
    } catch (err) {
      setSaveMessage(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to update order."
            : "অর্ডার আপডেট ব্যর্থ হয়েছে।"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      await adminApi.downloadOrdersCsv();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? "CSV export failed."
            : "CSV ডাউনলোড ব্যর্থ হয়েছে।"
      );
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-2.5">
          <div>
            <h2 className="text-[18px] font-bold text-[#1E2421]">
              {isEn ? "Orders & Transactions" : "অর্ডার ও লেনদেন"}
            </h2>
            <p className="text-[12px] text-[#555C56] tabular-nums">
              {total} {isEn ? "total orders" : "টি মোট অর্ডার"} ·{" "}
              {isEn ? "Live auto-refresh every 15s" : "প্রতি ১৫ সেকেন্ডে অটো-আপডেট"}
            </p>
          </div>

          {unreadOrdersCount > 0 && (
            <button
              type="button"
              onClick={onMarkOrdersSeen}
              className="h-7 px-2.5 inline-flex items-center gap-1.5 bg-[#0F4C4B] text-[#FFFBF4] rounded-[2px] text-[11px] font-semibold tabular-nums hover:bg-[#16221F] transition-colors"
            >
              <span>
                {isEn
                  ? `New Orders (${unreadOrdersCount}) · Mark Seen`
                  : `নতুন অর্ডার (${unreadOrdersCount}) · দেখা হয়েছে`}
              </span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#FFFDF9] border border-[#DFD8CA] hover:border-[#16221F] rounded-[2px] text-[12px] font-semibold text-[#1E2421]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isEn ? "Export CSV" : "CSV ডাউনলোড"}</span>
          </button>
          <button
            type="button"
            onClick={loadOrders}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#16221F] text-[#FAF7F2] rounded-[2px] text-[12px] font-semibold"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span>{isEn ? "Refresh" : "রিফ্রেশ"}</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px] p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 print:hidden">
        <div className="relative lg:col-span-2">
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
                ? "Search code, customer, mobile, tracking..."
                : "অর্ডার কোড, নাম, মোবাইল..."
            }
            className="w-full h-9 pl-9 pr-3 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] text-[13px]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] text-[12px]"
        >
          <option value="">{isEn ? "All Statuses" : "সব স্ট্যাটাস"}</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {getStatusLabel(s, isEn)}
            </option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => {
            setPage(1);
            setPaymentFilter(e.target.value);
          }}
          className="h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] text-[12px]"
        >
          <option value="">{isEn ? "All Payments" : "সব পেমেন্ট"}</option>
          {PAYMENT_STATUSES.map((p) => (
            <option key={p} value={p}>
              {p.toUpperCase()}
            </option>
          ))}
        </select>

        <select
          value={areaFilter}
          onChange={(e) => {
            setPage(1);
            setAreaFilter(e.target.value);
          }}
          className="h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] text-[12px]"
        >
          <option value="">{isEn ? "All Zones" : "সব এলাকা"}</option>
          <option value="inside_dhaka">
            {isEn ? "Inside Dhaka" : "ঢাকার ভিতরে"}
          </option>
          <option value="outside_dhaka">
            {isEn ? "Outside Dhaka" : "ঢাকার বাইরে"}
          </option>
        </select>

        <div className="flex items-center gap-1.5">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setPage(1);
              setFromDate(e.target.value);
            }}
            aria-label={isEn ? "From date" : "শুরুর তারিখ"}
            className="w-full h-9 px-2 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] text-[11px]"
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setPage(1);
              setToDate(e.target.value);
            }}
            aria-label={isEn ? "To date" : "শেষ তারিখ"}
            className="w-full h-9 px-2 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] text-[11px]"
          />
        </div>
      </div>

      {error && (
        <div className="p-3 bg-[#8B3A2B]/10 border border-[#8B3A2B]/40 text-[#8B3A2B] rounded-[2px] text-[13px] print:hidden">
          {error}
        </div>
      )}

      {/* Orders Ledger Table */}
      <div
        className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] overflow-x-auto print:hidden"
        data-lenis-prevent
      >
        <table className="w-full text-left text-[12px] min-w-[960px]">
          <thead className="bg-[#F3EFE6] border-b border-[#DFD8CA] text-[#555C56] uppercase text-[11px] tracking-wider">
            <tr>
              <th className="py-2.5 px-3 font-semibold">
                {isEn ? "Order" : "অর্ডার"}
              </th>
              <th className="py-2.5 px-3 font-semibold">
                {isEn ? "Customer & Address" : "গ্রাহক ও ঠিকানা"}
              </th>
              <th className="py-2.5 px-3 font-semibold">
                {isEn ? "Items" : "পণ্যসমূহ"}
              </th>
              <th className="py-2.5 px-3 font-semibold">
                {isEn ? "Payment & Total" : "পেমেন্ট ও মোট"}
              </th>
              <th className="py-2.5 px-3 font-semibold">
                {isEn ? "Status" : "স্ট্যাটাস"}
              </th>
              <th className="py-2.5 px-3 font-semibold text-right">
                {isEn ? "Actions" : "অ্যাকশন"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DFD8CA]">
            {loading && orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[#555C56]">
                  {isEn ? "Loading orders..." : "অর্ডার লোড হচ্ছে..."}
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[#555C56]">
                  {isEn ? "No matching orders found." : "কোনো অর্ডার পাওয়া যায়নি।"}
                </td>
              </tr>
            ) : (
              orders.map((o) => {
                const isCopied = copiedOrderId === o.id;
                const isUpdating = updatingStatusId === o.id;
                return (
                  <tr
                    key={o.id}
                    data-admin-order-row={o.order_code}
                    className="hover:bg-[#FAF7F2] align-top"
                  >
                    {/* Order Code + Timestamp */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <p className="font-bold text-[#16221F] tabular-nums">
                        {o.order_code}
                      </p>
                      <p className="text-[11px] text-[#555C56] tabular-nums mt-0.5">
                        {new Date(o.created_at).toLocaleString(
                          isEn ? "en-GB" : "bn-BD",
                          {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}
                      </p>
                    </td>

                    {/* Customer Name + Click-to-Call Phone + Full Address & District */}
                    <td className="py-3 px-3 max-w-[260px]">
                      <p className="font-semibold text-[#1E2421]">
                        {o.customer_name}
                      </p>
                      <a
                        href={`tel:${o.mobile}`}
                        className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#0F4C4B] hover:underline tabular-nums mt-0.5"
                      >
                        <Phone className="h-3 w-3 shrink-0" />
                        <span>{o.mobile}</span>
                      </a>
                      <p className="text-[11px] text-[#555C56] leading-snug mt-0.5">
                        {o.address}, <strong className="text-[#1E2421]">{o.district}</strong>
                      </p>
                    </td>

                    {/* Items */}
                    <td className="py-3 px-3 max-w-[250px]">
                      <ul className="space-y-1">
                        {(o.items || []).map((item) => (
                          <li
                            key={item.id}
                            className="text-[11.5px] leading-snug text-[#1E2421]"
                          >
                            <span className="font-medium">
                              {isEn
                                ? item.product_name_en ||
                                  item.product?.name_en ||
                                  item.product_name_bn ||
                                  item.product_id
                                : item.product_name_bn ||
                                  item.product?.name_bn ||
                                  item.product_name_en ||
                                  item.product_id}
                            </span>{" "}
                            <span className="text-[#555C56] tabular-nums">
                              ({formatAdminVariant(item.colour, item.size)} ×{" "}
                              {item.qty})
                            </span>
                          </li>
                        ))}
                      </ul>
                    </td>

                    {/* Payment + Total */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <p className="font-bold text-[13px] text-[#16221F] tabular-nums">
                        ৳{o.total_tk.toLocaleString()}
                      </p>
                      <div className="flex flex-wrap items-center gap-1 mt-1">
                        <span className="px-1.5 py-0.5 bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px] text-[10px] font-bold uppercase text-[#1E2421]">
                          {o.payment_method}
                        </span>
                        {o.delivery_charge_tk === 0 && (
                          <span className="px-1.5 py-0.5 bg-[#0F4C4B]/10 border border-[#0F4C4B]/30 rounded-[2px] text-[10px] font-semibold text-[#0F4C4B]">
                            {isEn ? "Free Delivery" : "ফ্রি ডেলিভারি"}
                          </span>
                        )}
                      </div>
                      {o.has_inbox_priced_items && (
                        <span className="block text-[10px] text-[#8B3A2B] font-semibold mt-0.5">
                          {isEn ? "Ask Price" : "আলোচনা সাপেক্ষ"}
                        </span>
                      )}
                    </td>

                    {/* Inline Status Control */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <select
                        aria-label={`${o.order_code} status`}
                        value={o.status}
                        disabled={isUpdating}
                        onChange={(e) =>
                          handleInlineStatusChange(
                            o.id,
                            e.target.value as AdminOrderStatus
                          )
                        }
                        className={`h-8 px-2 border rounded-[2px] text-[11.5px] font-semibold focus:outline-none ${
                          o.status === "cancelled" || o.status === "returned"
                            ? "bg-[#8B3A2B]/10 border-[#8B3A2B]/40 text-[#8B3A2B]"
                            : o.status === "delivered"
                              ? "bg-[#16221F] border-[#16221F] text-[#FAF7F2]"
                              : "bg-[#FAF7F2] border-[#DFD8CA] text-[#16221F]"
                        }`}
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option
                            key={s}
                            value={s}
                            className="bg-[#FFFDF9] text-[#16221F]"
                          >
                            {getStatusLabel(s, isEn)}
                          </option>
                        ))}
                      </select>
                      {o.courier_name && (
                        <p className="text-[10.5px] text-[#555C56] mt-1 tabular-nums">
                          {o.courier_name}
                          {o.tracking_code ? ` · ${o.tracking_code}` : ""}
                        </p>
                      )}
                    </td>

                    {/* Actions: 1-Click Copy for Pathao + Inspect */}
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          data-copy-pathao-btn="true"
                          onClick={() => handleCopyPathao(o)}
                          className={`inline-flex items-center gap-1 h-8 px-2.5 border rounded-[2px] text-[11px] font-semibold transition-colors ${
                            isCopied
                              ? "bg-[#0F4C4B] border-[#0F4C4B] text-[#FFFBF4]"
                              : "bg-[#FFFBF4] border-[#0F4C4B]/40 text-[#0F4C4B] hover:bg-[#0F4C4B] hover:text-[#FFFBF4]"
                          }`}
                        >
                          {isCopied ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {isCopied
                              ? isEn
                                ? "Copied"
                                : "কপি হয়েছে"
                              : isEn
                                ? "Copy for Pathao"
                                : "কপি (পাঠাও)"}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openOrderDrawer(o.id)}
                          className="inline-flex items-center gap-1 h-8 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] hover:border-[#16221F] rounded-[2px] text-[11px] font-semibold text-[#16221F]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>{isEn ? "Inspect" : "বিস্তারিত"}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-[12px] print:hidden">
          <span className="text-[#555C56] tabular-nums">
            {isEn
              ? `Page ${page} of ${totalPages}`
              : `পৃষ্ঠা ${page} / ${totalPages}`}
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

      {/* Order Detail Drawer + Printable Invoice */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[80] flex justify-end print:static print:block">
          <div
            className="fixed inset-0 bg-[#16221F]/55 print:hidden"
            onClick={() => setDrawerOpen(false)}
          />
          <div
            className="relative z-10 w-full max-w-[680px] bg-[#FAF7F2] h-full overflow-y-auto border-l border-[#DFD8CA] p-5 sm:p-6 space-y-5 print:max-w-none print:border-0 print:bg-white print:p-0 print:overflow-visible"
            data-lenis-prevent
          >
            <div className="flex items-center justify-between border-b border-[#DFD8CA] pb-3 print:hidden">
              <div>
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[#555C56]">
                  {isEn ? "Order Management" : "অর্ডার ব্যবস্থাপনা"}
                </p>
                <h3 className="text-[18px] font-bold text-[#1E2421] tabular-nums">
                  {detail?.order.order_code || "..."}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {detail && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleCopyPathao(detail.order)}
                      className="inline-flex items-center gap-1.5 h-8 px-3 bg-[#FFFBF4] border border-[#0F4C4B]/40 hover:bg-[#0F4C4B] hover:text-[#FFFBF4] text-[#0F4C4B] rounded-[2px] text-[12px] font-semibold transition-colors"
                    >
                      {copiedOrderId === detail.order.id ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {copiedOrderId === detail.order.id
                          ? isEn
                            ? "Copied"
                            : "কপি হয়েছে"
                          : isEn
                            ? "Copy for Pathao"
                            : "কপি (পাঠাও)"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 h-8 px-3 bg-[#FFFDF9] border border-[#DFD8CA] hover:border-[#16221F] rounded-[2px] text-[12px] font-semibold"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>{isEn ? "Print Invoice" : "ইনভয়েস প্রিন্ট"}</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label={isEn ? "Close drawer" : "বন্ধ করুন"}
                  className="h-8 w-8 flex items-center justify-center border border-[#DFD8CA] rounded-[2px] bg-[#FFFDF9]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {detailLoading || !detail ? (
              <div className="py-12 text-center text-[13px] text-[#555C56]">
                {isEn
                  ? "Loading order details..."
                  : "অর্ডারের তথ্য লোড হচ্ছে..."}
              </div>
            ) : (
              <>
                {/* Printable Invoice Header */}
                <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-4 space-y-4 print:border-black">
                  <div className="flex items-start justify-between border-b border-[#DFD8CA] pb-3">
                    <div>
                      <p className="text-[16px] font-bold tracking-tight text-[#16221F]">
                        ONE POINT PLUS
                      </p>
                      <p className="text-[11px] text-[#555C56]">
                        {isEn
                          ? "Invoice / Packing Slip"
                          : "ইনভয়েস / প্যাকিং স্লিপ"}
                      </p>
                    </div>
                    <div className="text-right text-[12px] tabular-nums">
                      <p className="font-bold">{detail.order.order_code}</p>
                      <p className="text-[#555C56]">
                        {new Date(detail.order.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Customer & Delivery */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[12px]">
                    <div>
                      <p className="font-bold uppercase text-[10px] tracking-wider text-[#555C56]">
                        {isEn ? "Customer" : "গ্রাহক"}
                      </p>
                      <p className="font-semibold text-[#1E2421] mt-0.5">
                        {detail.order.customer_name}
                      </p>
                      <a
                        href={`tel:${detail.order.mobile}`}
                        className="tabular-nums text-[#0F4C4B] font-semibold hover:underline"
                      >
                        {detail.order.mobile}
                      </a>
                      {detail.customer?.email && (
                        <p className="text-[#555C56]">
                          {detail.customer.email}
                        </p>
                      )}
                    </div>
                    <div>
                      <p className="font-bold uppercase text-[10px] tracking-wider text-[#555C56]">
                        {isEn ? "Delivery Address" : "ডেলিভারি ঠিকানা"}
                      </p>
                      <p className="text-[#1E2421] mt-0.5">
                        {detail.order.address}
                      </p>
                      <p className="text-[#555C56]">
                        {detail.order.district}
                        {detail.order.delivery_charge_tk === 0
                          ? isEn
                            ? " · Free Delivery"
                            : " · ফ্রি ডেলিভারি"
                          : ` (${detail.order.delivery_zone.replace("_", " ")})`}
                      </p>
                    </div>
                  </div>

                  {/* Line Items */}
                  <table className="w-full text-left text-[12px] border-t border-[#DFD8CA]">
                    <thead className="border-b border-[#DFD8CA] text-[#555C56]">
                      <tr>
                        <th className="py-2 font-semibold">
                          {isEn ? "Item" : "পণ্য"}
                        </th>
                        <th className="py-2 font-semibold">
                          {isEn ? "Variant" : "সাইজ/রঙ"}
                        </th>
                        <th className="py-2 font-semibold text-right">
                          {isEn ? "Qty" : "পরিমাণ"}
                        </th>
                        <th className="py-2 font-semibold text-right">
                          {isEn ? "Price" : "মূল্য"}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFD8CA]">
                      {detail.order.items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-2 font-medium">
                            {isEn
                              ? item.product_name_en ||
                                item.product?.name_en ||
                                item.product_id
                              : item.product_name_bn ||
                                item.product?.name_bn ||
                                item.product_id}
                          </td>
                          <td className="py-2 text-[#555C56]">
                            {formatAdminVariant(item.colour, item.size)}
                          </td>
                          <td className="py-2 text-right tabular-nums">
                            {item.qty}
                          </td>
                          <td className="py-2 text-right tabular-nums">
                            {item.unit_price_tk !== null
                              ? `৳${(item.unit_price_tk * item.qty).toLocaleString()}`
                              : isEn
                                ? "Ask Price"
                                : "আলোচনা সাপেক্ষ"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Totals */}
                  <div className="border-t border-[#DFD8CA] pt-3 space-y-1 text-[12px] tabular-nums">
                    {detail.order.delivery_charge_tk > 0 && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-[#555C56]">
                            {isEn ? "Subtotal" : "সাবটোটাল"}
                          </span>
                          <span>
                            ৳{detail.order.subtotal_tk.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#555C56]">
                            {isEn ? "Delivery Fee" : "ডেলিভারি চার্জ"}
                          </span>
                          <span>
                            ৳{detail.order.delivery_charge_tk.toLocaleString()}
                          </span>
                        </div>
                      </>
                    )}
                    <div
                      className={`flex justify-between text-[14px] font-bold text-[#16221F] ${
                        detail.order.delivery_charge_tk > 0
                          ? "pt-1 border-t border-[#DFD8CA]"
                          : ""
                      }`}
                    >
                      <span>{isEn ? "Payable Total" : "সর্বমোট"}</span>
                      <span>৳{detail.order.total_tk.toLocaleString()}</span>
                    </div>
                    {detail.order.courier_name && (
                      <div className="flex justify-between text-[11px] text-[#555C56] pt-1">
                        <span>
                          {isEn ? "Courier / Tracking" : "কুরিয়ার / ট্র্যাকিং"}
                        </span>
                        <span>
                          {detail.order.courier_name}{" "}
                          {detail.order.tracking_code
                            ? `(${detail.order.tracking_code})`
                            : ""}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Controls Form (Hidden when printing) */}
                <form
                  onSubmit={handleSaveOrder}
                  className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-4 space-y-3 print:hidden"
                >
                  <h4 className="text-[13px] font-bold text-[#1E2421]">
                    {isEn
                      ? "Fulfillment & Payment Controls"
                      : "অর্ডার ও পেমেন্ট নিয়ন্ত্রণ"}
                  </h4>

                  {saveMessage && (
                    <div className="p-2.5 bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px] text-[12px] font-medium">
                      {saveMessage}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#555C56] mb-1">
                        {isEn ? "Order Status" : "অর্ডার স্ট্যাটাস"}
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) =>
                          setEditStatus(e.target.value as AdminOrderStatus)
                        }
                        className="w-full h-9 px-2.5 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px] text-[12px]"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {getStatusLabel(s, isEn)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#555C56] mb-1">
                        {isEn ? "Payment Status" : "পেমেন্ট স্ট্যাটাস"}
                      </label>
                      <select
                        value={editPaymentStatus}
                        onChange={(e) =>
                          setEditPaymentStatus(
                            e.target.value as AdminPaymentStatus
                          )
                        }
                        className="w-full h-9 px-2.5 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px] text-[12px]"
                      >
                        {PAYMENT_STATUSES.map((p) => (
                          <option key={p} value={p}>
                            {p.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#555C56] mb-1">
                        {isEn ? "Payment Method" : "পেমেন্ট মাধ্যম"}
                      </label>
                      <select
                        value={editPaymentMethod}
                        onChange={(e) =>
                          setEditPaymentMethod(
                            e.target.value as AdminPaymentMethod
                          )
                        }
                        className="w-full h-9 px-2.5 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px] text-[12px]"
                      >
                        {PAYMENT_METHODS.map((m) => (
                          <option key={m} value={m}>
                            {m.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#555C56] mb-1">
                        {isEn ? "Courier Partner" : "কুরিয়ার"}
                      </label>
                      <select
                        value={editCourier}
                        onChange={(e) => setEditCourier(e.target.value)}
                        className="w-full h-9 px-2.5 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px] text-[12px]"
                      >
                        <option value="">
                          {isEn ? "Select courier..." : "কুরিয়ার নির্বাচন..."}
                        </option>
                        {COURIERS.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#555C56] mb-1">
                        {isEn ? "Tracking Code" : "ট্র্যাকিং কোড"}
                      </label>
                      <input
                        type="text"
                        value={editTracking}
                        onChange={(e) => setEditTracking(e.target.value)}
                        placeholder="e.g. PT-102938"
                        className="w-full h-9 px-2.5 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px] text-[12px]"
                      />
                    </div>
                  </div>

                  {detail.order.has_inbox_priced_items && (
                    <div className="p-3 bg-[#F3EFE6] border border-[#D9B44A]/60 rounded-[2px] space-y-2.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#16221F]">
                        {isEn
                          ? "Ask Price Quote Editor"
                          : "আলোচনা সাপেক্ষ মূল্য নির্ধারণ"}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-[#555C56] mb-1">
                            {isEn
                              ? "Quoted Subtotal (Tk)"
                              : "নির্ধারিত সাবটোটাল (টাকা)"}
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={editQuotedSubtotal}
                            onChange={(e) =>
                              setEditQuotedSubtotal(e.target.value)
                            }
                            className="w-full h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] text-[12px]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#555C56] mb-1">
                            {isEn ? "Quote Note" : "কোট নোট"}
                          </label>
                          <input
                            type="text"
                            value={editQuoteNote}
                            onChange={(e) => setEditQuoteNote(e.target.value)}
                            className="w-full h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] text-[12px]"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-semibold text-[#555C56] mb-1">
                      {isEn ? "Internal Staff Note" : "অভ্যন্তরীণ নোট"}
                    </label>
                    <textarea
                      rows={2}
                      value={editInternalNote}
                      onChange={(e) => setEditInternalNote(e.target.value)}
                      className="w-full p-2.5 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px] text-[12px]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="h-9 px-5 bg-[#16221F] hover:bg-[#23342E] disabled:opacity-60 text-[#FAF7F2] text-[12px] font-semibold rounded-[2px]"
                  >
                    {saving
                      ? isEn
                        ? "Saving..."
                        : "সংরক্ষণ হচ্ছে..."
                      : isEn
                        ? "Save Order Changes"
                        : "পরিবর্তন সংরক্ষণ করুন"}
                  </button>
                </form>

                {/* Chronological Order History */}
                <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-4 space-y-3 print:hidden">
                  <h4 className="text-[13px] font-bold text-[#1E2421]">
                    {isEn ? "Order Audit History" : "অর্ডার ইতিহাস"}
                  </h4>
                  {detail.audit_timeline.length === 0 ? (
                    <p className="text-[12px] text-[#555C56]">
                      {isEn
                        ? "No audit entries recorded yet."
                        : "এখনো কোনো অডিট রেকর্ড নেই।"}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {detail.audit_timeline.map((entry) => (
                        <div
                          key={entry.id}
                          className="border-l-2 border-[#D9B44A] pl-3 py-0.5 text-[12px]"
                        >
                          <p className="font-semibold text-[#1E2421]">
                            {entry.summary}
                          </p>
                          <p className="text-[11px] text-[#555C56] tabular-nums">
                            @{entry.admin_username} ·{" "}
                            {new Date(entry.created_at).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
