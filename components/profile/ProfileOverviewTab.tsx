"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  MapPin,
  MessageSquare,
  Package,
  ShoppingBag,
  UserCheck,
} from "lucide-react";
import { formatPriceTk } from "@/lib/format";
import type { ProfileSharedProps } from "./types";

export function ProfileOverviewTab({
  user,
  locale,
  orders,
  ordersLoading,
  onNavigateTab,
}: ProfileSharedProps) {
  const latestOrder = orders[0] ?? null;

  const completionChecks = [
    Boolean(user.full_name),
    Boolean(user.mobile),
    Boolean(user.email),
    Boolean(user.address && user.district),
    Boolean(user.avatar_url),
  ];
  const completionPct = Math.round(
    (completionChecks.filter(Boolean).length / completionChecks.length) * 100
  );

  return (
    <div className="space-y-5">
      {/* Profile Completion Strip */}
      <div className="bg-[#DFEAF1] border border-[#A9BFD0] rounded-[2px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center justify-between text-[13px]">
            <span className="font-bold text-[#122536] inline-flex items-center gap-1.5">
              <UserCheck className="h-4 w-4 text-[#C45C26]" aria-hidden="true" />
              <span>
                {locale === "bn" ? "প্রোফাইল সম্পূর্ণতা" : "Profile Completion"}
              </span>
            </span>
            <span className="font-bold text-[#122536] tabular-nums">
              {completionPct}%
            </span>
          </div>
          <div className="h-1.5 w-full bg-[#BDD0DE] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#122536] transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <p className="text-[12px] text-[#3F5364]">
            {completionPct === 100
              ? locale === "bn"
                ? "আপনার প্রোফাইল সম্পূর্ণ — দ্রুত চেকআউট ও রসিদ প্রস্তুত।"
                : "Your profile is complete for instant COD checkout."
              : locale === "bn"
              ? "দ্রুত চেকআউটের জন্য আপনার মোবাইল ও ডেলিভারি ঠিকানা যোগ করুন।"
              : "Add your delivery address and photo for faster checkout."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab("info")}
          className="h-9 px-4 border border-[#122536] text-[#122536] text-[12.5px] font-semibold rounded-[2px] hover:bg-[#122536] hover:text-[#EAF1F6] transition-colors shrink-0"
        >
          {locale === "bn" ? "তথ্য আপডেট করুন" : "Edit Details"}
        </button>
      </div>

      {/* Recent Order Card */}
      <div className="bg-[#DFEAF1] border border-[#A9BFD0] rounded-[2px] p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-[#A9BFD0] pb-3">
          <h2 className="text-[15px] font-bold text-[#122536] flex items-center gap-2">
            <Package className="h-4 w-4 text-[#C45C26]" aria-hidden="true" />
            <span>{locale === "bn" ? "সর্বশেষ অর্ডার" : "Recent Order"}</span>
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab("orders")}
            className="text-[12.5px] font-semibold text-[#C45C26] hover:underline inline-flex items-center gap-1"
          >
            <span>{locale === "bn" ? "সব অর্ডার" : "All Orders"}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {ordersLoading ? (
          <p className="text-[13px] text-[#3F5364] py-4">
            {locale === "bn" ? "অর্ডার লোড হচ্ছে..." : "Loading recent orders..."}
          </p>
        ) : latestOrder ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#D6E3EC] border border-[#A9BFD0] rounded-[2px] p-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-brand text-[14px] font-bold text-[#122536]">
                  {latestOrder.order_code}
                </span>
                <span className="px-2 py-0.5 text-[11px] font-semibold uppercase rounded-[2px] bg-[#BDD0DE] text-[#122536]">
                  {latestOrder.status}
                </span>
              </div>
              <p className="text-[12.5px] text-[#3F5364]">
                {latestOrder.items
                  .map((i) =>
                    locale === "bn" ? i.product_name_bn : i.product_name_en
                  )
                  .join(", ")}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[15px] font-bold text-[#122536] tabular-nums">
                {formatPriceTk(latestOrder.total_tk, locale)}
              </span>
              <Link
                href={`/order-confirmation/${encodeURIComponent(
                  latestOrder.order_code
                )}`}
                className="h-9 px-3.5 bg-[#122536] text-[#EAF1F6] text-[12px] font-semibold rounded-[2px] inline-flex items-center hover:bg-[#C45C26] transition-colors"
              >
                {locale === "bn" ? "রসিদ দেখুন" : "View Receipt"}
              </Link>
            </div>
          </div>
        ) : (
          <div className="py-5 text-center space-y-2">
            <ShoppingBag className="h-6 w-6 text-[#3F5364] mx-auto" strokeWidth={1.5} />
            <p className="text-[13px] text-[#3F5364]">
              {locale === "bn"
                ? "আপনি এখনো কোনো অর্ডার করেননি।"
                : "You haven't placed any orders yet."}
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#C45C26] hover:underline"
            >
              <span>{locale === "bn" ? "কালেকশন দেখুন" : "Browse Collection"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>

      {/* Quick Action Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => onNavigateTab("info")}
          className="text-left bg-[#DFEAF1] border border-[#A9BFD0] hover:border-[#122536] rounded-[2px] p-4 transition-colors space-y-1"
        >
          <MapPin className="h-4 w-4 text-[#C45C26]" aria-hidden="true" />
          <p className="text-[13.5px] font-bold text-[#122536]">
            {locale === "bn" ? "ডেলিভারি ঠিকানা" : "Delivery Address"}
          </p>
          <p className="text-[12px] text-[#3F5364] truncate">
            {user.address
              ? `${user.address}${user.district ? `, ${user.district}` : ""}`
              : locale === "bn"
              ? "ঠিকানা যোগ করুন"
              : "Set default address"}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("wishlist")}
          className="text-left bg-[#DFEAF1] border border-[#A9BFD0] hover:border-[#122536] rounded-[2px] p-4 transition-colors space-y-1"
        >
          <Heart className="h-4 w-4 text-[#C45C26]" aria-hidden="true" />
          <p className="text-[13.5px] font-bold text-[#122536]">
            {locale === "bn" ? "সংরক্ষিত পণ্য" : "Saved Wishlist"}
          </p>
          <p className="text-[12px] text-[#3F5364]">
            {locale === "bn"
              ? "পছন্দের পোশাকগুলো দেখুন"
              : "Review your saved garments"}
          </p>
        </button>

        <Link
          href="/messages"
          className="text-left bg-[#DFEAF1] border border-[#A9BFD0] hover:border-[#122536] rounded-[2px] p-4 transition-colors space-y-1 block"
        >
          <MessageSquare className="h-4 w-4 text-[#C45C26]" aria-hidden="true" />
          <p className="text-[13.5px] font-bold text-[#122536]">
            {locale === "bn" ? "ডাইরেক্ট সাপোর্ট" : "Direct Support"}
          </p>
          <p className="text-[12px] text-[#3F5364] inline-flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-[#15803D]" aria-hidden="true" />
            <span>
              {locale === "bn" ? "ইন-অ্যাপ মেসেজ খুলুন" : "Open In-App Messages"}
            </span>
          </p>
        </Link>
      </div>
    </div>
  );
}
