"use client";

import React from "react";
import type { Order, PaymentStatus } from "@/types";
import { formatPriceTk } from "@/lib/format";

interface ReceiptBodyProps {
  order: Order;
  locale: "bn" | "en";
}

function getPaymentMethodLabel(
  method: Order["payment_method"],
  locale: "bn" | "en"
): string {
  switch (method) {
    case "cod":
      return locale === "bn"
        ? "ক্যাশ অন ডেলিভারি (COD)"
        : "Cash on Delivery (COD)";
    case "sslcommerz":
      return "SSLCommerz";
    case "bkash":
      return "bKash";
    case "nagad":
      return "Nagad";
    case "rocket":
      return "Rocket";
    case "bank":
      return locale === "bn" ? "ব্যাংক ট্রান্সফার" : "Bank Transfer";
    default:
      return String(method).toUpperCase();
  }
}

function getPaymentStatusLabel(
  status: PaymentStatus | string,
  method: Order["payment_method"],
  locale: "bn" | "en"
): string | null {
  switch (status) {
    case "paid":
      return locale === "bn" ? "পরিশোধিত" : "Paid";
    case "partial":
      return locale === "bn" ? "আংশিক পরিশোধিত" : "Partially Paid";
    case "verification_pending":
      return locale === "bn" ? "যাচাইয়ের অপেক্ষায়" : "Verification Pending";
    case "refunded":
      return locale === "bn" ? "রিফান্ড হয়েছে" : "Refunded";
    case "failed":
      return locale === "bn" ? "ব্যর্থ" : "Failed";
    case "cancelled":
      return locale === "bn" ? "বাতিল" : "Cancelled";
    case "unpaid":
    case "pending":
      if (method === "cod") {
        return locale === "bn" ? "হাতে পেয়ে পরিশোধ" : "Pay on Delivery";
      }
      return locale === "bn" ? "অপেক্ষমাণ" : "Pending";
    default:
      return null;
  }
}

function formatReceiptVariant(colour?: string | null, size?: string | null): string {
  const cleanColour = (colour || "").trim();
  const cleanSize = (size || "").trim();
  const hasRealColour =
    cleanColour.length > 0 && cleanColour.toLowerCase() !== "default";
  if (hasRealColour && cleanSize) {
    return `${cleanColour} · ${cleanSize}`;
  }
  return cleanSize || cleanColour || "—";
}

