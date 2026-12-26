"use client";

import React from "react";
import {
  CheckCircle2,
  LogOut,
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
  onSaveAvatar,
  onLogout,
}: ProfileHeaderProps) {
  const isGoogle = user.provider === "google";

  const memberSince = user.created_at
    ? new Date(user.created_at).toLocaleDateString(
        locale === "bn" ? "bn-BD" : "en-US",
        { month: "short", year: "numeric" }
      )
    : "2026";

  return (
    <section className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-[2px] overflow-hidden">
      {/* Heritage Cover Banner */}
      <div className="relative h-[120px] sm:h-[136px] bg-[#16221F] overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(217,180,74,0.18),transparent_55%),linear-gradient(120deg,#16221F_0%,#1F302B_55%,#131E1B_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-[#0F4C4B]/20 via-[#0F4C4B] to-[#0F4C4B]/20"
        />
        <div className="relative z-10 h-full px-5 sm:px-7 py-4 flex items-start justify-between">
          <span className="font-brand text-[10.5px] uppercase tracking-[0.2em] text-[#0F4C4B]/90 font-semibold">
            One Point Plus · Member Account
          </span>
          <button
            type="button"
            onClick={onLogout}
            className="h-8 px-3 rounded-[2px] border border-[#F5F1EA]/25 bg-[#16221F]/70 text-[#F5F1EA] text-[12px] font-semibold inline-flex items-center gap-1.5 hover:border-[#0F4C4B] hover:text-[#217C76] transition-colors"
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
                <h1 className="text-[20px] sm:text-[24px] font-bold text-[#16221F] leading-tight">
                  {user.full_name}
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-[#FFF3E6] border border-[#D8CEBD] text-[11px] font-semibold text-[#16221F]">
                  {isGoogle ? (
                    <CheckCircle2 className="h-3 w-3 text-[#15803D]" aria-hidden="true" />
                  ) : (
                    <ShieldCheck className="h-3 w-3 text-[#0F4C4B]" aria-hidden="true" />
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

              <p className="text-[12.5px] text-[#574D43] flex flex-wrap items-center gap-x-3 gap-y-1">
                {(user.mobile || user.email) && (
                  <span className="tabular-nums font-medium text-[#16221F]">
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
      </div>
    </section>
  );
}
