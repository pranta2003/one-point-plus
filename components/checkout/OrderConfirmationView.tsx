"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare, ShoppingBag } from "lucide-react";
import type { Order } from "@/types";
import { api } from "@/lib/api";
import { useStore } from "@/context/StoreProvider";
import { ReceiptHeader } from "./receipt/ReceiptHeader";
import { ReceiptBody } from "./receipt/ReceiptBody";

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
    let cancelled = false;
    setLoading(true);
    api
      .getOrderByCode(orderCode)
      .then((found) => {
        if (!cancelled) setOrder(found);
      })
      .catch(() => {
        if (!cancelled) setOrder(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [orderCode]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[680px] px-4 py-14 text-center text-[13.5px] text-[#4D473F]">
        {locale === "bn" ? "অর্ডার রসিদ লোড হচ্ছে..." : "Loading receipt..."}
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-[680px] px-4 py-14 text-center space-y-4">
        <ShoppingBag
          className="h-8 w-8 text-[#4D473F] mx-auto"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <h1 className="text-[22px] font-bold text-[#141414]">
          {locale === "bn"
            ? `অর্ডার (${orderCode}) পাওয়া যায়নি`
            : `Order (${orderCode}) not found`}
        </h1>
        <p className="text-[13.5px] text-[#4D473F]">
          {locale === "bn"
            ? "অর্ডার কোডটি যাচাই করুন অথবা সরাসরি ইন-অ্যাপ সাপোর্টে মেসেজ করুন।"
            : "Please verify your order code or reach out to our In-App Support desk."}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <Link
            href="/messages"
            className="h-10 px-5 inline-flex items-center justify-center gap-2 bg-[#141414] text-[#F5F1EA] hover:bg-[#B5161D] text-[13px] font-semibold rounded-[2px] transition-colors"
          >
            <MessageSquare className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>
              {locale === "bn" ? "ইন-অ্যাপ মেসেজ / সাপোর্ট" : "In-App Message / Help"}
            </span>
          </Link>
          <Link
            href="/shop"
            className="h-10 px-5 inline-flex items-center justify-center border border-[#C5B9A7] bg-[#F2ECE1] text-[#141414] hover:border-[#141414] text-[13px] font-semibold rounded-[2px] transition-colors"
          >
            {locale === "bn" ? "শপে ফিরে যান" : "Continue Shopping"}
          </Link>
        </div>
      </div>
    );
  }

  const supportPhone = settings.support_phone || settings.contact_phone;

  return (
    <div className="px-3 sm:px-4 print:p-0">
      <div
        id="order-receipt-card"
        className="max-w-[680px] mx-auto my-4 sm:my-6 bg-[#F2ECE1] border border-[#C5B9A7] rounded-[2px] p-5 sm:p-6 shadow-sm space-y-4 print:my-0 print:border-0 print:shadow-none print:p-2"
      >
        <ReceiptHeader
          orderCode={order.order_code}
          createdAt={order.created_at}
          locale={locale}
          onPrint={() => window.print()}
        />

        <ReceiptBody order={order} locale={locale} />

        {/* Slim Receipt Footer */}
        <div className="pt-2 border-t border-[#C5B9A7] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11.5px] text-[#4D473F]">
            <p>
              {locale === "bn"
                ? "One Point Plus-এর সাথে কেনাকাটার জন্য ধন্যবাদ।"
                : "Thank you for shopping with One Point Plus."}
            </p>
            <p className="tabular-nums">
              {locale === "bn"
                ? `সহায়তার জন্য অর্ডার কোড (${order.order_code}) সংরক্ষণ করুন`
                : `Keep order code ${order.order_code} for support`}
              {supportPhone ? ` · ${supportPhone}` : ""}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 print:hidden">
            <Link
              href={`/messages?order=${encodeURIComponent(order.order_code)}`}
              className="flex-1 h-10 inline-flex items-center justify-center gap-2 bg-[#141414] text-[#F5F1EA] hover:bg-[#B5161D] text-[13px] font-semibold rounded-[2px] transition-colors"
            >
              <MessageSquare className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              <span>
                {locale === "bn"
                  ? "ইন-অ্যাপ মেসেজ / অর্ডার হেল্প"
                  : "In-App Message / Track Help"}
              </span>
            </Link>

            <Link
              href="/shop"
              className="flex-1 h-10 inline-flex items-center justify-center border border-[#C5B9A7] bg-[#EAE3D8] text-[#141414] hover:border-[#141414] text-[13px] font-semibold rounded-[2px] transition-colors"
            >
              {locale === "bn" ? "আরও কেনাকাটা করুন" : "Continue Shopping"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
