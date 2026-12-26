"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Package,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import type { Order, Product } from "@/types";
import { api, type UserProfile } from "@/lib/api";
import { SEED_PRODUCTS } from "@/lib/mock-data";
import { useStore } from "@/context/StoreProvider";
import { ProfileHeader } from "./ProfileHeader";
import { ProfileOverviewTab } from "./ProfileOverviewTab";
import { ProfileInfoTab } from "./ProfileInfoTab";
import { ProfileOrdersTab } from "./ProfileOrdersTab";
import { ProfileWishlistTab } from "./ProfileWishlistTab";
import { ProfileSecurityTab } from "./ProfileSecurityTab";
import type { ProfileTabId } from "./types";

interface ProfileShellProps {
  user: UserProfile;
}

export function ProfileShell({ user }: ProfileShellProps) {
  const { locale, authToken, wishlistCount, updateProfile, logout } = useStore();
  const [activeTab, setActiveTab] = useState<ProfileTabId>("overview");
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);

  useEffect(() => {
    let cancelled = false;
    setOrdersLoading(true);
    api
      .getMyOrders(authToken || undefined, user.mobile || undefined)
      .then((list) => {
        if (!cancelled) setOrders(list);
      })
      .catch(() => {
        if (!cancelled) setOrders([]);
      })
      .finally(() => {
        if (!cancelled) setOrdersLoading(false);
      });

    api
      .getProducts()
      .then((res) => {
        if (!cancelled && res.items.length > 0) setProducts(res.items);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [authToken, user.mobile]);

  const handleSaveAvatar = async (avatarUrl: string | null) => {
    await updateProfile({ avatar_url: avatarUrl });
  };

  const handleSaveInfo = async (patch: Partial<UserProfile>) => {
    await updateProfile(patch);
  };

  const handleUpdatePassword = async (password: string) => {
    await updateProfile({ password });
  };

  const navItems: {
    id: ProfileTabId;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    bn: string;
    en: string;
  }[] = [
    { id: "overview", icon: LayoutDashboard, bn: "ওভারভিউ", en: "Overview" },
    { id: "info", icon: UserIcon, bn: "অ্যাকাউন্ট তথ্য", en: "Account Info" },
    { id: "orders", icon: Package, bn: "আমার অর্ডার", en: "My Orders" },
    { id: "wishlist", icon: Heart, bn: "উইশলিস্ট", en: "Wishlist" },
    { id: "messages", icon: MessageSquare, bn: "মেসেজ", en: "Messages" },
    { id: "security", icon: ShieldCheck, bn: "নিরাপত্তা", en: "Security" },
  ];

  return (
    <div className="mx-auto max-w-[1160px] px-3 sm:px-6 py-6 sm:py-10 space-y-6">
      <ProfileHeader
        user={user}
        locale={locale}
        orders={orders}
        wishlistCount={wishlistCount}
        onSaveAvatar={handleSaveAvatar}
        onLogout={logout}
      />

      {/* Mobile Horizontally Scrollable Tab Strip */}
      <div
        role="tablist"
        aria-label={locale === "bn" ? "প্রোফাইল নেভিগেশন" : "Profile navigation"}
        className="lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
      >
        {navItems.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 h-9 px-3.5 rounded-[2px] border text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
                active
                  ? "bg-[#16221F] text-[#F5F1EA] border-[#16221F]"
                  : "bg-[#FFFFFF] text-[#16221F] border-[#D8CEBD] hover:border-[#16221F]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{locale === "bn" ? tab.bn : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* Desktop Sidebar + Main Tab Content */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <aside className="hidden lg:block w-[240px] shrink-0 bg-[#FFFFFF] border border-[#D8CEBD] rounded-[2px] p-2 space-y-1">
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full h-10 px-3.5 rounded-[2px] text-[13px] font-semibold flex items-center gap-2.5 transition-colors ${
                  active
                    ? "bg-[#16221F] text-[#F5F1EA]"
                    : "text-[#16221F] hover:bg-[#FFF3E6]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-[#217C76]" : "text-[#574D43]"
                  }`}
                  strokeWidth={1.6}
                />
                <span>{locale === "bn" ? tab.bn : tab.en}</span>
              </button>
            );
          })}
        </aside>

        <div className="flex-1 min-w-0 w-full">
          {activeTab === "overview" && (
            <ProfileOverviewTab
              user={user}
              locale={locale}
              orders={orders}
              ordersLoading={ordersLoading}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === "info" && (
            <ProfileInfoTab
              user={user}
              locale={locale}
              onSaveProfile={handleSaveInfo}
            />
          )}

          {activeTab === "orders" && (
            <ProfileOrdersTab
              locale={locale}
              orders={orders}
              ordersLoading={ordersLoading}
              products={products}
            />
          )}

          {activeTab === "wishlist" && (
            <ProfileWishlistTab locale={locale} products={products} />
          )}

          {activeTab === "messages" && (
            <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-[2px] p-6 space-y-4">
              <div className="border-b border-[#D8CEBD] pb-3 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#0F4C4B]" />
                <h2 className="text-[16px] font-bold text-[#16221F]">
                  {locale === "bn"
                    ? "ইন-অ্যাপ সাপোর্ট মেসেজ"
                    : "In-App Support Messages"}
                </h2>
              </div>
              <p className="text-[13.5px] text-[#574D43] leading-relaxed">
                {locale === "bn"
                  ? "অর্ডার পরিবর্তন, সাইজ পরামর্শ অথবা ডেলিভারি সংক্রান্ত যেকোনো প্রশ্নে সরাসরি আমাদের সাপোর্ট ডেস্কের সাথে কথা বলুন।"
                  : "Message our support desk directly for order inquiries, sizing guidance, or exchange requests."}
              </p>
              <Link
                href="/messages"
                className="inline-flex items-center gap-2 h-10 px-5 bg-[#16221F] text-[#F5F1EA] text-[13px] font-semibold rounded-[2px] hover:bg-[#0F4C4B] transition-colors"
              >
                <span>
                  {locale === "bn" ? "মেসেজ ইনবক্স খুলুন" : "Open Direct Messages"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {activeTab === "security" && (
            <ProfileSecurityTab
              user={user}
              locale={locale}
              onUpdatePassword={handleUpdatePassword}
              onLogout={logout}
            />
          )}
        </div>
      </div>
    </div>
  );
}
