"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Banknote,
  MessageSquare,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import { adminApi } from "@/lib/adminApi";
import type { AdminOrder, AdminOverviewResponse } from "@/types/admin";
import { useStore } from "@/context/StoreProvider";
import type { AdminSection } from "./AdminShell";

interface AdminOverviewTabProps {
  onNavigate: (tab: AdminSection) => void;
  onBadgesRefresh?: () => void;
}

export function AdminOverviewTab({
  onNavigate,
  onBadgesRefresh,
}: AdminOverviewTabProps) {
  const { locale } = useStore();
  const isEn = locale === "en";

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [recentOrders, setRecentOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, ordRes] = await Promise.all([
        adminApi.getOverview(),
        adminApi.getOrders({ limit: 6, page: 1 }),
      ]);
      setOverview(ov);
      setRecentOrders(ordRes.items);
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
      <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-10 text-center text-[13px] text-[#555C56]">
        {isEn ? "Loading business metrics..." : "ব্যবসায়িক তথ্য লোড হচ্ছে..."}
      </div>
    );
  }

  if (error && !overview) {
    return (
      <div className="bg-[#FFFDF9] border border-[#8B3A2B]/40 rounded-[2px] p-6 space-y-3">
        <p className="text-[13px] font-semibold text-[#8B3A2B]">{error}</p>
        <button
          type="button"
          onClick={loadData}
          className="h-9 px-4 bg-[#16221F] text-[#FAF7F2] text-[12px] font-semibold rounded-[2px]"
        >
          {isEn ? "Retry" : "আবার চেষ্টা করুন"}
        </button>
      </div>
    );
  }

  if (!overview) return null;

  const series = overview.daily_revenue_14d || [];
  const maxRevenue = Math.max(1, ...series.map((d) => d.revenue));
  const chartWidth = 680;
  const chartHeight = 180;
  const barGap = 6;
  const barWidth = series.length > 0 ? (chartWidth - barGap * (series.length - 1)) / series.length : 30;

  const statusEntries = Object.entries(overview.order_counts_by_status || {});

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-bold text-[#1E2421]">
            {isEn ? "Executive Snapshot" : "ব্যবসায়িক সারসংক্ষেপ"}
          </h2>
          <p className="text-[12px] text-[#555C56]">
            {isEn
              ? "Live revenue, fulfillment, cart recovery, and inventory health"
              : "লাইভ বিক্রি, অর্ডার, কার্ট ও স্টকের অবস্থা"}
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#FFFDF9] border border-[#DFD8CA] hover:border-[#16221F] rounded-[2px] text-[12px] font-semibold text-[#1E2421]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>{isEn ? "Refresh" : "রিফ্রেশ"}</span>
        </button>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-4 space-y-2">
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#555C56]">
            <span>{isEn ? "Revenue (Today / 7d / 30d)" : "বিক্রি (আজ / ৭ দিন / ৩০ দিন)"}</span>
            <TrendingUp className="h-4 w-4 text-[#16221F]" />
          </div>
          <p className="text-[22px] font-bold text-[#1E2421] tabular-nums">
            ৳{overview.revenue.today_tk.toLocaleString()}
          </p>
          <p className="text-[11px] text-[#555C56] tabular-nums">
            7d: ৳{overview.revenue.last_7d_tk.toLocaleString()} · 30d: ৳
            {overview.revenue.last_30d_tk.toLocaleString()}
          </p>
        </div>

        <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-4 space-y-2">
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#555C56]">
            <span>{isEn ? "Pending COD Collectible" : "বকেয়া COD কালেকশন"}</span>
            <Banknote className="h-4 w-4 text-[#D9B44A]" />
          </div>
          <p className="text-[22px] font-bold text-[#1E2421] tabular-nums">
            ৳{overview.revenue.pending_cod_collectible_tk.toLocaleString()}
          </p>
          <p className="text-[11px] text-[#555C56] tabular-nums">
            {isEn ? "Delivered Total:" : "ডেলিভারড মোট:"} ৳
            {overview.revenue.delivered_tk.toLocaleString()}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("carts")}
          className="text-left bg-[#FFFDF9] border border-[#DFD8CA] hover:border-[#16221F] rounded-[2px] p-4 space-y-2 transition-colors"
        >
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#555C56]">
            <span>{isEn ? "Active & Abandoned Carts" : "সক্রিয় ও পরিত্যক্ত কার্ট"}</span>
            <ShoppingCart className="h-4 w-4 text-[#16221F]" />
          </div>
          <p className="text-[22px] font-bold text-[#1E2421] tabular-nums">
            {overview.carts.active_count} / {overview.carts.abandoned_count}
          </p>
          <p className="text-[11px] text-[#8B3A2B] font-medium tabular-nums">
            {isEn ? "Abandoned value:" : "পরিত্যক্ত মূল্য:"} ৳
            {overview.carts.abandoned_value_tk.toLocaleString()}
          </p>
        </button>

        <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-4 space-y-2">
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#555C56]">
            <span>{isEn ? "Customers & Operations" : "গ্রাহক ও অপারেশনস"}</span>
            <Users className="h-4 w-4 text-[#16221F]" />
          </div>
          <p className="text-[22px] font-bold text-[#1E2421] tabular-nums">
            {overview.total_customers.toLocaleString()}
          </p>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => onNavigate("messages")}
              className="inline-flex items-center gap-1 text-[#16221F] hover:underline font-medium"
            >
              <MessageSquare className="h-3 w-3" />
              <span>
                {overview.unread_open_messages} {isEn ? "open" : "খোলা বার্তা"}
              </span>
            </button>
            <span className="text-[#DFD8CA]">|</span>
            <button
              type="button"
              onClick={() => onNavigate("products")}
              className="inline-flex items-center gap-1 text-[#8B3A2B] hover:underline font-medium"
            >
              <AlertTriangle className="h-3 w-3" />
              <span>
                {overview.low_stock_count} {isEn ? "low stock" : "কম স্টক"}
              </span>
            </button>
            <span className="text-[#DFD8CA]">|</span>
            <button
              type="button"
              onClick={() => onNavigate("logs")}
              className="inline-flex items-center gap-1 text-[#555C56] hover:underline font-medium"
            >
              <ShieldAlert className="h-3 w-3" />
              <span>
                {overview.guardrail_blocked_chat_count} {isEn ? "blocked" : "ব্লকড"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Orders by Status Strip */}
      <div className="bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px] p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#1E2421]">
            {isEn ? "Orders by Status" : "স্ট্যাটাস অনুযায়ী অর্ডার"}
          </h3>
          <button
            type="button"
            onClick={() => onNavigate("orders")}
            className="text-[12px] font-semibold text-[#16221F] hover:underline"
          >
            {isEn ? "Manage Orders →" : "অর্ডার দেখুন →"}
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {statusEntries.map(([status, count]) => (
            <div
              key={status}
              className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] px-3 py-2"
            >
              <p className="text-[11px] uppercase tracking-wider text-[#555C56] font-semibold">
                {status}
              </p>
              <p className="text-[18px] font-bold text-[#1E2421] tabular-nums mt-0.5">
                {count}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 14-Day Revenue Chart + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[15px] font-bold text-[#1E2421]">
                {isEn ? "14-Day Daily Revenue" : "গত ১৪ দিনের দৈনিক বিক্রি"}
              </h3>
              <p className="text-[12px] text-[#555C56]">
                {hoveredDay !== null && series[hoveredDay]
                  ? `${series[hoveredDay].date}: ৳${series[hoveredDay].revenue.toLocaleString()} (${series[hoveredDay].orders} ${isEn ? "orders" : "টি অর্ডার"})`
                  : isEn
                    ? "Hover any bar for daily breakdown"
                    : "বিস্তারিত দেখতে বারে মাউস রাখুন"}
              </p>
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-1 bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px] text-[#555C56]">
              BDT (৳)
            </span>
          </div>

          <div className="w-full overflow-x-auto" data-lenis-prevent>
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight + 28}`}
              className="w-full min-w-[460px] h-auto"
              role="img"
              aria-label={isEn ? "14-day revenue chart" : "১৪ দিনের বিক্রির চার্ট"}
            >
              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = chartHeight - ratio * (chartHeight - 16);
                return (
                  <line
                    key={ratio}
                    x1={0}
                    y1={y}
                    x2={chartWidth}
                    y2={y}
                    stroke="#DFD8CA"
                    strokeDasharray="3 3"
                    strokeWidth={1}
                  />
                );
              })}

              {series.map((d, idx) => {
                const h = Math.max(4, (d.revenue / maxRevenue) * (chartHeight - 20));
                const x = idx * (barWidth + barGap);
                const y = chartHeight - h;
                const isHovered = hoveredDay === idx;
                return (
                  <g
                    key={d.date}
                    onMouseEnter={() => setHoveredDay(idx)}
                    onMouseLeave={() => setHoveredDay(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={h}
                      rx={2}
                      fill={isHovered ? "#D9B44A" : d.revenue > 0 ? "#16221F" : "#DFD8CA"}
                    />
                    <text
                      x={x + barWidth / 2}
                      y={chartHeight + 18}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#555C56"
                    >
                      {d.date.slice(5)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-5 space-y-3">
          <h3 className="text-[15px] font-bold text-[#1E2421]">
            {isEn ? "Top Selling Products" : "সর্বাধিক বিক্রিত পণ্য"}
          </h3>
          {overview.top_products.length === 0 ? (
            <p className="text-[12px] text-[#555C56] py-6 text-center">
              {isEn ? "No sales recorded yet." : "এখনো কোনো বিক্রির তথ্য নেই।"}
            </p>
          ) : (
            <div className="divide-y divide-[#DFD8CA]">
              {overview.top_products.map((tp, idx) => (
                <div
                  key={tp.product_id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#1E2421] truncate">
                      {idx + 1}. {isEn ? tp.name_en : tp.name_bn || tp.name_en}
                    </p>
                    <p className="text-[11px] text-[#555C56] tabular-nums">
                      {tp.qty_sold} {isEn ? "units sold" : "টি বিক্রি"}
                    </p>
                  </div>
                  <span className="text-[13px] font-bold text-[#16221F] tabular-nums shrink-0">
                    ৳{tp.revenue_tk.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Low Stock Quick List & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-bold text-[#1E2421] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#8B3A2B]" />
              <span>{isEn ? "Low-Stock SKUs" : "কম স্টক ভ্যারিয়েন্ট"}</span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigate("products")}
              className="text-[12px] font-semibold text-[#16221F] hover:underline"
            >
              {isEn ? "Open Inventory →" : "ইনভেন্টরি দেখুন →"}
            </button>
          </div>
          {overview.low_stock_variants.length === 0 ? (
            <p className="text-[12px] text-[#555C56] py-6 text-center">
              {isEn ? "All active SKUs are well-stocked." : "সকল সক্রিয় পণ্যের স্টক পর্যাপ্ত আছে।"}
            </p>
          ) : (
            <div className="overflow-x-auto" data-lenis-prevent>
              <table className="w-full text-left text-[12px]">
                <thead className="border-b border-[#DFD8CA] text-[#555C56]">
                  <tr>
                    <th className="py-2 pr-2 font-semibold">{isEn ? "Product" : "পণ্য"}</th>
                    <th className="py-2 px-2 font-semibold">{isEn ? "Size" : "সাইজ"}</th>
                    <th className="py-2 pl-2 font-semibold text-right">{isEn ? "Stock" : "স্টক"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFD8CA]">
                  {overview.low_stock_variants.slice(0, 6).map((v) => (
                    <tr key={v.id}>
                      <td className="py-2 pr-2 font-medium text-[#1E2421]">
                        {isEn ? v.product_name_en : v.product_name_bn || v.product_name_en}
                      </td>
                      <td className="py-2 px-2 text-[#555C56]">{v.size}</td>
                      <td className="py-2 pl-2 text-right font-bold text-[#8B3A2B] tabular-nums">
                        {v.stock_qty} / {v.low_stock_threshold}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-bold text-[#1E2421] flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-[#16221F]" />
              <span>{isEn ? "Recent Orders" : "সাম্প্রতিক অর্ডার"}</span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigate("orders")}
              className="text-[12px] font-semibold text-[#16221F] hover:underline"
            >
              {isEn ? "All Orders →" : "সব অর্ডার →"}
            </button>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-[12px] text-[#555C56] py-6 text-center">
              {isEn ? "No orders yet." : "এখনো কোনো অর্ডার আসেনি।"}
            </p>
          ) : (
            <div className="overflow-x-auto" data-lenis-prevent>
              <table className="w-full text-left text-[12px]">
                <thead className="border-b border-[#DFD8CA] text-[#555C56]">
                  <tr>
                    <th className="py-2 pr-2 font-semibold">{isEn ? "Order" : "অর্ডার"}</th>
                    <th className="py-2 px-2 font-semibold">{isEn ? "Customer" : "গ্রাহক"}</th>
                    <th className="py-2 px-2 font-semibold">{isEn ? "Status" : "স্ট্যাটাস"}</th>
                    <th className="py-2 pl-2 font-semibold text-right">{isEn ? "Total" : "মোট"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFD8CA]">
                  {recentOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-2 pr-2 font-semibold text-[#16221F] tabular-nums">
                        {o.order_code}
                      </td>
                      <td className="py-2 px-2 text-[#1E2421] truncate max-w-[140px]">
                        {o.customer_name}
                      </td>
                      <td className="py-2 px-2">
                        <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px]">
                          {o.status}
                        </span>
                      </td>
                      <td className="py-2 pl-2 text-right font-semibold tabular-nums">
                        ৳{o.total_tk.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
