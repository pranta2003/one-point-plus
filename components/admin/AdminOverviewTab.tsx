"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Clock,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { adminApi } from "@/lib/adminApi";
import type { AdminOrder, AdminOverviewResponse } from "@/types/admin";
import { useStore } from "@/context/StoreProvider";
import type { AdminSection } from "./AdminShell";

interface AdminOverviewTabProps {
  onNavigate: (tab: AdminSection) => void;
  onInspectOrder?: (orderId: string) => void;
  onBadgesRefresh?: () => void;
}

function getCanonicalStatusMeta(status: string, isEn: boolean) {
  const s = status.toLowerCase();
  if (s === "new" || s === "pending") {
    return {
      label: isEn ? "PENDING" : "পেন্ডিং",
      cls: "bg-[#FEF0C7] text-[#B54708] border-[#F7D68E]",
    };
  }
  if (s === "confirmed" || s === "packed") {
    return {
      label: isEn ? "CONFIRMED" : "কনফার্মড",
      cls: "bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]",
    };
  }
  if (s === "shipped") {
    return {
      label: isEn ? "SHIPPED" : "শিপড",
      cls: "bg-[#E6F4F1] text-[#0F4C4B] border-[#A7D7D2]",
    };
  }
  if (s === "delivered") {
    return {
      label: isEn ? "DELIVERED" : "ডেলিভার্ড",
      cls: "bg-[#DCFCE7] text-[#067647] border-[#86EFAC]",
    };
  }
  return {
    label: isEn ? "CANCELLED" : "বাতিল",
    cls: "bg-[#FEE2E2] text-[#B42318] border-[#FCA5A5]",
  };
}

