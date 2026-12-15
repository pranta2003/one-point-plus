"use client";

import React from "react";
import { X } from "lucide-react";
import type { Order } from "@/types";

interface OrderDetailModalProps {
  order: Order | null;
  onClose: () => void;
  onStatusChange: (id: string, status: Order["status"]) => Promise<void>;
}

export function OrderDetailModal({
  order,
  onClose,
  onStatusChange,
}: OrderDetailModalProps) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
          <div>
            <h2 className="text-[18px] font-bold text-[var(--color-text)]">
              অর্ডার বিবরণ: {order.order_code}
            </h2>
            <p className="text-[12px] text-[var(--color-text-muted)]">
              তৈরি হয়েছে: {new Date(order.created_at).toLocaleString("bn-BD")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose} aria-label="Close dialog"
            className="p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px] bg-[var(--color-ivory)] p-4 rounded-[var(--radius-sm)] border border-[var(--color-border)]">
          <div>
            <p className="font-semibold text-[var(--color-text)] mb-1">গ্রাহকের তথ্য:</p>
            <p><span className="text-[var(--color-text-muted)]">নাম:</span> {order.customer_name}</p>
            <p><span className="text-[var(--color-text-muted)]">মোবাইল:</span> {order.mobile}</p>
            <p><span className="text-[var(--color-text-muted)]">ঠিকানা:</span> {order.address}, {order.district}</p>
          </div>
          <div>
            <p className="font-semibold text-[var(--color-text)] mb-1">ডেলিভারি ও পেমেন্ট:</p>
            <p><span className="text-[var(--color-text-muted)]">জোন:</span> {order.delivery_zone === "inside_dhaka" ? "ঢাকার ভিতরে" : "ঢাকার বাইরে"}</p>
            <p><span className="text-[var(--color-text-muted)]">পেমেন্ট মেথড:</span> {order.payment_method.toUpperCase()}</p>
            <p><span className="text-[var(--color-text-muted)]">স্ট্যাটাস:</span> <span className="font-bold">{order.status.toUpperCase()}</span></p>
            {order.tran_id && <p><span className="text-[var(--color-text-muted)]">TrxID:</span> {order.tran_id}</p>}
          </div>
        </div>

        <div>
          <h3 className="text-[14px] font-bold text-[var(--color-text)] mb-3">অর্ডারকৃত পণ্যসমূহ:</h3>
          <div className="border border-[var(--color-border)] rounded-[var(--radius-sm)] divide-y divide-[var(--color-border)]">
            {order.items.map((item) => (
              <div key={item.id} className="p-3 flex items-center justify-between text-[13px]">
                <div>
                  <p className="font-semibold text-[var(--color-text)]">{item.product_name_bn || item.product_name_en}</p>
                  <p className="text-[12px] text-[var(--color-text-muted)]">রঙ: {item.colour} · সাইজ: {item.size} · পরিমাণ: {item.qty}</p>
                </div>
                <div className="text-right font-medium tabular-nums">
                  {item.unit_price_tk !== null ? `${item.unit_price_tk * item.qty} টাকা` : "ইনবক্সে দাম"}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-[var(--color-border)] pt-4 space-y-2 text-[13px]">
          <div className="flex justify-between">
            <span className="text-[var(--color-text-muted)]">সাবটোটাল:</span>
            <span className="font-medium tabular-nums">{order.subtotal_tk} টাকা</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--color-text-muted)]">ডেলিভারি চার্জ:</span>
            <span className="font-medium tabular-nums">{order.delivery_charge_tk} টাকা</span>
          </div>
          <div className="flex justify-between text-[15px] font-bold border-t border-[var(--color-border)] pt-2">
            <span>মোট প্রদেয় (Total):</span>
            <span className="tabular-nums">{order.total_tk} টাকা</span>
          </div>
        </div>

        <div className="border-t border-[var(--color-border)] pt-4 flex items-center justify-between">
          <span className="text-[13px] font-semibold text-[var(--color-text)]">স্ট্যাটাস পরিবর্তন করুন:</span>
          <select
            value={order.status}
            onChange={(e) => onStatusChange(order.id, e.target.value as Order["status"])}
            className="h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[13px] font-semibold text-[var(--color-text)]"
          >
            <option value="new">New (নতুন)</option>
            <option value="confirmed">Confirmed (নিশ্চিত)</option>
            <option value="shipped">Shipped (ডেলিভারিতে প্রেরিত)</option>
            <option value="delivered">Delivered (সফল ডেলিভারি)</option>
            <option value="cancelled">Cancelled (বাতিল)</option>
          </select>
        </div>
      </div>
    </div>
  );
}
