"use client";

import React from "react";
import {
  CheckCircle2,
  Clock,
  Heart,
  LogOut,
  MapPin,
  Package,
  ShieldCheck,
} from "lucide-react";
import type { Order } from "@/types";
import type { UserProfile } from "@/lib/api";
import { AvatarUploader } from "./AvatarUploader";
import { getInitials } from "./types";

interface ProfileHeaderProps {
  user: UserProfile;
  locale: "bn" | "en";
  orders: Order[];
  wishlistCount: number;
  onSaveAvatar: (avatarUrl: string | null) => Promise<void>;
  onLogout: () => void;
}

export function ProfileHeader({
  user,
  locale,
  orders,
  wishlistCount,
  onSaveAvatar,
  onLogout,
}: ProfileHeaderProps) {
  const isGoogle = user.provider === "google";
  const activeOrdersCount = orders.filter(
    (o) => o.status === "new" || o.status === "confirmed" || o.status === "shipped"
  ).length;
  const hasAddress = Boolean(user.address && user.district);

  const memberSince = user.created_at
    ? new Date(user.created_at).toLocaleDateString(
        locale === "bn" ? "bn-BD" : "en-US",
        { month: "short", year: "numeric" }
      )
    : "2026";

  const kpis = [
    {
      key: "total",
      icon: Package,
      label: locale === "bn" ? "মোট অর্ডার" : "Total Orders",
      value: String(orders.length),
    },
    {
      key: "active",
      icon: Clock,
      label: locale === "bn" ? "চলমান অর্ডার" : "Active / Pending",
      value: String(activeOrdersCount),
    },
    {
      key: "wishlist",
      icon: Heart,
      label: locale === "bn" ? "উইশলিস্ট" : "Wishlist Items",
      value: String(wishlistCount),
    },
    {
      key: "address",
      icon: MapPin,
      label: locale === "bn" ? "ডেলিভারি ঠিকানা" : "Address Status",
      value: hasAddress
        ? locale === "bn"
          ? "সংরক্ষিত"
          : "Saved"
        : locale === "bn"
        ? "অসম্পূর্ণ"
        : "Incomplete",
    },
  ];

  return (
    <section className="bg-[#DFEAF1] border border-[#A9BFD0] rounded-[2px] overflow-hidden">
      {/* Heritage Cover Banner */}
      <div className="relative h-[120px] sm:h-[136px] bg-[#122536] overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(217,180,74,0.18),transparent_55%),linear-gradient(120deg,#122536_0%,#1F302B_55%,#131E1B_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-[#D9B44A]/20 via-[#D9B44A] to-[#D9B44A]/20"
        />
        <div className="relative z-10 h-full px-5 sm:px-7 py-4 flex items-start justify-between">
          <span className="font-brand text-[10.5px] uppercase tracking-[0.2em] text-[#D9B44A]/90 font-semibold">
            One Point Plus · Member Account
          </span>
          <button
            type="button"
            onClick={onLogout}
            className="h-8 px-3 rounded-[2px] border border-[#EAF1F6]/25 bg-[#122536]/70 text-[#EAF1F6] text-[12px] font-semibold inline-flex items-center gap-1.5 hover:border-[#D9B44A] hover:text-[#E2C15A] transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{locale === "bn" ? "সাইন আউট" : "Sign Out"}</span>
          </button>
        </div>
      </div>

      {/* Overlapping Avatar + Identity */}
      <div className="px-5 sm:px-7 pb-6">
        <div className="-mt-12 sm:-mt-14 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <AvatarUploader
              currentAvatarUrl={user.avatar_url}
              initials={getInitials(user.full_name)}
              locale={locale}
              onSaveAvatar={onSaveAvatar}
            />

            <div className="space-y-1 pt-1 sm:pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[20px] sm:text-[24px] font-bold text-[#122536] leading-tight">
                  {user.full_name}
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-[#BDD0DE] border border-[#A9BFD0] text-[11px] font-semibold text-[#122536]">
                  {isGoogle ? (
                    <CheckCircle2 className="h-3 w-3 text-[#15803D]" aria-hidden="true" />
                  ) : (
                    <ShieldCheck className="h-3 w-3 text-[#C45C26]" aria-hidden="true" />
                  )}
                  <span>
                    {isGoogle
                      ? locale === "bn"
                        ? "Google অ্যাকাউন্ট"
                        : "Google Account"
                      : locale === "bn"
                      ? "সদস্য"
                      : "Member"}
                  </span>
                </span>
              </div>

              <p className="text-[12.5px] text-[#3F5364] flex flex-wrap items-center gap-x-3 gap-y-1">
                {(user.mobile || user.email) && (
                  <span className="tabular-nums font-medium text-[#122536]">
                    {user.mobile || user.email}
                  </span>
                )}
                <span>
                  {locale === "bn"
                    ? `সদস্য: ${memberSince}`
                    : `Member since ${memberSince}`}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* 4 Compact KPI Stat Tiles */}
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.key}
                className="border border-[#A9BFD0] bg-[#D6E3EC] rounded-[2px] px-3.5 py-2.5 flex items-center gap-3"
              >
                <span className="h-8 w-8 rounded-[2px] bg-[#BDD0DE] text-[#122536] inline-flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] text-[#3F5364] truncate">
                    {kpi.label}
                  </p>
                  <p className="text-[14px] font-bold text-[#122536] tabular-nums truncate">
                    {kpi.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
