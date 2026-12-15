"use client";

import React, { useState, useEffect } from "react";
import { Eye, Search } from "lucide-react";
import type { Order, OrderStatus } from "@/types";
import { api } from "@/lib/api";
import { OrderDetailModal } from "./OrderDetailModal";

interface AdminOrdersTabProps {
  adminKey?: string;
  onRefreshStats?: () => void;
}

const STATUS_OPTIONS: Array<{ label: string; value: OrderStatus | "all" }> = [
  { label: "সব অর্ডার", value: "all" },
  { label: "নতুন (New)", value: "new" },
  { label: "নিশ্চিত (Confirmed)", value: "confirmed" },
  { label: "প্রেরিত (Shipped)", value: "shipped" },
  { label: "ডেলিভারড (Delivered)", value: "delivered" },
  { label: "বাতিল (Cancelled)", value: "cancelled" },
];

export function AdminOrdersTab({ adminKey, onRefreshStats }: AdminOrdersTabProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [search, setSearch] = useState("");

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const list = await api.getAdminOrders(
        statusFilter === "all" ? undefined : statusFilter,
        adminKey
      );
      setOrders(list);
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const handleStatusChange = async (id: string, status: OrderStatus) => {
    try {
      await api.updateOrderStatus(id, status, adminKey);
      await fetchOrders();
      if (selectedOrder && selectedOrder.id === id) {
        setSelectedOrder({ ...selectedOrder, status });
      }
      onRefreshStats?.();
    } catch (err: any) {
      alert(err?.message || "স্ট্যাটাস আপডেট করতে সমস্যা হয়েছে");
    }
  };

  const filtered = orders.filter((o) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      o.order_code.toLowerCase().includes(q) ||
      o.customer_name.toLowerCase().includes(q) ||
      o.mobile.includes(q) ||
      o.district.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-bold text-[var(--color-text)]">
            অর্ডার ব্যবস্থাপনা (Orders Management)
          </h2>
          <p className="text-[13px] text-[var(--color-text-muted)]">
            মোট {orders.length}টি অর্ডার পাওয়া গেছে
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-4 flex flex-col sm:flex-row gap-3 items-center justify-between rounded-[var(--radius-sm)]">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-3 h-4 w-4 text-[var(--color-text-muted)]" />
          <input aria-label="অর্ডার কোড, নাম বা মোবাইল..."
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="অর্ডার কোড, নাম বা মোবাইল..."
            className="w-full h-10 pl-9 pr-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[13px]" />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {STATUS_OPTIONS.map((st) => (
            <button
              key={st.value}
              type="button"
              onClick={() => setStatusFilter(st.value)}
              className={`h-9 px-3 rounded-[var(--radius-sm)] text-[12px] font-semibold whitespace-nowrap transition-[background-color,border-color,color] ${
                statusFilter === st.value
                  ? "bg-[var(--color-pine)] text-[var(--color-primary-contrast)]"
                  : "bg-[var(--color-bg)] text-[var(--color-text)] border border-[var(--color-border)] hover:bg-[var(--color-surface)]"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="border border-[var(--color-border)] rounded-[var(--radius-sm)] overflow-x-auto bg-[var(--color-bg)]">
        <table className="w-full text-left border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-ivory)] text-[var(--color-text)]">
              <th className="p-3 font-semibold">অর্ডার কোড</th>
              <th className="p-3 font-semibold">গ্রাহক ও মোবাইল</th>
              <th className="p-3 font-semibold">জোন ও ঠিকানা</th>
              <th className="p-3 font-semibold">পেমেন্ট</th>
              <th className="p-3 font-semibold">মোট (Tk)</th>
              <th className="p-3 font-semibold">স্ট্যাটাস</th>
              <th className="p-3 font-semibold text-right">অ্যাকশন</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-[var(--color-text-muted)]">
                  লোড হচ্ছে...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-[var(--color-text-muted)]">
                  কোনো অর্ডার পাওয়া যায়নি।
                </td>
              </tr>
            ) : (
              filtered.map((o) => (
                <tr key={o.id} className="hover:bg-[var(--color-surface)]/50">
                  <td className="p-3 font-bold font-brand">{o.order_code}</td>
                  <td className="p-3">
                    <p className="font-medium text-[var(--color-text)]">{o.customer_name}</p>
                    <p className="text-[12px] text-[var(--color-text-muted)] font-brand">{o.mobile}</p>
                  </td>
                  <td className="p-3 text-[12px]">
                    <p className="font-semibold">{o.delivery_zone === "inside_dhaka" ? "ঢাকার ভিতরে (৮০ ৳)" : "ঢাকার বাইরে (১২০ ৳)"}</p>
                    <p className="text-[var(--color-text-muted)] truncate max-w-[200px]">{o.address}, {o.district}</p>
                  </td>
                  <td className="p-3 text-[12px]">
                    <p className="font-semibold uppercase">{o.payment_method}</p>
                    {o.tran_id && <p className="text-[11px] text-[var(--color-text-muted)] font-brand">Trx: {o.tran_id}</p>}
                  </td>
                  <td className="p-3 font-bold tabular-nums">{o.total_tk} ৳</td>
                  <td className="p-3">
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o.id, e.target.value as OrderStatus)}
                      className="h-8 px-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded text-[12px] font-semibold"
                    >
                      <option value="new">New</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(o)}
                      className="inline-flex items-center gap-1.5 h-8 px-3 border border-[var(--color-border)] rounded bg-[var(--color-bg)] text-[12px] font-semibold hover:border-[var(--color-border-strong)]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>বিস্তারিত</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <OrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}
