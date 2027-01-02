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
  Truck,
  X,
} from "lucide-react";
import { adminApi } from "@/lib/adminApi";
import { formatAdminVariant, formatOrderForPathao } from "@/lib/adminAlerts";
import type {
  AdminOrder,
  AdminOrderDetailResponse,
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

type CanonicalOrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

const CANONICAL_STATUSES: CanonicalOrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

function toCanonicalStatus(raw: string): CanonicalOrderStatus {
  const s = raw.toLowerCase();
  if (s === "new" || s === "pending") return "PENDING";
  if (s === "confirmed" || s === "packed") return "CONFIRMED";
  if (s === "shipped") return "SHIPPED";
  if (s === "delivered") return "DELIVERED";
  return "CANCELLED";
}

function getCanonicalStatusLabel(
  status: CanonicalOrderStatus,
  isEn: boolean
): string {
  const map: Record<CanonicalOrderStatus, { en: string; bn: string }> = {
    PENDING: { en: "Pending", bn: "পেন্ডিং" },
    CONFIRMED: { en: "Confirmed", bn: "কনফার্মড" },
    SHIPPED: { en: "Shipped", bn: "শিপড" },
    DELIVERED: { en: "Delivered", bn: "ডেলিভার্ড" },
    CANCELLED: { en: "Cancelled", bn: "বাতিল" },
  };
  return isEn ? map[status].en : map[status].bn;
}

function getStatusSelectClasses(status: CanonicalOrderStatus): string {
  switch (status) {
    case "PENDING":
      return "bg-[#FEF0C7] border-[#F7D68E] text-[#B54708]";
    case "CONFIRMED":
      return "bg-[#E0F2FE] border-[#BAE6FD] text-[#075985]";
    case "SHIPPED":
      return "bg-[#E6F4F1] border-[#A7D7D2] text-[#0F4C4B]";
    case "DELIVERED":
      return "bg-[#DCFCE7] border-[#86EFAC] text-[#067647]";
    case "CANCELLED":
      return "bg-[#FEE2E2] border-[#FCA5A5] text-[#B42318]";
  }
}

const PAYMENT_STATUSES: AdminPaymentStatus[] = [
  "unpaid",
  "pending",
  "paid",
  "partial",
  "verification_pending",
  "refunded",
  "failed",
  "cancelled",
];

const PAYMENT_METHODS: AdminPaymentMethod[] = [
  "cod",
  "bkash",
  "nagad",
  "rocket",
  "sslcommerz",
  "bank",
];

const COURIER_STATUSES = [
  "",
  "Ready for Pickup",
  "Picked Up",
  "In Transit",
  "Out for Delivery",
  "Delivered",
  "Returned",
];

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
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  // Order Detail Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detail, setDetail] = useState<AdminOrderDetailResponse | null>(null);

  // Fulfillment fields
  const [editStatus, setEditStatus] = useState<CanonicalOrderStatus>("PENDING");
  const [editPaymentStatus, setEditPaymentStatus] =
    useState<AdminPaymentStatus>("unpaid");
  const [editPaymentMethod, setEditPaymentMethod] =
    useState<AdminPaymentMethod>("cod");
  const [editQuotedSubtotal, setEditQuotedSubtotal] = useState("");
  const [editQuoteNote, setEditQuoteNote] = useState("");
  const [editInternalNote, setEditInternalNote] = useState("");
  const [savingOrder, setSavingOrder] = useState(false);
  const [orderSaveMsg, setOrderSaveMsg] = useState<string | null>(null);

  // Pathao Dispatch Box fields
  const [courierName, setCourierName] = useState("Pathao");
  const [consignmentId, setConsignmentId] = useState("");
  const [courierStatus, setCourierStatus] = useState("");
  const [parcelWeightKg, setParcelWeightKg] = useState("0.5");
  const [pathaoCityId, setPathaoCityId] = useState("");
  const [pathaoZoneId, setPathaoZoneId] = useState("");
  const [pathaoAreaId, setPathaoAreaId] = useState("");
  const [savingCourier, setSavingCourier] = useState(false);
  const [courierSaveMsg, setCourierSaveMsg] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getOrders({
        status: statusFilter || undefined,
        payment_status: paymentFilter || undefined,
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
  }, [statusFilter, paymentFilter, search, fromDate, toDate, page, isEn]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders, liveOrdersVersion]);

  const openOrderModal = useCallback(
    async (orderId: string) => {
      setModalOpen(true);
      setDetailLoading(true);
      setOrderSaveMsg(null);
      setCourierSaveMsg(null);
      try {
        const data = await adminApi.getOrderDetail(orderId);
        setDetail(data);
        const o = data.order;
        setEditStatus(toCanonicalStatus(o.status));
        setEditPaymentStatus(o.payment_status);
        setEditPaymentMethod(o.payment_method);
        setEditQuotedSubtotal(
          o.quoted_subtotal !== null && o.quoted_subtotal !== undefined
            ? String(o.quoted_subtotal)
            : String(o.subtotal_tk || "")
        );
        setEditQuoteNote(o.quote_note || "");
        setEditInternalNote(o.internal_note || "");

        // Pathao fields
        setCourierName(o.courier_name || "Pathao");
        setConsignmentId(o.consignment_id || o.tracking_code || "");
        setCourierStatus(o.courier_status || "");
        setParcelWeightKg(
          typeof o.parcel_weight_kg === "number"
            ? String(o.parcel_weight_kg)
            : "0.5"
        );
        setPathaoCityId(
          o.pathao_city_id !== null && o.pathao_city_id !== undefined
            ? String(o.pathao_city_id)
            : ""
        );
        setPathaoZoneId(
          o.pathao_zone_id !== null && o.pathao_zone_id !== undefined
            ? String(o.pathao_zone_id)
            : ""
        );
        setPathaoAreaId(
          o.pathao_area_id !== null && o.pathao_area_id !== undefined
            ? String(o.pathao_area_id)
            : ""
        );
      } catch (err) {
        setOrderSaveMsg(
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
      openOrderModal(initialInspectOrderId);
      onClearInspectOrder?.();
    }
  }, [initialInspectOrderId, onClearInspectOrder, openOrderModal]);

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
    nextStatus: CanonicalOrderStatus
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
        setEditStatus(toCanonicalStatus(updated.status));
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
    setSavingOrder(true);
    setOrderSaveMsg(null);
    try {
      const payload: Parameters<typeof adminApi.updateOrder>[1] = {
        status: editStatus,
        payment_status: editPaymentStatus,
        payment_method: editPaymentMethod,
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
      await openOrderModal(detail.order.id);
      await loadOrders();
      onRefreshStats?.();
      setOrderSaveMsg(isEn ? "Order saved." : "অর্ডার সংরক্ষিত হয়েছে।");
    } catch (err) {
      setOrderSaveMsg(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to save order."
            : "অর্ডার সংরক্ষণ ব্যর্থ হয়েছে।"
      );
    } finally {
      setSavingOrder(false);
    }
  };

  const handleSavePathaoDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    setSavingCourier(true);
    setCourierSaveMsg(null);
    try {
      const weightVal = Number(parcelWeightKg);
      if (Number.isNaN(weightVal) || weightVal < 0.1 || weightVal > 50) {
        setCourierSaveMsg(
          isEn
            ? "Parcel weight must be between 0.1 and 50 kg."
            : "পার্সেলের ওজন ০.১ থেকে ৫০ কেজির মধ্যে হতে হবে।"
        );
        setSavingCourier(false);
        return;
      }

      const parseOptInt = (v: string) => {
        const trimmed = v.trim();
        if (!trimmed) return null;
        const n = Number(trimmed);
        return Number.isInteger(n) && n > 0 ? n : null;
      };

      await adminApi.updateOrderCourier(detail.order.id, {
        courier_name: courierName.trim() || "Pathao",
        consignment_id: consignmentId.trim() || null,
        tracking_code: consignmentId.trim() || null,
        courier_status: courierStatus.trim() || null,
        parcel_weight_kg: weightVal,
        pathao_city_id: parseOptInt(pathaoCityId),
        pathao_zone_id: parseOptInt(pathaoZoneId),
        pathao_area_id: parseOptInt(pathaoAreaId),
      });
      await openOrderModal(detail.order.id);
      await loadOrders();
      setCourierSaveMsg(
        isEn
          ? "Pathao dispatch metadata saved."
          : "পাঠাও ডিসপ্যাচ তথ্য সংরক্ষিত হয়েছে।"
      );
    } catch (err) {
      setCourierSaveMsg(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to save Pathao metadata."
            : "পাঠাও তথ্য সংরক্ষণ ব্যর্থ হয়েছে।"
      );
    } finally {
      setSavingCourier(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-2.5">
          <div>
            <h2 className="text-[16px] font-semibold text-[#16221F]">
              {isEn ? "Orders Ledger" : "অর্ডার ও লেনদেন"}
            </h2>
            <p className="text-[12.5px] text-[#5B6561] tabular-nums">
              {total} {isEn ? "total orders" : "টি মোট অর্ডার"} ·{" "}
              {isEn ? "15s live sync" : "১৫ সেকেন্ডে অটো-সিঙ্ক"}
            </p>
          </div>

          {unreadOrdersCount > 0 && (
            <button
              type="button"
              onClick={onMarkOrdersSeen}
              className="h-7 px-2.5 inline-flex items-center gap-1.5 bg-[#0F4C4B] text-[#FFFFFF] rounded text-[11.5px] font-semibold tabular-nums hover:bg-[#0B3A39]"
            >
              {isEn
                ? `Mark ${unreadOrdersCount} New Seen`
                : `${unreadOrdersCount}টি নতুন দেখা হয়েছে`}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              adminApi
                .downloadOrdersCsv()
                .catch((e) => setError(e instanceof Error ? e.message : "Error"))
            }
            className="inline-flex items-center gap-1.5 h-9 px-3 bg-[#FFFFFF] border border-[#D8CEBD] hover:border-[#16221F] rounded text-[12px] font-semibold text-[#16221F]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isEn ? "Export CSV" : "CSV"}</span>
          </button>
          <button
            type="button"
            onClick={loadOrders}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#0F4C4B] hover:bg-[#0B3A39] text-[#FFFFFF] rounded text-[12px] font-semibold"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span>{isEn ? "Refresh" : "রিফ্রেশ"}</span>
          </button>
        </div>
      </div>

      {/* Zero-Clip Responsive Filter Bar */}
      <div
        data-admin-orders-filter-bar="true"
        className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-3.5 flex flex-wrap items-center gap-2.5 print:hidden"
      >
        <div className="relative flex-1 min-w-[200px]">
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
                ? "Search code, name, phone, consignment..."
                : "অর্ডার কোড, নাম, ফোন, কনসাইনমেন্ট..."
            }
            className="w-full h-10 pl-9 pr-3 bg-[#FFFBF4] border border-[#D8CEBD] focus:border-[#0F4C4B] focus:outline-none rounded text-[16px] sm:text-[13px] text-[#16221F]"
          />
        </div>

        <select
          aria-label={isEn ? "Filter by status" : "স্ট্যাটাস ফিল্টার"}
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="h-10 px-3 bg-[#FFFBF4] border border-[#D8CEBD] focus:border-[#0F4C4B] focus:outline-none rounded text-[16px] sm:text-[13px] text-[#16221F] w-full sm:w-auto sm:min-w-[140px]"
        >
          <option value="">{isEn ? "All Statuses" : "সব স্ট্যাটাস"}</option>
          {CANONICAL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {getCanonicalStatusLabel(s, isEn)}
            </option>
          ))}
        </select>

        <select
          aria-label={isEn ? "Filter by payment" : "পেমেন্ট ফিল্টার"}
          value={paymentFilter}
          onChange={(e) => {
            setPage(1);
            setPaymentFilter(e.target.value);
          }}
          className="h-10 px-3 bg-[#FFFBF4] border border-[#D8CEBD] focus:border-[#0F4C4B] focus:outline-none rounded text-[16px] sm:text-[13px] text-[#16221F] w-full sm:w-auto sm:min-w-[140px]"
        >
          <option value="">{isEn ? "All Payments" : "সব পেমেন্ট"}</option>
          {PAYMENT_STATUSES.map((p) => (
            <option key={p} value={p}>
              {p.toUpperCase()}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setPage(1);
              setFromDate(e.target.value);
            }}
            aria-label={isEn ? "From date" : "শুরুর তারিখ"}
            className="flex-1 sm:flex-none sm:w-[138px] h-10 px-2.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[13px] text-[#16221F]"
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setPage(1);
              setToDate(e.target.value);
            }}
            aria-label={isEn ? "To date" : "শেষ তারিখ"}
            className="flex-1 sm:flex-none sm:w-[138px] h-10 px-2.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[13px] text-[#16221F]"
          />
        </div>
      </div>

      {error && (
        <div className="p-3 bg-[#FEE2E2] border border-[#FCA5A5] text-[#B42318] rounded text-[13px] print:hidden">
          {error}
        </div>
      )}

      {/* Desktop Orders Table */}
      <div className="hidden md:block bg-[#FFFFFF] border border-[#D8CEBD] rounded-md overflow-x-auto print:hidden">
        <table className="w-full text-left text-[13px] min-w-[920px]">
          <thead className="bg-[#FFFBF4] border-b border-[#D8CEBD] text-[#5B6561] uppercase text-[11px] tracking-[0.06em]">
            <tr>
              <th className="py-3 px-4 font-semibold">
                {isEn ? "Order" : "অর্ডার"}
              </th>
              <th className="py-3 px-4 font-semibold">
                {isEn ? "Customer & Address" : "গ্রাহক ও ঠিকানা"}
              </th>
              <th className="py-3 px-4 font-semibold">
                {isEn ? "Items" : "পণ্যসমূহ"}
              </th>
              <th className="py-3 px-4 font-semibold">
                {isEn ? "Total & Payment" : "মোট ও পেমেন্ট"}
              </th>
              <th className="py-3 px-4 font-semibold">
                {isEn ? "Status" : "স্ট্যাটাস"}
              </th>
              <th className="py-3 px-4 font-semibold text-right">
                {isEn ? "Actions" : "অ্যাকশন"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D8CEBD]">
            {loading && orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-[#5B6561]">
                  {isEn ? "Loading orders..." : "অর্ডার লোড হচ্ছে..."}
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-[#5B6561]">
                  {isEn ? "No matching orders found." : "কোনো অর্ডার পাওয়া যায়নি।"}
                </td>
              </tr>
            ) : (
              orders.map((o) => {
                const canonical = toCanonicalStatus(o.status);
                const isCopied = copiedOrderId === o.id;
                const isUpdating = updatingStatusId === o.id;
                return (
                  <tr
                    key={o.id}
                    data-admin-order-row={o.order_code}
                    className="hover:bg-[#FFFBF4]/70 align-top"
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-semibold text-[#16221F] tabular-nums">
                        {o.order_code}
                      </p>
                      <p className="text-[11.5px] text-[#5B6561] tabular-nums mt-0.5">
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

                    <td className="py-3.5 px-4 max-w-[260px]">
                      <p className="font-semibold text-[#16221F]">
                        {o.customer_name}
                      </p>
                      <a
                        href={`tel:${o.mobile}`}
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0F4C4B] hover:underline tabular-nums mt-0.5"
                      >
                        <Phone className="h-3 w-3 shrink-0" />
                        <span>{o.mobile}</span>
                      </a>
                      <p className="text-[12px] text-[#5B6561] leading-snug mt-0.5">
                        {o.address},{" "}
                        <strong className="text-[#16221F] font-medium">
                          {o.district}
                        </strong>
                      </p>
                    </td>

                    <td className="py-3.5 px-4 max-w-[240px]">
                      <ul className="space-y-1">
                        {(o.items || []).map((item) => (
                          <li
                            key={item.id}
                            className="text-[12px] leading-snug text-[#16221F]"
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
                            <span className="text-[#5B6561] tabular-nums">
                              ({formatAdminVariant(item.colour, item.size)} ×{" "}
                              {item.qty})
                            </span>
                          </li>
                        ))}
                      </ul>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-bold text-[14px] text-[#16221F] tabular-nums">
                        ৳{o.total_tk.toLocaleString()}
                      </p>
                      <div className="flex flex-wrap items-center gap-1 mt-1">
                        <span className="px-1.5 py-0.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[10.5px] font-semibold uppercase text-[#16221F]">
                          {o.payment_method}
                        </span>
                        {o.delivery_charge_tk === 0 && (
                          <span className="px-1.5 py-0.5 bg-[#E6F4F1] border border-[#A7D7D2] rounded text-[10.5px] font-semibold text-[#0F4C4B]">
                            {isEn ? "Free Delivery" : "ফ্রি ডেলিভারি"}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <select
                        aria-label={`${o.order_code} status`}
                        value={canonical}
                        disabled={isUpdating}
                        onChange={(e) =>
                          handleInlineStatusChange(
                            o.id,
                            e.target.value as CanonicalOrderStatus
                          )
                        }
                        className={`h-8 px-2.5 border rounded text-[12px] font-semibold focus:outline-none ${getStatusSelectClasses(
                          canonical
                        )}`}
                      >
                        {CANONICAL_STATUSES.map((s) => (
                          <option
                            key={s}
                            value={s}
                            className="bg-[#FFFFFF] text-[#16221F]"
                          >
                            {getCanonicalStatusLabel(s, isEn)}
                          </option>
                        ))}
                      </select>
                      {(o.consignment_id || o.tracking_code) && (
                        <p className="text-[11px] text-[#5B6561] mt-1 tabular-nums">
                          {o.courier_name || "Pathao"} ·{" "}
                          {o.consignment_id || o.tracking_code}
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          data-copy-pathao-btn="true"
                          onClick={() => handleCopyPathao(o)}
                          className={`inline-flex items-center gap-1 h-8 px-2.5 border rounded text-[11.5px] font-semibold transition-colors ${
                            isCopied
                              ? "bg-[#0F4C4B] border-[#0F4C4B] text-[#FFFFFF]"
                              : "bg-[#FFFBF4] border-[#0F4C4B]/40 text-[#0F4C4B] hover:bg-[#0F4C4B] hover:text-[#FFFFFF]"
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
                                ? "Copy (Pathao)"
                                : "কপি (পাঠাও)"}
                          </span>
                        </button>
                        <button
                          type="button"
                          data-inspect-order-btn={o.order_code}
                          onClick={() => openOrderModal(o.id)}
                          className="inline-flex items-center gap-1 h-8 px-2.5 bg-[#FFFFFF] border border-[#D8CEBD] hover:border-[#16221F] rounded text-[11.5px] font-semibold text-[#16221F]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>
                            {isEn ? "Receipt" : "বিস্তারিত / রিসিট"}
                          </span>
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

      {/* Mobile Stacked Order Cards (Zero Horizontal Overflow at 390px) */}
      <div className="md:hidden space-y-3 print:hidden">
        {loading && orders.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-6 text-center text-[13px] text-[#5B6561]">
            {isEn ? "Loading orders..." : "অর্ডার লোড হচ্ছে..."}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-6 text-center text-[13px] text-[#5B6561]">
            {isEn ? "No matching orders found." : "কোনো অর্ডার পাওয়া যায়নি।"}
          </div>
        ) : (
          orders.map((o) => {
            const canonical = toCanonicalStatus(o.status);
            const isCopied = copiedOrderId === o.id;
            return (
              <div
                key={o.id}
                data-admin-order-card={o.order_code}
                className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-[14px] text-[#16221F] tabular-nums">
                      {o.order_code}
                    </p>
                    <p className="text-[11.5px] text-[#5B6561] tabular-nums">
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
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[15px] text-[#16221F] tabular-nums">
                      ৳{o.total_tk.toLocaleString()}
                    </p>
                    {o.delivery_charge_tk === 0 && (
                      <span className="inline-block px-1.5 py-0.5 bg-[#E6F4F1] border border-[#A7D7D2] rounded text-[10px] font-semibold text-[#0F4C4B]">
                        {isEn ? "Free Delivery" : "ফ্রি ডেলিভারি"}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-[12.5px] space-y-1 border-t border-[#D8CEBD] pt-2.5">
                  <p className="font-semibold text-[#16221F]">
                    {o.customer_name}
                  </p>
                  <a
                    href={`tel:${o.mobile}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#0F4C4B] tabular-nums"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>{o.mobile}</span>
                  </a>
                  <p className="text-[#5B6561]">
                    {o.address}, {o.district}
                  </p>
                </div>

                <div className="text-[12px] text-[#16221F] bg-[#FFFBF4] border border-[#D8CEBD] rounded p-2.5 space-y-1">
                  {(o.items || []).map((item) => (
                    <p key={item.id} className="truncate">
                      {isEn
                        ? item.product_name_en || item.product_id
                        : item.product_name_bn || item.product_name_en}{" "}
                      ({formatAdminVariant(item.colour, item.size)} × {item.qty})
                    </p>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <select
                    aria-label={`${o.order_code} mobile status`}
                    value={canonical}
                    onChange={(e) =>
                      handleInlineStatusChange(
                        o.id,
                        e.target.value as CanonicalOrderStatus
                      )
                    }
                    className={`h-10 px-2.5 border rounded text-[13px] font-semibold flex-1 min-w-[120px] ${getStatusSelectClasses(
                      canonical
                    )}`}
                  >
                    {CANONICAL_STATUSES.map((s) => (
                      <option
                        key={s}
                        value={s}
                        className="bg-[#FFFFFF] text-[#16221F]"
                      >
                        {getCanonicalStatusLabel(s, isEn)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleCopyPathao(o)}
                    className="h-10 px-3 border border-[#0F4C4B]/40 bg-[#FFFBF4] text-[#0F4C4B] rounded text-[12px] font-semibold inline-flex items-center gap-1"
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
                          : "কপি"
                        : isEn
                          ? "Pathao"
                          : "পাঠাও"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openOrderModal(o.id)}
                    className="h-10 px-3 border border-[#D8CEBD] bg-[#FFFFFF] text-[#16221F] rounded text-[12px] font-semibold inline-flex items-center gap-1"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{isEn ? "Receipt" : "বিস্তারিত"}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-[12.5px] print:hidden">
          <span className="text-[#5B6561] tabular-nums">
            {isEn
              ? `Page ${page} of ${totalPages}`
              : `পৃষ্ঠা ${page} / ${totalPages}`}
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

      {/* Order Detail & Pathao Dispatch Modal */}
      {modalOpen && (
        <div
          data-admin-order-modal="true"
          className="fixed inset-0 z-[80] flex justify-end print:static print:block"
        >
          <div
            className="fixed inset-0 bg-[#16221F]/55 print:hidden"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-[700px] bg-[#FFFBF4] h-full overflow-y-auto border-l border-[#D8CEBD] p-5 sm:p-6 space-y-5 shadow-[0_12px_32px_rgba(22,34,31,0.14)] print:max-w-none print:border-0 print:bg-white print:p-0 print:shadow-none">
            <div className="flex items-center justify-between border-b border-[#D8CEBD] pb-3.5 print:hidden">
              <div>
                <p className="text-[11px] uppercase tracking-[0.06em] font-semibold text-[#5B6561]">
                  {isEn ? "Order Receipt & Dispatch" : "অর্ডার রিসিট ও ডিসপ্যাচ"}
                </p>
                <h3 className="text-[18px] font-bold text-[#16221F] tabular-nums">
                  {detail?.order.order_code || "..."}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {detail && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleCopyPathao(detail.order)}
                      className="inline-flex items-center gap-1.5 h-9 px-3 bg-[#FFFFFF] border border-[#0F4C4B]/40 hover:bg-[#0F4C4B] hover:text-[#FFFFFF] text-[#0F4C4B] rounded text-[12px] font-semibold transition-colors"
                    >
                      {copiedOrderId === detail.order.id ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span className="hidden sm:inline">
                        {copiedOrderId === detail.order.id
                          ? isEn
                            ? "Copied"
                            : "কপি হয়েছে"
                          : isEn
                            ? "Copy (Pathao)"
                            : "কপি (পাঠাও)"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 h-9 px-3 bg-[#FFFFFF] border border-[#D8CEBD] hover:border-[#16221F] rounded text-[12px] font-semibold text-[#16221F]"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">
                        {isEn ? "Print" : "প্রিন্ট"}
                      </span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label={isEn ? "Close modal" : "বন্ধ করুন"}
                  className="h-9 w-9 flex items-center justify-center border border-[#D8CEBD] rounded bg-[#FFFFFF] text-[#16221F]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {detailLoading || !detail ? (
              <div className="py-12 text-center text-[13px] text-[#5B6561]">
                {isEn
                  ? "Loading order details..."
                  : "অর্ডারের তথ্য লোড হচ্ছে..."}
              </div>
            ) : (
              <>
                {/* Clean Printable Invoice */}
                <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-5 space-y-4 print:border-black">
                  <div className="flex items-start justify-between border-b border-[#D8CEBD] pb-3">
                    <div>
                      <p className="text-[16px] font-bold tracking-tight text-[#16221F]">
                        ONE POINT PLUS
                      </p>
                      <p className="text-[11.5px] text-[#5B6561]">
                        {isEn
                          ? "Invoice / Packing Slip"
                          : "ইনভয়েস / প্যাকিং স্লিপ"}
                      </p>
                    </div>
                    <div className="text-right text-[12px] tabular-nums">
                      <p className="font-bold text-[#16221F]">
                        {detail.order.order_code}
                      </p>
                      <p className="text-[#5B6561]">
                        {new Date(detail.order.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[12.5px]">
                    <div>
                      <p className="font-semibold uppercase text-[10.5px] tracking-[0.06em] text-[#5B6561]">
                        {isEn ? "Customer" : "গ্রাহক"}
                      </p>
                      <p className="font-semibold text-[#16221F] mt-0.5">
                        {detail.order.customer_name}
                      </p>
                      <a
                        href={`tel:${detail.order.mobile}`}
                        className="tabular-nums text-[#0F4C4B] font-semibold hover:underline"
                      >
                        {detail.order.mobile}
                      </a>
                      {detail.customer?.email && (
                        <p className="text-[#5B6561]">
                          {detail.customer.email}
                        </p>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold uppercase text-[10.5px] tracking-[0.06em] text-[#5B6561]">
                        {isEn ? "Delivery Address" : "ডেলিভারি ঠিকানা"}
                      </p>
                      <p className="text-[#16221F] mt-0.5">
                        {detail.order.address}
                      </p>
                      <p className="text-[#5B6561]">
                        {detail.order.district}
                        {detail.order.delivery_charge_tk === 0
                          ? isEn
                            ? " · Free Delivery"
                            : " · ফ্রি ডেলিভারি"
                          : ` · ${detail.order.delivery_zone.replace("_", " ")}`}
                      </p>
                    </div>
                  </div>

                  <table className="w-full text-left text-[12.5px] border-t border-[#D8CEBD]">
                    <thead className="border-b border-[#D8CEBD] text-[#5B6561] text-[11px] uppercase">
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
                          {isEn ? "Amount" : "মূল্য"}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D8CEBD]">
                      {detail.order.items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-2 font-medium text-[#16221F]">
                            {isEn
                              ? item.product_name_en ||
                                item.product?.name_en ||
                                item.product_id
                              : item.product_name_bn ||
                                item.product?.name_bn ||
                                item.product_id}
                          </td>
                          <td className="py-2 text-[#5B6561]">
                            {formatAdminVariant(item.colour, item.size)}
                          </td>
                          <td className="py-2 text-right tabular-nums">
                            {item.qty}
                          </td>
                          <td className="py-2 text-right tabular-nums font-medium">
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

                  <div className="border-t border-[#D8CEBD] pt-3 space-y-1 text-[12.5px] tabular-nums">
                    {detail.order.delivery_charge_tk > 0 && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-[#5B6561]">
                            {isEn ? "Subtotal" : "সাবটোটাল"}
                          </span>
                          <span>
                            ৳{detail.order.subtotal_tk.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#5B6561]">
                            {isEn ? "Delivery Fee" : "ডেলিভারি চার্জ"}
                          </span>
                          <span>
                            ৳{detail.order.delivery_charge_tk.toLocaleString()}
                          </span>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between text-[15px] font-bold text-[#16221F] pt-1 border-t border-[#D8CEBD]">
                      <span>{isEn ? "Payable Total" : "সর্বমোট"}</span>
                      <span>৳{detail.order.total_tk.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Pathao Dispatch Box (Phase 3 API Ready) */}
                <form
                  onSubmit={handleSavePathaoDispatch}
                  data-pathao-dispatch-box="true"
                  className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-5 space-y-3.5 print:hidden"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8CEBD] pb-2.5">
                    <div className="flex items-center gap-2">
                      <Truck
                        className="h-4 w-4 text-[#0F4C4B]"
                        strokeWidth={1.75}
                      />
                      <h4 className="text-[14px] font-semibold text-[#16221F]">
                        {isEn
                          ? "Pathao Dispatch Box"
                          : "পাঠাও ডিসপ্যাচ তথ্য"}
                      </h4>
                    </div>
                    <span className="px-2 py-0.5 bg-[#E6F4F1] border border-[#A7D7D2] text-[#0F4C4B] rounded text-[10.5px] font-semibold">
                      {isEn
                        ? "Pathao API Ready (Phase 3)"
                        : "পাঠাও API রেডি (ফেজ ৩)"}
                    </span>
                  </div>

                  {courierSaveMsg && (
                    <div className="p-2.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[12px] font-medium text-[#16221F]">
                      {courierSaveMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12.5px]">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5B6561] mb-1">
                        {isEn ? "Parcel Weight (kg)" : "পার্সেল ওজন (কেজি)"}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        max="50"
                        value={parcelWeightKg}
                        onChange={(e) => setParcelWeightKg(e.target.value)}
                        className="w-full h-10 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[16px] sm:text-[13px] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5B6561] mb-1">
                        {isEn ? "Consignment ID" : "কনসাইনমেন্ট আইডি"}
                      </label>
                      <input
                        type="text"
                        value={consignmentId}
                        onChange={(e) => setConsignmentId(e.target.value)}
                        placeholder="e.g. DL12093847"
                        className="w-full h-10 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[16px] sm:text-[13px] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5B6561] mb-1">
                        {isEn ? "Courier Status" : "কুরিয়ার স্ট্যাটাস"}
                      </label>
                      <select
                        value={courierStatus}
                        onChange={(e) => setCourierStatus(e.target.value)}
                        className="w-full h-10 px-2.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[16px] sm:text-[13px]"
                      >
                        {COURIER_STATUSES.map((st) => (
                          <option key={st || "none"} value={st}>
                            {st || (isEn ? "Not dispatched" : "নির্ধারিত নয়")}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12.5px]">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5B6561] mb-1">
                        Pathao City ID
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={pathaoCityId}
                        onChange={(e) => setPathaoCityId(e.target.value)}
                        placeholder="Optional"
                        className="w-full h-9 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[13px] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5B6561] mb-1">
                        Pathao Zone ID
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={pathaoZoneId}
                        onChange={(e) => setPathaoZoneId(e.target.value)}
                        placeholder="Optional"
                        className="w-full h-9 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[13px] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5B6561] mb-1">
                        Pathao Area ID
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={pathaoAreaId}
                        onChange={(e) => setPathaoAreaId(e.target.value)}
                        placeholder="Optional"
                        className="w-full h-9 px-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[13px] tabular-nums"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingCourier}
                    className="h-9 px-4 bg-[#0F4C4B] hover:bg-[#0B3A39] disabled:opacity-60 text-[#FFFFFF] text-[12.5px] font-semibold rounded"
                  >
                    {savingCourier
                      ? isEn
                        ? "Saving..."
                        : "সংরক্ষণ হচ্ছে..."
                      : isEn
                        ? "Save Pathao Dispatch Info"
                        : "পাঠাও তথ্য সংরক্ষণ করুন"}
                  </button>
                </form>

                {/* Status & Payment Controls */}
                <form
                  onSubmit={handleSaveOrder}
                  className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-5 space-y-3.5 print:hidden"
                >
                  <h4 className="text-[14px] font-semibold text-[#16221F] border-b border-[#D8CEBD] pb-2">
                    {isEn
                      ? "Fulfillment & Payment Controls"
                      : "অর্ডার ও পেমেন্ট নিয়ন্ত্রণ"}
                  </h4>

                  {orderSaveMsg && (
                    <div className="p-2.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[12px] font-medium">
                      {orderSaveMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5B6561] mb-1">
                        {isEn ? "Order Status" : "অর্ডার স্ট্যাটাস"}
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) =>
                          setEditStatus(e.target.value as CanonicalOrderStatus)
                        }
                        className="w-full h-10 px-2.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[13px]"
                      >
                        {CANONICAL_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {getCanonicalStatusLabel(s, isEn)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5B6561] mb-1">
                        {isEn ? "Payment Status" : "পেমেন্ট স্ট্যাটাস"}
                      </label>
                      <select
                        value={editPaymentStatus}
                        onChange={(e) =>
                          setEditPaymentStatus(
                            e.target.value as AdminPaymentStatus
                          )
                        }
                        className="w-full h-10 px-2.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[13px]"
                      >
                        {PAYMENT_STATUSES.map((p) => (
                          <option key={p} value={p}>
                            {p.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5B6561] mb-1">
                        {isEn ? "Payment Method" : "পেমেন্ট মাধ্যম"}
                      </label>
                      <select
                        value={editPaymentMethod}
                        onChange={(e) =>
                          setEditPaymentMethod(
                            e.target.value as AdminPaymentMethod
                          )
                        }
                        className="w-full h-10 px-2.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[13px]"
                      >
                        {PAYMENT_METHODS.map((m) => (
                          <option key={m} value={m}>
                            {m.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {detail.order.has_inbox_priced_items && (
                    <div className="p-3 bg-[#FFFBF4] border border-[#D8CEBD] rounded grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5B6561] mb-1">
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
                          className="w-full h-9 px-2.5 bg-[#FFFFFF] border border-[#D8CEBD] rounded text-[13px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5B6561] mb-1">
                          {isEn ? "Quote Note" : "কোট নোট"}
                        </label>
                        <input
                          type="text"
                          value={editQuoteNote}
                          onChange={(e) => setEditQuoteNote(e.target.value)}
                          className="w-full h-9 px-2.5 bg-[#FFFFFF] border border-[#D8CEBD] rounded text-[13px]"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5B6561] mb-1">
                      {isEn ? "Internal Staff Note" : "অভ্যন্তরীণ নোট"}
                    </label>
                    <textarea
                      rows={2}
                      value={editInternalNote}
                      onChange={(e) => setEditInternalNote(e.target.value)}
                      className="w-full p-2.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded text-[13px]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingOrder}
                    className="h-9 px-4 bg-[#16221F] hover:bg-[#243631] disabled:opacity-60 text-[#FFFFFF] text-[12.5px] font-semibold rounded"
                  >
                    {savingOrder
                      ? isEn
                        ? "Saving..."
                        : "সংরক্ষণ হচ্ছে..."
                      : isEn
                        ? "Save Order Changes"
                        : "পরিবর্তন সংরক্ষণ করুন"}
                  </button>
                </form>

                {/* Audit Timeline */}
                {detail.audit_timeline.length > 0 && (
                  <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-5 space-y-2.5 print:hidden">
                    <h4 className="text-[13.5px] font-semibold text-[#16221F]">
                      {isEn ? "Order History" : "অর্ডার ইতিহাস"}
                    </h4>
                    <div className="space-y-2">
                      {detail.audit_timeline.slice(0, 8).map((entry) => (
                        <div
                          key={entry.id}
                          className="border-l-2 border-[#0F4C4B] pl-3 py-0.5 text-[12px]"
                        >
                          <p className="font-medium text-[#16221F]">
                            {entry.summary}
                          </p>
                          <p className="text-[11px] text-[#5B6561] tabular-nums">
                            {entry.admin_username} ·{" "}
                            {new Date(entry.created_at).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
