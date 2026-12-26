"use client";

import React from "react";
import type { Order } from "@/types";
import { formatPriceTk } from "@/lib/format";

interface ReceiptBodyProps {
  order: Order;
  locale: "bn" | "en";
}

export function ReceiptBody({ order, locale }: ReceiptBodyProps) {
  const paymentMethodLabel = {
    cod: locale === "bn" ? "ক্যাশ অন ডেলিভারি (COD)" : "Cash on Delivery",
    sslcommerz: "SSLCommerz",
    bkash: "bKash",
    nagad: "Nagad",
    rocket: "Rocket",
  }[order.payment_method];

  const paymentStatusLabel = {
    pending: locale === "bn" ? "COD Pending" : "COD Pending",
    paid: locale === "bn" ? "Paid" : "Paid",
    verification_pending:
      locale === "bn" ? "Verification Pending" : "Verification Pending",
    failed: locale === "bn" ? "Failed" : "Failed",
  }[order.payment_status];

  const trxRef = order.tran_id || order.mfs_trx_id;

  return (
    <div className="space-y-4">
      {/* 2-Column Compact Info Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[12.5px] bg-[#D6E3EC] border border-[#A9BFD0] rounded-[2px] p-3.5">
        <div className="space-y-0.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#3F5364]">
            {locale === "bn" ? "গ্রাহক ও ডেলিভারি ঠিকানা" : "Customer & Delivery"}
          </p>
          <p className="font-bold text-[#122536]">{order.customer_name}</p>
          <p className="text-[#122536] tabular-nums">{order.mobile}</p>
          <p className="text-[#3F5364] leading-snug">
            {order.address}, {order.district}
          </p>
        </div>

        <div className="space-y-0.5 sm:text-right">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#3F5364]">
            {locale === "bn" ? "পেমেন্ট ও ডেলিভারি জোন" : "Payment & Zone"}
          </p>
          <p className="font-bold text-[#122536]">{paymentMethodLabel}</p>
          <p className="text-[#3F5364]">
            <span className="inline-block px-1.5 py-0.5 bg-[#DFEAF1] border border-[#A9BFD0] text-[11px] font-semibold text-[#122536] rounded-[2px]">
              {paymentStatusLabel}
            </span>
            <span className="mx-1.5 text-[#A9BFD0]">·</span>
            <span>
              {order.delivery_zone === "inside_dhaka"
                ? locale === "bn"
                  ? "ঢাকার ভিতরে"
                  : "Inside Dhaka"
                : locale === "bn"
                ? "ঢাকার বাইরে"
                : "Outside Dhaka"}
            </span>
          </p>
          {trxRef && (
            <p className="text-[11.5px] text-[#3F5364] tabular-nums">
              TrxID: <strong className="text-[#122536]">{trxRef}</strong>
            </p>
          )}
        </div>
      </div>

      {/* Compact Item Table */}
      <div className="border border-[#A9BFD0] rounded-[2px] overflow-hidden bg-[#DFEAF1]">
        <table className="w-full text-left text-[12.5px]">
          <thead className="bg-[#C5D6E3] border-b border-[#A9BFD0] text-[#122536]">
            <tr>
              <th className="py-2 px-3 font-semibold">
                {locale === "bn" ? "পণ্য" : "Product"}
              </th>
              <th className="py-2 px-2.5 font-semibold">
                {locale === "bn" ? "ভ্যারিয়েন্ট" : "Variant"}
              </th>
              <th className="py-2 px-2.5 font-semibold text-right">
                {locale === "bn" ? "পরিমাণ" : "Qty"}
              </th>
              <th className="py-2 px-3 font-semibold text-right">
                {locale === "bn" ? "মূল্য" : "Price"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#A9BFD0]/70">
            {order.items.map((item) => {
              const lineTotal =
                typeof item.unit_price_tk === "number" &&
                Number.isFinite(item.unit_price_tk)
                  ? item.unit_price_tk * item.qty
                  : null;
              return (
                <tr key={item.id}>
                  <td className="py-2 px-3 font-medium text-[#122536]">
                    {locale === "bn" ? item.product_name_bn : item.product_name_en}
                  </td>
                  <td className="py-2 px-2.5 text-[#3F5364]">
                    {item.colour} · {item.size}
                  </td>
                  <td className="py-2 px-2.5 text-right tabular-nums">
                    {item.qty}
                  </td>
                  <td className="py-2 px-3 text-right font-semibold tabular-nums text-[#122536]">
                    {formatPriceTk(lineTotal, locale)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Subtotal / Delivery / Total Block */}
        <div className="border-t border-[#A9BFD0] bg-[#D6E3EC] px-3 py-2.5 space-y-1 text-[12.5px]">
          <div className="flex justify-between text-[#3F5364]">
            <span>{locale === "bn" ? "সাবটোটাল" : "Subtotal"}</span>
            <span className="tabular-nums font-medium text-[#122536]">
              {formatPriceTk(order.subtotal_tk, locale)}
            </span>
          </div>
          <div className="flex justify-between text-[#3F5364]">
            <span>{locale === "bn" ? "ডেলিভারি চার্জ" : "Delivery Charge"}</span>
            <span className="tabular-nums font-medium text-[#122536]">
              {formatPriceTk(order.delivery_charge_tk, locale)}
            </span>
          </div>
          <div className="flex justify-between text-[14.5px] font-bold text-[#122536] pt-1.5 border-t border-[#A9BFD0]">
            <span>{locale === "bn" ? "সর্বমোট" : "Total"}</span>
            <span className="tabular-nums">
              {formatPriceTk(order.total_tk, locale)}
              {order.has_inbox_priced_items
                ? locale === "bn"
                  ? " + আস্ক প্রাইস"
                  : " + Ask Price"
                : ""}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