export function ReceiptBody({ order, locale }: ReceiptBodyProps) {
  const isFreeDelivery = order.delivery_charge_tk === 0;
  const paymentMethodLabel = getPaymentMethodLabel(order.payment_method, locale);
  const paymentStatusLabel = getPaymentStatusLabel(
    order.payment_status,
    order.payment_method,
    locale
  );
  const trxRef = order.tran_id || order.mfs_trx_id;

  return (
    <div className="space-y-3">
      {/* 2-Column Editorial Metadata Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px] bg-[#FFFBF4] border border-[#D8CEBD] rounded-[2px] p-3">
        <div className="space-y-0.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#574D43]">
            {locale === "bn" ? "গ্রাহক ও ডেলিভারি ঠিকানা" : "Customer & Delivery"}
          </p>
          <p className="font-bold text-[13px] text-[#16221F] leading-snug">
            {order.customer_name}
          </p>
          <p className="text-[#16221F] tabular-nums">{order.mobile}</p>
          <p className="text-[#574D43] leading-snug">
            {order.address}
            {order.district ? `, ${order.district}` : ""}
          </p>
        </div>

        <div className="space-y-1 sm:text-right border-t sm:border-t-0 border-[#D8CEBD]/70 pt-2 sm:pt-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#574D43]">
            {locale === "bn" ? "পেমেন্ট ও ডেলিভারি" : "Payment & Delivery"}
          </p>
          <p className="font-bold text-[13px] text-[#16221F] leading-snug">
            {paymentMethodLabel}
          </p>
          <div className="flex flex-wrap items-center sm:justify-end gap-1.5 pt-0.5">
            {isFreeDelivery ? (
              <span
                data-receipt-free-delivery-badge="true"
                className="inline-flex items-center px-2 py-0.5 bg-[#0F4C4B]/10 border border-[#0F4C4B]/30 text-[11px] font-semibold text-[#0F4C4B] rounded-[2px]"
              >
                {locale === "bn" ? "ফ্রি ডেলিভারি" : "Free Delivery"}
              </span>
            ) : (
              <>
                {paymentStatusLabel && (
                  <span
                    data-receipt-payment-status="true"
                    className="inline-flex items-center px-1.5 py-0.5 bg-[#FFFFFF] border border-[#D8CEBD] text-[11px] font-semibold text-[#16221F] rounded-[2px]"
                  >
                    {paymentStatusLabel}
                  </span>
                )}
                <span className="text-[#574D43] text-[11.5px]">
                  {order.delivery_zone === "inside_dhaka"
                    ? locale === "bn"
                      ? "ঢাকার ভিতরে"
                      : "Inside Dhaka"
                    : locale === "bn"
                      ? "ঢাকার বাইরে"
                      : "Outside Dhaka"}
                </span>
              </>
            )}
          </div>
          {trxRef && (
            <p className="text-[11px] text-[#574D43] tabular-nums">
              TrxID: <strong className="text-[#16221F]">{trxRef}</strong>
            </p>
          )}
        </div>
      </div>

      {/* Crisp Editorial Line-Items Table */}
      <div className="border border-[#D8CEBD] rounded-[2px] overflow-hidden bg-[#FFFFFF]">
        <table className="w-full text-left text-[12px]">
          <thead className="bg-[#FFFBF4] border-b border-[#D8CEBD] text-[#574D43] text-[10.5px] uppercase tracking-[0.06em]">
            <tr>
              <th className="py-1.5 px-3 font-semibold">
                {locale === "bn" ? "পণ্য" : "Item"}
              </th>
              <th className="py-1.5 px-2 font-semibold">
                {locale === "bn" ? "সাইজ" : "Variant"}
              </th>
              <th className="py-1.5 px-2 font-semibold text-right">
                {locale === "bn" ? "পরিমাণ" : "Qty"}
              </th>
              <th className="py-1.5 px-3 font-semibold text-right">
                {locale === "bn" ? "মূল্য" : "Amount"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D8CEBD]/60">
            {order.items.map((item) => {
              const lineTotal =
                typeof item.unit_price_tk === "number" &&
                Number.isFinite(item.unit_price_tk)
                  ? item.unit_price_tk * item.qty
                  : null;
              return (
                <tr key={item.id}>
                  <td className="py-2 px-3 font-medium text-[#16221F]">
                    {locale === "bn"
                      ? item.product_name_bn || item.product_name_en
                      : item.product_name_en || item.product_name_bn}
                  </td>
                  <td
                    data-receipt-item-variant="true"
                    className="py-2 px-2 text-[#574D43] whitespace-nowrap"
                  >
                    {formatReceiptVariant(item.colour, item.size)}
                  </td>
                  <td className="py-2 px-2 text-right tabular-nums text-[#16221F]">
                    {item.qty}
                  </td>
                  <td className="py-2 px-3 text-right font-semibold tabular-nums text-[#16221F] whitespace-nowrap">
                    {formatPriceTk(lineTotal, locale)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Summary Totals Block */}
        <div className="border-t border-[#D8CEBD] bg-[#FFFBF4] px-3 py-2.5 space-y-1 text-[12px]">
          {!isFreeDelivery && (
            <>
              <div className="flex justify-between text-[#574D43]">
                <span>{locale === "bn" ? "সাবটোটাল" : "Subtotal"}</span>
                <span className="tabular-nums font-medium text-[#16221F]">
                  {formatPriceTk(order.subtotal_tk, locale)}
                </span>
              </div>
              <div className="flex justify-between text-[#574D43]">
                <span>
                  {locale === "bn" ? "ডেলিভারি চার্জ" : "Delivery Charge"}
                </span>
                <span
                  data-receipt-delivery-charge="true"
                  className="tabular-nums font-medium text-[#16221F]"
                >
                  {formatPriceTk(order.delivery_charge_tk, locale)}
                </span>
              </div>
            </>
          )}
          <div
            className={`flex justify-between items-baseline text-[14.5px] font-bold text-[#16221F] ${
              isFreeDelivery ? "" : "pt-1.5 border-t border-[#D8CEBD]"
            }`}
          >
            <span>{locale === "bn" ? "সর্বমোট" : "Total"}</span>
            <span
              data-receipt-total="true"
              className="tabular-nums text-[#0F4C4B]"
            >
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
