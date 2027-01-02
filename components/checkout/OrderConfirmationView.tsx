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
      <div className="mx-auto max-w-[680px] px-4 py-12 text-center text-[13px] text-[#574D43]">
        {locale === "bn" ? "অর্ডার রসিদ লোড হচ্ছে..." : "Loading receipt..."}
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-[680px] px-4 py-12 text-center space-y-4">
        <ShoppingBag
          className="h-8 w-8 text-[#574D43] mx-auto"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <h1 className="text-[20px] font-bold text-[#16221F]">
          {locale === "bn"
            ? `অর্ডার (${orderCode}) পাওয়া যায়নি`
            : `Order (${orderCode}) not found`}
        </h1>
        <p className="text-[13px] text-[#574D43]">
          {locale === "bn"
            ? "অর্ডার কোডটি যাচাই করুন অথবা সরাসরি ইন-অ্যাপ সাপোর্টে মেসেজ করুন।"
            : "Please verify your order code or reach out to our In-App Support desk."}
        </p>
        <div className="flex flex-wrap justify-center gap-2.5 pt-1">
          <Link
            href="/messages"
            className="h-10 px-5 inline-flex items-center justify-center gap-2 bg-[#16221F] text-[#F5F1EA] hover:bg-[#0F4C4B] text-[13px] font-semibold rounded-[2px] transition-colors"
          >
            <MessageSquare className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>
              {locale === "bn" ? "ইন-অ্যাপ মেসেজ / সাপোর্ট" : "In-App Message / Help"}
            </span>
          </Link>
          <Link
            href="/shop"
            className="h-10 px-5 inline-flex items-center justify-center border border-[#D8CEBD] bg-[#FFFFFF] text-[#16221F] hover:border-[#16221F] text-[13px] font-semibold rounded-[2px] transition-colors"
          >
            {locale === "bn" ? "শপে ফিরে যান" : "Continue Shopping"}
          </Link>
        </div>
      </div>
    );
  }

  const supportPhone = settings.support_phone || settings.contact_phone;

  return (
    <div className="px-3 sm:px-4 py-3 sm:py-4 print:p-0">
      <article
        id="order-receipt-card"
        className="max-w-[680px] mx-auto bg-[#FFFFFF] border border-[#D8CEBD] border-t-2 border-t-[#16221F] rounded-[2px] p-4 sm:p-5 space-y-3 print:max-w-full print:border print:border-[#D8CEBD] print:p-5"
      >
        <ReceiptHeader
          orderCode={order.order_code}
          createdAt={order.created_at}
          locale={locale}
          onPrint={() => window.print()}
        />

        <ReceiptBody order={order} locale={locale} />

        {/* Slim Editorial Footer & Primary Actions */}
        <div className="pt-2.5 border-t border-[#D8CEBD] space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-[#574D43]">
            <p>
              {locale === "bn"
                ? "One Point Plus-এর সাথে কেনাকাটার জন্য ধন্যবাদ।"
                : "Thank you for shopping with One Point Plus."}
            </p>
            <p className="tabular-nums">
              {locale === "bn"
                ? `সহায়তার জন্য কোড (${order.order_code}) সংরক্ষণ করুন`
                : `Keep ${order.order_code} for support`}
              {supportPhone ? ` · ${supportPhone}` : ""}
            </p>
          </div>

          <div
            data-receipt-actions="true"
            className="grid grid-cols-1 sm:grid-cols-2 gap-2 print:hidden"
          >
            <Link
              href={`/messages?order=${encodeURIComponent(order.order_code)}`}
              className="h-9.5 inline-flex items-center justify-center gap-2 bg-[#16221F] text-[#F5F1EA] hover:bg-[#0F4C4B] text-[12.5px] font-semibold rounded-[2px] transition-colors"
            >
              <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
              <span>
                {locale === "bn"
                  ? "ইন-অ্যাপ মেসেজ / অর্ডার হেল্প"
                  : "In-App Message / Order Help"}
              </span>
            </Link>

            <Link
              href="/shop"
              className="h-9.5 inline-flex items-center justify-center border border-[#D8CEBD] bg-[#FFFBF4] text-[#16221F] hover:border-[#16221F] text-[12.5px] font-semibold rounded-[2px] transition-colors"
            >
              {locale === "bn" ? "আরও কেনাকাটা করুন" : "Continue Shopping"}
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
