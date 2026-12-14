"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle, Printer, ShoppingBag } from "lucide-react";
import type { Order } from "@/types";
import { api } from "@/lib/api";
import { useStore } from "@/context/StoreProvider";
import { formatDateBn, formatPriceTk } from "@/lib/format";
import { buildFacebookInboxMessage, getFacebookPageUrl } from "@/lib/facebook";

interface OrderConfirmationViewProps {
  orderCode: string;
}

export function OrderConfirmationView({
  orderCode,
}: OrderConfirmationViewProps) {
  const { locale, settings } = useStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getOrderByCode(orderCode)
      .then((found) => setOrder(found))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [orderCode]);

  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);

  if (loading) {
    return (
      <div className="mx-auto max-w-[820px] px-4 py-16 text-center text-[14px] text-[var(--color-text-muted)]">
        {locale === "bn" ? "অর্ডার রসিদ লোড হচ্ছে..." : "Loading receipt..."}
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-[720px] px-4 py-16 text-center space-y-4">
        <ShoppingBag
          className="h-8 w-8 text-[var(--color-text-muted)] mx-auto"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <h1 className="text-[24px] font-bold text-[var(--color-text)]">
          {locale === "bn"
            ? `অর্ডার (${orderCode}) পাওয়া যায়নি`
            : `Order (${orderCode}) not found`}
        </h1>
        <p className="text-[14px] text-[var(--color-text-muted)]">
          {locale === "bn"
            ? "আপনার অর্ডার স্ট্যাটাস জানতে আমাদের ফেসবুক পেজ ইনবক্সে মেসেজ করুন।"
            : "Message our Facebook Page inbox for order status support."}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/shop"
            className="h-11 px-6 inline-flex items-center justify-center bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[2px]"
          >
            {locale === "bn" ? "শপে ফিরে যান" : "Back to Shop"}
          </Link>
          <a
            href={fbUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 px-6 inline-flex items-center justify-center gap-2 bg-[var(--color-fb)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[2px]"
          >
            <MessageCircle
              className="h-4 w-4"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>Facebook Inbox</span>
          </a>
        </div>
      </div>
    );
  }

  const paymentMethodLabel = {
    cod: locale === "bn" ? "ক্যাশ অন ডেলিভারি (COD)" : "Cash on Delivery",
    sslcommerz: "SSLCommerz",
    bkash: "bKash",
    nagad: "Nagad",
    rocket: "Rocket",
  }[order.payment_method];

  const paymentStatusLabel = {
    pending: locale === "bn" ? "COD Pending (পণ্য হাতে পেয়ে পেমেন্ট)" : "COD Pending",
    paid: locale === "bn" ? "Paid via SSLCommerz" : "Paid via SSLCommerz",
    verification_pending:
      locale === "bn"
        ? "MFS Verification Pending"
        : "MFS Verification Pending",
    failed: locale === "bn" ? "Failed" : "Failed",
  }[order.payment_status];

  const trxRef = order.tran_id || order.mfs_trx_id;

  const inboxFollowUp = buildFacebookInboxMessage({
    productNameBn: order.items.map((i) => i.product_name_bn).join(", "),
    productNameEn: order.items.map((i) => i.product_name_en).join(", "),
    priceTk: order.total_tk,
    orderCode: order.order_code,
  });

  return (
    <div className="mx-auto max-w-[820px] px-3 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="border border-[var(--color-border)] bg-[var(--color-ivory)] p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border)] pb-5">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="h-7 w-7 text-[var(--color-success)] shrink-0 mt-0.5"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <div>
              <h1 className="text-[22px] sm:text-[26px] font-bold text-[var(--color-text)]">
                {locale === "bn"
                  ? "আপনার অর্ডার সফলভাবে গৃহীত হয়েছে"
                  : "Order Confirmed"}
              </h1>
              <p className="text-[13px] text-[var(--color-text-muted)] mt-0.5 tabular-nums">
                {locale === "bn" ? "অর্ডার কোড:" : "Order Code:"}{" "}
                <strong className="text-[var(--color-pine)]">
                  {order.order_code}
                </strong>{" "}
                · {formatDateBn(order.created_at)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="h-10 px-4 border border-[var(--color-border)] bg-[var(--color-bg)] rounded-[2px] inline-flex items-center justify-center gap-2 text-[13px] font-semibold text-[var(--color-text)] hover:border-[var(--color-pine)] print:hidden"
          >
            <Printer className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>
              {locale === "bn" ? "রসিদ প্রিন্ট করুন" : "Print Receipt"}
            </span>
          </button>
        </div>

        {/* Payment & Shipping Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-[13px] pt-1">
          <div className="space-y-1.5">
            <h2 className="text-[13px] font-bold text-[var(--color-text)]">
              {locale === "bn" ? "গ্রাহক ও ডেলিভারি তথ্য" : "Shipping Details"}
            </h2>
            <p className="font-medium text-[var(--color-text)]">
              {order.customer_name}
            </p>
            <p className="text-[var(--color-text-muted)] tabular-nums">
              {order.mobile}
            </p>
            <p className="text-[var(--color-text-muted)]">
              {order.address}, {order.district}
            </p>
            <p className="text-[var(--color-text-muted)]">
              {order.delivery_zone === "inside_dhaka"
                ? locale === "bn"
                  ? "জোন: ঢাকার ভিতরে"
                  : "Zone: Inside Dhaka"
                : locale === "bn"
                  ? "জোন: ঢাকার বাইরে"
                  : "Zone: Outside Dhaka"}
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-[13px] font-bold text-[var(--color-text)]">
              {locale === "bn" ? "পেমেন্ট তথ্য" : "Payment Details"}
            </h2>
            <p className="font-medium text-[var(--color-text)]">
              {paymentMethodLabel}
            </p>
            <p className="inline-block px-2 py-0.5 bg-[var(--color-bg)] border border-[var(--color-border)] text-[12px] font-semibold text-[var(--color-pine)] rounded-[2px]">
              {paymentStatusLabel}
            </p>
            {trxRef && (
              <p className="text-[var(--color-text-muted)] tabular-nums">
                Transaction ID: <strong className="text-[var(--color-text)]">{trxRef}</strong>
              </p>
            )}
            {order.mfs_sender_number && (
              <p className="text-[var(--color-text-muted)] tabular-nums">
                Sender: {order.mfs_sender_number}
              </p>
            )}
          </div>
        </div>

        {/* Itemized Table */}
        <div className="border border-[var(--color-border)] bg-[var(--color-bg)]">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[var(--color-border)] bg-[var(--color-ivory)]">
              <tr>
                <th className="py-2.5 px-4 font-semibold">
                  {locale === "bn" ? "পণ্য" : "Item"}
                </th>
                <th className="py-2.5 px-3 font-semibold">
                  {locale === "bn" ? "ভ্যারিয়েন্ট" : "Variant"}
                </th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  {locale === "bn" ? "পরিমাণ" : "Qty"}
                </th>
                <th className="py-2.5 px-4 font-semibold text-right">
                  {locale === "bn" ? "মূল্য" : "Price"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 px-4 font-medium text-[var(--color-text)]">
                    {locale === "bn"
                      ? item.product_name_bn
                      : item.product_name_en}
                  </td>
                  <td className="py-3 px-3 text-[var(--color-text-muted)]">
                    {item.colour} · {item.size}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums">
                    {item.qty}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums">
                    {item.unit_price_tk !== null
                      ? formatPriceTk(item.unit_price_tk * item.qty, locale)
                      : formatPriceTk(null, locale)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-[var(--color-border)] p-4 space-y-1.5 text-[13px]">
            <div className="flex justify-between text-[var(--color-text-muted)]">
              <span>{locale === "bn" ? "সাবটোটাল" : "Subtotal"}</span>
              <span className="tabular-nums font-medium text-[var(--color-text)]">
                {formatPriceTk(order.subtotal_tk, locale)}
              </span>
            </div>
            <div className="flex justify-between text-[var(--color-text-muted)]">
              <span>
                {locale === "bn" ? "ডেলিভারি চার্জ" : "Delivery Charge"}
              </span>
              <span className="tabular-nums font-medium text-[var(--color-text)]">
                {formatPriceTk(order.delivery_charge_tk, locale)}
              </span>
            </div>
            <div className="flex justify-between text-[16px] font-bold text-[var(--color-text)] pt-2 border-t border-[var(--color-border)]">
              <span>{locale === "bn" ? "সর্বমোট" : "Total"}</span>
              <span className="tabular-nums text-[var(--color-pine)]">
                {formatPriceTk(order.total_tk, locale)}
                {order.has_inbox_priced_items
                  ? locale === "bn"
                    ? " + ইনবক্স দাম"
                    : " + Inbox Price"
                  : ""}
              </span>
            </div>
          </div>
        </div>

        {/* Follow-up CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2 print:hidden">
          <a
            href={fbUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={inboxFollowUp}
            className="flex-1 h-11 inline-flex items-center justify-center gap-2 bg-[var(--color-fb)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[2px] hover:opacity-95"
          >
            <MessageCircle
              className="h-4 w-4"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>
              {locale === "bn"
                ? "ফেসবুক ইনবক্সে অর্ডার স্ট্যাটাস জানুন"
                : "Support via Facebook Inbox"}
            </span>
          </a>

          <Link
            href="/shop"
            className="flex-1 h-11 inline-flex items-center justify-center bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[2px] hover:opacity-90"
          >
            {locale === "bn" ? "আরও কেনাকাটা করুন" : "Continue Shopping"}
          </Link>
        </div>
      </div>
    </div>
  );
}