export function AdminOverviewTab({
  onNavigate,
  onInspectOrder,
  onBadgesRefresh,
}: AdminOverviewTabProps) {
  const { locale } = useStore();
  const isEn = locale === "en";

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [recentOrders, setRecentOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const ov = await adminApi.getOverview();
      setOverview(ov);
      if (Array.isArray(ov.recent_orders) && ov.recent_orders.length > 0) {
        setRecentOrders(ov.recent_orders);
      } else {
        const ordRes = await adminApi.getOrders({ limit: 8, page: 1 });
        setRecentOrders(ordRes.items);
      }
      onBadgesRefresh?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to load overview metrics."
            : "ওভারভিউ তথ্য লোড করতে সমস্যা হয়েছে।"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading && !overview) {
    return (
      <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-10 text-center text-[14.5px] text-[#525E5A]">
        {isEn ? "Loading business metrics..." : "ব্যবসায়িক তথ্য লোড হচ্ছে..."}
      </div>
    );
  }

  if (error && !overview) {
    return (
      <div className="bg-[#FFFFFF] border border-[#FCA5A5] rounded-md p-6 space-y-3">
        <p className="text-[14.5px] font-semibold text-[#B42318]">{error}</p>
        <button
          type="button"
          onClick={loadData}
          className="min-h-[40px] px-4 py-2 bg-[#0F4C4B] text-[#FFFFFF] text-[14px] font-semibold rounded"
        >
          {isEn ? "Retry" : "আবার চেষ্টা করুন"}
        </button>
      </div>
    );
  }

  if (!overview) return null;

  const totalRevenue =
    overview.total_revenue_tk ??
    overview.revenue.total_tk ??
    overview.revenue.last_30d_tk;
  const pendingOrders =
    overview.pending_orders ??
    (overview.order_counts_by_status?.new || 0) +
      (overview.order_counts_by_status?.pending || 0);
  const codDue =
    overview.cod_due_tk ?? overview.revenue.pending_cod_collectible_tk;

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            className={`text-2xl sm:text-[26px] font-semibold tracking-[-0.015em] text-[#16221F] ${
              isEn ? "font-editorial-promo" : "leading-relaxed"
            }`}
          >
            {isEn ? "Daily Operations Snapshot" : "দৈনিক অপারেশনস সারসংক্ষেপ"}
          </h2>
          <p className="text-[13.5px] text-[#525E5A] leading-relaxed mt-0.5">
            {isEn
              ? "Live revenue, pending dispatch actions, COD due, and customer ledger"
              : "লাইভ বিক্রি, পেন্ডিং অর্ডার, বকেয়া COD এবং গ্রাহক তথ্য"}
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 bg-[#FFFFFF] border border-[#D8CEBD] hover:border-[#16221F] rounded text-[14px] font-semibold text-[#16221F] transition-colors active:scale-[0.98]"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            strokeWidth={1.75}
          />
          <span>{isEn ? "Refresh" : "রিফ্রেশ"}</span>
        </button>
      </div>

      {/* Strictly 4 Clean KPI Cards */}
      <div
        data-admin-kpi-grid="true"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div
          data-admin-kpi-card="revenue"
          className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-5 space-y-2.5"
        >
          <div className="flex items-center justify-between text-[13.5px] font-semibold text-[#525E5A]">
            <span>{isEn ? "Total Revenue" : "মোট বিক্রি"}</span>
            <TrendingUp className="h-4 w-4 text-[#0F4C4B]" strokeWidth={1.75} />
          </div>
          <p
            data-admin-kpi-value="revenue"
            className="text-[30px] sm:text-[34px] leading-tight font-semibold text-[#16221F] tabular-nums"
          >
            ৳{totalRevenue.toLocaleString()}
          </p>
          <p className="text-[13px] sm:text-[13.5px] text-[#525E5A] leading-relaxed tabular-nums">
            {isEn ? "Today:" : "আজ:"} ৳
            {overview.revenue.today_tk.toLocaleString()} · 30d: ৳
            {overview.revenue.last_30d_tk.toLocaleString()}
          </p>
        </div>

        <button
          type="button"
          data-admin-kpi-card="pending"
          onClick={() => onNavigate("orders")}
          className="text-left bg-[#FFFFFF] border border-[#D8CEBD] hover:border-[#0F4C4B] rounded-md p-5 space-y-2.5 transition-colors"
        >
          <div className="flex items-center justify-between text-[13.5px] font-semibold text-[#525E5A]">
            <span>{isEn ? "Pending Orders" : "পেন্ডিং অর্ডার"}</span>
            <Clock className="h-4 w-4 text-[#B54708]" strokeWidth={1.75} />
          </div>
          <p
            data-admin-kpi-value="pending"
            className="text-[30px] sm:text-[34px] leading-tight font-semibold text-[#16221F] tabular-nums"
          >
            {pendingOrders}
          </p>
          <p className="text-[13px] sm:text-[13.5px] text-[#B54708] font-medium leading-relaxed">
            {isEn ? "Awaiting confirmation →" : "কনফার্মেশনের অপেক্ষায় →"}
          </p>
        </button>

        <div
          data-admin-kpi-card="cod"
          className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-5 space-y-2.5"
        >
          <div className="flex items-center justify-between text-[13.5px] font-semibold text-[#525E5A]">
            <span>{isEn ? "COD Due" : "বকেয়া COD"}</span>
            <Banknote className="h-4 w-4 text-[#0F4C4B]" strokeWidth={1.75} />
          </div>
          <p
            data-admin-kpi-value="cod"
            className="text-[30px] sm:text-[34px] leading-tight font-semibold text-[#16221F] tabular-nums"
          >
            ৳{codDue.toLocaleString()}
          </p>
          <p className="text-[13px] sm:text-[13.5px] text-[#525E5A] leading-relaxed tabular-nums">
            {isEn ? "Delivered:" : "ডেলিভার্ড:"} ৳
            {overview.revenue.delivered_tk.toLocaleString()}
          </p>
        </div>

        <button
          type="button"
          data-admin-kpi-card="customers"
          onClick={() => onNavigate("customers")}
          className="text-left bg-[#FFFFFF] border border-[#D8CEBD] hover:border-[#0F4C4B] rounded-md p-5 space-y-2.5 transition-colors"
        >
          <div className="flex items-center justify-between text-[13.5px] font-semibold text-[#525E5A]">
            <span>{isEn ? "Total Customers" : "মোট গ্রাহক"}</span>
            <Users className="h-4 w-4 text-[#0F4C4B]" strokeWidth={1.75} />
          </div>
          <p
            data-admin-kpi-value="customers"
            className="text-[30px] sm:text-[34px] leading-tight font-semibold text-[#16221F] tabular-nums"
          >
            {overview.total_customers.toLocaleString()}
          </p>
          <p className="text-[13px] sm:text-[13.5px] text-[#525E5A] leading-relaxed tabular-nums">
            {overview.low_stock_count > 0 ? (
              <span className="text-[#B54708] font-medium">
                {overview.low_stock_count}{" "}
                {isEn ? "low-stock SKUs" : "টি কম স্টক"}
              </span>
            ) : isEn ? (
              "All SKUs healthy"
            ) : (
              "সব পণ্যের স্টক ঠিক আছে"
            )}
          </p>
        </button>
      </div>

      {/* Pending & Recent Orders Action Table + Compact Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-[#FFFFFF] border border-[#D8CEBD] rounded-md overflow-hidden">
          <div className="px-5 py-4 border-b border-[#D8CEBD] flex items-center justify-between gap-2">
            <h3
              className={`text-[18px] font-semibold tracking-[-0.01em] text-[#16221F] flex items-center gap-2 ${
                isEn ? "font-editorial-promo" : "leading-relaxed"
              }`}
            >
              <ShoppingBag
                className="h-4 w-4 text-[#0F4C4B]"
                strokeWidth={1.75}
              />
              <span>
                {isEn
                  ? "Pending & Recent Orders"
                  : "পেন্ডিং ও সাম্প্রতিক অর্ডার"}
              </span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigate("orders")}
              className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#0F4C4B] hover:underline"
            >
              <span>{isEn ? "All Orders" : "সব অর্ডার"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <p className="p-8 text-center text-[14.5px] text-[#525E5A]">
              {isEn ? "No orders placed yet." : "এখনো কোনো অর্ডার আসেনি।"}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[14.5px] sm:text-[15px] min-w-[580px]">
                <thead className="bg-[#FFFBF4] border-b border-[#D8CEBD] text-[#5C6662] text-xs uppercase tracking-[0.08em]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">
                      {isEn ? "Order" : "অর্ডার"}
                    </th>
                    <th className="py-3 px-4 font-semibold">
                      {isEn ? "Customer" : "গ্রাহক"}
                    </th>
                    <th className="py-3 px-4 font-semibold">
                      {isEn ? "Status" : "স্ট্যাটাস"}
                    </th>
                    <th className="py-3 px-4 font-semibold text-right">
                      {isEn ? "Total" : "মোট"}
                    </th>
                    <th className="py-3 px-4 font-semibold text-right">
                      {isEn ? "Action" : "অ্যাকশন"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8CEBD]">
                  {recentOrders.map((o) => {
                    const meta = getCanonicalStatusMeta(o.status, isEn);
                    return (
                      <tr key={o.id} className="hover:bg-[#FFFBF4]">
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <p
                            data-admin-primary-cell="true"
                            className="text-[14.5px] sm:text-[15px] font-semibold text-[#16221F] tabular-nums"
                          >
                            {o.order_code}
                          </p>
                          <p
                            data-admin-secondary-meta="true"
                            className="text-[13px] sm:text-[13.5px] text-[#525E5A] leading-relaxed tabular-nums"
                          >
                            {new Date(o.created_at).toLocaleDateString(
                              isEn ? "en-GB" : "bn-BD",
                              { day: "2-digit", month: "short" }
                            )}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="text-[14.5px] sm:text-[15px] font-medium text-[#16221F] truncate max-w-[200px]">
                            {o.customer_name}
                          </p>
                          <p className="text-[13px] sm:text-[13.5px] text-[#525E5A] leading-relaxed tabular-nums">
                            {o.mobile} · {o.district}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2.5 py-0.5 text-[12.5px] font-semibold rounded border ${meta.cls}`}
                          >
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <p className="text-[14.5px] sm:text-[15px] font-semibold text-[#16221F] tabular-nums">
                            ৳{o.total_tk.toLocaleString()}
                          </p>
                          {o.delivery_charge_tk === 0 && (
                            <span className="text-[13px] font-medium text-[#0F4C4B]">
                              {isEn ? "Free Delivery" : "ফ্রি ডেলিভারি"}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              onInspectOrder
                                ? onInspectOrder(o.id)
                                : onNavigate("orders")
                            }
                            className="min-h-[36px] px-3.5 py-1.5 bg-[#FFFBF4] border border-[#D8CEBD] hover:border-[#0F4C4B] hover:text-[#0F4C4B] rounded text-[13.5px] font-semibold text-[#16221F] transition-colors"
                          >
                            {isEn ? "Inspect" : "দেখুন"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Compact Top Products + Low Stock Callout */}
        <div className="space-y-5">
          <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-5 space-y-3">
            <h3
              className={`text-[18px] font-semibold tracking-[-0.01em] text-[#16221F] ${
                isEn ? "font-editorial-promo" : "leading-relaxed"
              }`}
            >
              {isEn ? "Top Selling Products" : "সর্বাধিক বিক্রিত পণ্য"}
            </h3>
            {overview.top_products.length === 0 ? (
              <p className="text-[13.5px] text-[#525E5A] py-4 text-center leading-relaxed">
                {isEn ? "No sales recorded yet." : "এখনো বিক্রির তথ্য নেই।"}
              </p>
            ) : (
              <div className="divide-y divide-[#D8CEBD]">
                {overview.top_products.map((tp, idx) => (
                  <div
                    key={tp.product_id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[14.5px] font-medium text-[#16221F] truncate">
                        {idx + 1}.{" "}
                        {isEn ? tp.name_en : tp.name_bn || tp.name_en}
                      </p>
                      <p className="text-[13px] text-[#525E5A] leading-relaxed tabular-nums">
                        {tp.qty_sold} {isEn ? "sold" : "টি বিক্রি"}
                      </p>
                    </div>
                    <span className="text-[14.5px] font-semibold text-[#0F4C4B] tabular-nums shrink-0">
                      ৳{tp.revenue_tk.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {overview.low_stock_variants.length > 0 && (
            <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-md p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3
                  className={`text-[17px] font-semibold text-[#16221F] flex items-center gap-1.5 ${
                    isEn ? "font-editorial-promo" : "leading-relaxed"
                  }`}
                >
                  <AlertTriangle className="h-4 w-4 text-[#B54708]" />
                  <span>{isEn ? "Low Stock Alert" : "কম স্টক সতর্কতা"}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate("products")}
                  className="text-[13.5px] font-semibold text-[#0F4C4B] hover:underline"
                >
                  {isEn ? "Restock →" : "স্টক দেখুন →"}
                </button>
              </div>
              <div className="divide-y divide-[#D8CEBD] text-[14px]">
                {overview.low_stock_variants.slice(0, 4).map((v) => (
                  <div
                    key={v.id}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <span className="truncate text-[#16221F]">
                      {isEn ? v.product_name_en : v.product_name_bn} ({v.size})
                    </span>
                    <span className="font-semibold text-[#B42318] tabular-nums shrink-0">
                      {v.stock_qty}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
