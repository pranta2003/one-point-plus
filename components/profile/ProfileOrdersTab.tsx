"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink, Package, Shirt, ShoppingBag } from "lucide-react";
import type { Order, Product } from "@/types";
import { formatDateBn, formatPriceTk } from "@/lib/format";

interface ProfileOrdersTabProps {
  locale: "bn" | "en";
  orders: Order[];
  ordersLoading: boolean;
  products?: Product[];
}

const STATUS_STYLE: Record<string, string> = {
  new: "bg-[#BDD0DE] text-[#122536] border-[#A9BFD0]",
  confirmed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  shipped: "bg-amber-50 text-amber-800 border-amber-200",
  delivered: "bg-[#122536] text-[#EAF1F6] border-[#122536]",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

export function ProfileOrdersTab({
  locale,
  orders,
  ordersLoading,
  products = [],
}: ProfileOrdersTabProps) {
  const getProductThumb = (productId: string): string | null => {
    const found = products.find((p) => p.id === productId);
    return found?.images?.[0]?.url ?? null;
  };

  return (
    <div className="bg-[#DFEAF1] border border-[#A9BFD0] rounded-[2px] p-5 sm:p-6 space-y-4">
      <div className="border-b border-[#A9BFD0] pb-3 flex items-center justify-between">
        <h2 className="text-[16px] font-bold text-[#122536] flex items-center gap-2">
          <Package className="h-4 w-4 text-[#C45C26]" aria-hidden="true" />
          <span>{locale === "bn" ? "আমার অর্ডারসমূহ" : "My Orders"}</span>
        </h2>
        <span className="text-[12px] text-[#3F5364] tabular-nums">
          {orders.length} {locale === "bn" ? "টি অর্ডার" : "orders"}
        </span>
      </div>

      {ordersLoading ? (
        <div className="py-10 text-center text-[13px] text-[#3F5364]">
          {locale === "bn" ? "অর্ডার লোড হচ্ছে..." : "Loading your orders..."}
        </div>
      ) : orders.length === 0 ? (
        <div className="py-12 text-center space-y-3">
          <ShoppingBag className="h-8 w-8 text-[#3F5364] mx-auto" strokeWidth={1.5} />
          <p className="text-[14px] font-medium text-[#122536]">
            {locale === "bn"
              ? "এখনো কোনো অর্ডার পাওয়া যায়নি"
              : "No orders found yet"}
          </p>
          <p className="text-[12.5px] text-[#3F5364] max-w-[38ch] mx-auto">
            {locale === "bn"
              ? "আপনার অ্যাকাউন্ট থেকে করা সব অর্ডার এখানে দেখা যাবে।"
              : "Orders placed with your account mobile or session will appear here."}
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center justify-center h-9 px-5 bg-[#122536] text-[#EAF1F6] text-[12.5px] font-semibold rounded-[2px] hover:bg-[#C45C26]"
          >
            {locale === "bn" ? "শপিং শুরু করুন" : "Start Shopping"}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="border border-[#A9BFD0] bg-[#D6E3EC] rounded-[2px] overflow-hidden"
            >
              {/* Daraz-style Order Card Top Bar */}
              <div className="px-4 py-2.5 bg-[#C5D6E3] border-b border-[#A9BFD0] flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-brand font-bold text-[#122536] tabular-nums">
                    {order.order_code}
                  </span>
                  <span className="text-[#3F5364] tabular-nums">
                    {formatDateBn(order.created_at)}
                  </span>
                </div>
                <span
                  className={`px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide border rounded-[2px] ${
                    STATUS_STYLE[order.status] || STATUS_STYLE.new
                  }`}
                >
                  {order.status}
                </span>
              </div>

              {/* Order Items */}
              <div className="divide-y divide-[#A9BFD0]/70 px-4">
                {order.items.map((item) => {
                  const thumb = getProductThumb(item.product_id);
                  return (
                    <div
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-12 w-12 shrink-0 rounded-[2px] border border-[#A9BFD0] bg-[#DFEAF1] overflow-hidden flex items-center justify-center">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={
                                locale === "bn"
                                  ? item.product_name_bn
                                  : item.product_name_en
                              }
                              className="h-full w-full object-cover object-top"
                            />
                          ) : (
                            <Shirt
                              className="h-5 w-5 text-[#3F5364]"
                              strokeWidth={1.5}
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-semibold text-[#122536] truncate">
                            {locale === "bn"
                              ? item.product_name_bn
                              : item.product_name_en}
                          </p>
                          <p className="text-[12px] text-[#3F5364]">
                            {item.colour} · {item.size} ·{" "}
                            {locale === "bn" ? "পরিমাণ:" : "Qty:"}{" "}
                            <span className="tabular-nums font-medium">
                              {item.qty}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-[13px] font-bold text-[#122536] tabular-nums">
                          {item.unit_price_tk !== null
                            ? formatPriceTk(item.unit_price_tk * item.qty, locale)
                            : formatPriceTk(null, locale)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Card Bottom Bar: Total, Reserved Live Tracking Note & View Receipt */}
              <div className="px-4 py-3 border-t border-[#A9BFD0] bg-[#DFEAF1] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <p className="text-[11.5px] text-[#3F5364]">
                  {locale === "bn"
                    ? "ডেলিভারি আপডেটের জন্য রসিদ দেখুন (লাইভ ট্র্যাকিং শীঘ্রই আসছে)"
                    : "Open receipt for full invoice (live courier tracking coming soon)"}
                </p>
                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span className="text-[13px] font-bold text-[#122536] tabular-nums">
                    {locale === "bn" ? "সর্বমোট:" : "Total:"}{" "}
                    {formatPriceTk(order.total_tk, locale)}
                  </span>
                  <Link
                    href={`/order-confirmation/${encodeURIComponent(
                      order.order_code
                    )}`}
                    className="h-8 px-3.5 bg-[#122536] text-[#EAF1F6] text-[12px] font-semibold rounded-[2px] hover:bg-[#C45C26] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>
                      {locale === "bn" ? "রসিদ দেখুন" : "View Receipt"}
                    </span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
