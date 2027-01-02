"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  BellOff,
  CheckCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { adminApi, getAdminToken, onAdminUnauthorized } from "@/lib/adminApi";
import {
  getAlertsEnabled,
  getLastSeenOrderAt,
  playOrderAlertChime,
  sendBrowserOrderNotification,
  setAlertsEnabled as persistAlertsEnabled,
  setLastSeenOrderAt,
} from "@/lib/adminAlerts";
import type { AdminOrder, AdminUser } from "@/types/admin";
import { useStore } from "@/context/StoreProvider";
import { AdminLogin } from "./AdminLogin";
import { AdminOverviewTab } from "./AdminOverviewTab";
import { AdminOrdersTab } from "./AdminOrdersTab";
import { AdminProductsTab } from "./AdminProductsTab";
import { AdminCustomersTab } from "./AdminCustomersTab";
import { AdminSettingsTab } from "./AdminSettingsTab";

export type AdminSection =
  | "overview"
  | "orders"
  | "products"
  | "customers"
  | "settings";

const ORDER_POLL_INTERVAL_MS = 15_000;

export function AdminShell() {
  const { locale, setLocale } = useStore();
  const isEn = locale === "en";

  const [clientReady, setClientReady] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [sessionMessage, setSessionMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminSection>("overview");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [lowStockCount, setLowStockCount] = useState(0);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);

  // Live order polling & notification state
  const [unreadNewOrders, setUnreadNewOrders] = useState(0);
  const [recentBellOrders, setRecentBellOrders] = useState<AdminOrder[]>([]);
  const [bellDropdownOpen, setBellDropdownOpen] = useState(false);
  const [bannerOrder, setBannerOrder] = useState<AdminOrder | null>(null);
  const [bannerExtraCount, setBannerExtraCount] = useState(0);
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [inspectOrderId, setInspectOrderId] = useState<string | null>(null);
  const [liveOrdersVersion, setLiveOrdersVersion] = useState(0);

  const bellMenuRef = useRef<HTMLDivElement | null>(null);
  const knownOrderIdsRef = useRef<Set<string>>(new Set());
  const latestOrderTimestampRef = useRef<string | null>(null);
  const initializedPollRef = useRef(false);
  const alertsEnabledRef = useRef(false);
  const localeRef = useRef(locale);

  useEffect(() => {
    alertsEnabledRef.current = alertsEnabled;
  }, [alertsEnabled]);

  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  useEffect(() => {
    setClientReady(true);
    setAlertsEnabled(getAlertsEnabled());
  }, []);

  // Close bell dropdown on outside click
  useEffect(() => {
    if (!bellDropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (bellMenuRef.current && !bellMenuRef.current.contains(e.target as Node)) {
        setBellDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [bellDropdownOpen]);

  const refreshAdminProfile = useCallback(async () => {
    try {
      const res = await adminApi.getMe();
      setAdminUser(res.admin);
    } catch {
      // ignore
    }
  }, []);

  const refreshBadges = useCallback(async () => {
    try {
      const ov = await adminApi.getOverview();
      setLowStockCount(ov.low_stock_count || 0);
      const pending =
        typeof ov.pending_orders === "number"
          ? ov.pending_orders
          : (ov.order_counts_by_status?.new || 0) +
            (ov.order_counts_by_status?.pending || 0);
      setPendingOrdersCount(pending);
    } catch {
      // ignore badge fetch errors
    }
  }, []);

  const pollLatestOrders = useCallback(
    async (isInitial = false) => {
      try {
        const res = await adminApi.getOrders({ page: 1, limit: 15 });
        const items = res.items || [];
        setRecentBellOrders(items.slice(0, 6));

        if (items.length === 0) {
          initializedPollRef.current = true;
          return;
        }

        const newest = items[0];
        latestOrderTimestampRef.current = newest.created_at;

        const storedLastSeen = getLastSeenOrderAt();
        if (storedLastSeen !== null) {
          const unseen = items.filter(
            (o) => Date.parse(o.created_at) > storedLastSeen
          );
          setUnreadNewOrders(unseen.length);
          if (isInitial && unseen.length > 0) {
            setBannerOrder(unseen[0]);
            setBannerExtraCount(Math.max(0, unseen.length - 1));
          }
        } else {
          const pendingNew = items.filter(
            (o) => o.status === "new" || o.status === "pending"
          );
          setUnreadNewOrders(pendingNew.length);
          setLastSeenOrderAt(newest.created_at);
        }

        if (!initializedPollRef.current) {
          items.forEach((o) => knownOrderIdsRef.current.add(o.id));
          initializedPollRef.current = true;
          return;
        }

        const newlyArrived = items.filter(
          (o) => !knownOrderIdsRef.current.has(o.id)
        );
        items.forEach((o) => knownOrderIdsRef.current.add(o.id));

        if (newlyArrived.length > 0) {
          const topNew = newlyArrived[0];
          setBannerOrder(topNew);
          setBannerExtraCount(Math.max(0, newlyArrived.length - 1));
          setLiveOrdersVersion((v) => v + 1);
          refreshBadges();

          if (alertsEnabledRef.current) {
            playOrderAlertChime();
            sendBrowserOrderNotification(topNew, localeRef.current);
          }
        }
      } catch {
        // ignore transient poll failures
      }
    },
    [refreshBadges]
  );

  const markOrdersSeen = useCallback(() => {
    const marker = latestOrderTimestampRef.current || new Date().toISOString();
    setLastSeenOrderAt(marker);
    setUnreadNewOrders(0);
    setBannerOrder(null);
    setBannerExtraCount(0);
  }, []);

  const handleToggleAlerts = async () => {
    if (alertsEnabled) {
      setAlertsEnabled(false);
      persistAlertsEnabled(false);
      return;
    }

    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      try {
        await Notification.requestPermission();
      } catch {
        // ignore permission prompt error
      }
    }

    setAlertsEnabled(true);
    persistAlertsEnabled(true);
    playOrderAlertChime();
  };

  useEffect(() => {
    const unsubscribe = onAdminUnauthorized(() => {
      setAdminUser(null);
      setSessionMessage(
        isEn
          ? "Your admin session expired. Please sign in again."
          : "আপনার অ্যাডমিন সেশন শেষ হয়েছে। আবার সাইন ইন করুন।"
      );
    });
    return unsubscribe;
  }, [isEn]);

  useEffect(() => {
    let mounted = true;
    const token = getAdminToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    adminApi
      .getMe()
      .then((res) => {
        if (!mounted) return;
        setAdminUser(res.admin);
        setSessionMessage(null);
      })
      .catch(() => {
        if (!mounted) return;
        adminApi.logout();
        setAdminUser(null);
      })
      .finally(() => {
        if (mounted) setCheckingAuth(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!adminUser) {
      initializedPollRef.current = false;
      knownOrderIdsRef.current.clear();
      return;
    }

    refreshBadges();
    pollLatestOrders(true);

    let timerId: number | null = null;

    const startPolling = () => {
      if (timerId !== null) window.clearInterval(timerId);
      timerId = window.setInterval(() => {
        if (document.visibilityState === "visible") {
          pollLatestOrders(false);
        }
      }, ORDER_POLL_INTERVAL_MS);
    };

    const stopPolling = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        stopPolling();
      } else {
        pollLatestOrders(false);
        startPolling();
      }
    };

    const handleFocus = () => {
      if (document.visibilityState === "visible") {
        pollLatestOrders(false);
      }
    };

    if (document.visibilityState === "visible") {
      startPolling();
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);

    return () => {
      stopPolling();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, [adminUser, refreshBadges, pollLatestOrders]);

  const handleLogout = () => {
    adminApi.logout();
    setAdminUser(null);
    setSessionMessage(null);
    setMobileDrawerOpen(false);
    setBellDropdownOpen(false);
    setBannerOrder(null);
    setUnreadNewOrders(0);
  };

  const handleJumpToOrder = (orderId: string) => {
    setActiveTab("orders");
    setInspectOrderId(orderId);
    setBellDropdownOpen(false);
    markOrdersSeen();
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#FFFBF4] flex items-center justify-center p-6">
        <div
          suppressHydrationWarning
          className="bg-[#FFFFFF] border border-[#D8CEBD] px-6 py-4 rounded-md text-[14.5px] font-medium text-[#525E5A]"
        >
          {clientReady && isEn
            ? "Verifying admin session..."
            : "অ্যাডমিন সেশন যাচাই করা হচ্ছে..."}
        </div>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <AdminLogin
        sessionMessage={sessionMessage}
        onSuccess={(admin) => {
          setAdminUser(admin);
          setSessionMessage(null);
          setActiveTab("overview");
        }}
      />
    );
  }

  const ordersBadgeCount = Math.max(unreadNewOrders, pendingOrdersCount);

  // Strictly 5 streamlined operational tabs (zero AI-slop clutter tabs)
  const navItems: Array<{
    id: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    badge?: number;
    badgeTone?: "teal" | "warning";
  }> = [
    {
      id: "overview",
      label: isEn ? "Overview" : "ওভারভিউ",
      icon: LayoutDashboard,
    },
    {
      id: "orders",
      label: isEn ? "Orders" : "অর্ডার ও লেনদেন",
      icon: ShoppingBag,
      badge: ordersBadgeCount > 0 ? ordersBadgeCount : undefined,
      badgeTone: unreadNewOrders > 0 ? "warning" : "teal",
    },
    {
      id: "products",
      label: isEn ? "Products" : "পণ্য ও ইনভেন্টরি",
      icon: Package,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
      badgeTone: "warning",
    },
    {
      id: "customers",
      label: isEn ? "Customers CRM" : "কাস্টমার CRM",
      icon: Users,
    },
    {
      id: "settings",
      label: isEn ? "Settings & Security" : "সেটিংস ও সিকিউরিটি",
      icon: ShieldCheck,
    },
  ];

  const activeNav = navItems.find((n) => n.id === activeTab);
  const isOwner = adminUser.role === "OWNER";

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#16221F] text-[#F5F1E8]">
      <div className="px-5 py-4 min-h-[64px] border-b border-[#243631] flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9CC7C5]">
            One Point Plus · HQ
          </p>
          <p
            className={`text-[18px] font-semibold tracking-[-0.015em] text-[#F5F1E8] truncate mt-0.5 ${
              isEn ? "font-editorial-promo" : "leading-snug"
            }`}
          >
            {isEn ? "Operations Console" : "অপারেশনস কনসোল"}
          </p>
        </div>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label={isEn ? "Close navigation" : "মেনু বন্ধ করুন"}
            className="h-10 w-10 flex items-center justify-center rounded text-[#F5F1E8]/80 hover:text-[#F5F1E8] hover:bg-[#243631]"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        )}
      </div>

      <nav
        aria-label={isEn ? "Admin navigation" : "অ্যাডমিন মেনু"}
        data-admin-sidebar-nav="true"
        className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-admin-tab={item.id}
              onClick={() => {
                setActiveTab(item.id);
                if (isMobile) setMobileDrawerOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded text-[15px] font-medium transition-colors text-left border-l-[3px] active:scale-[0.99] ${
                active
                  ? "bg-[#0F4C4B] text-[#FFFFFF] border-[#9CC7C5]"
                  : "text-[#F5F1E8]/85 hover:text-[#FFFFFF] hover:bg-[#20322D] border-transparent"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    active ? "text-[#FFFFFF]" : "text-[#9CC7C5]/85"
                  }`}
                  strokeWidth={1.75}
                />
                <span className="truncate leading-snug">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`px-2 py-0.5 text-[12px] font-semibold rounded tabular-nums shrink-0 ${
                    item.badgeTone === "warning"
                      ? "bg-[#B54708] text-[#FFFFFF]"
                      : "bg-[#243631] text-[#F5F1E8]"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#243631] space-y-3">
        <div className="bg-[#1D2D29] border border-[#2C423B] rounded px-3.5 py-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[14px] font-semibold text-[#F5F1E8] truncate">
              {adminUser.display_name || adminUser.username}
            </span>
            <span
              data-admin-role-badge="true"
              className={`px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider rounded shrink-0 ${
                isOwner
                  ? "bg-[#0F4C4B] text-[#F5F1E8]"
                  : "bg-[#FEF0C7] text-[#16221F]"
              }`}
            >
              {adminUser.role || "OWNER"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 mt-1.5">
            <p className="text-[13px] text-[#F5F1E8]/75 truncate">
              {adminUser.username}
            </p>
            <span
              className="inline-flex items-center gap-1 text-[11.5px] font-semibold shrink-0"
              title={
                adminUser.two_factor_enabled
                  ? "2FA Active"
                  : "2FA Not Configured"
              }
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  adminUser.two_factor_enabled ? "bg-[#34D399]" : "bg-[#FBBF24]"
                }`}
              />
              <span className="text-[#F5F1E8]/80">
                {adminUser.two_factor_enabled ? "2FA" : "No 2FA"}
              </span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="flex-1 min-h-[40px] px-3 flex items-center justify-center gap-1.5 border border-[#F5F1E8]/25 hover:border-[#F5F1E8]/50 rounded text-[13.5px] font-medium text-[#F5F1E8]/90 hover:text-[#FFFFFF]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isEn ? "Store" : "স্টোর"}</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex-1 min-h-[40px] px-3 flex items-center justify-center gap-1.5 bg-[#B42318] hover:bg-[#912018] rounded text-[13.5px] font-semibold text-[#FFFFFF] transition-colors active:scale-[0.98]"
          >
            <LogOut className="h-4 w-4" />
            <span>{isEn ? "Log Out" : "লগ আউট"}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div
      data-admin-console-shell="true"
      className="min-h-screen bg-[#FFFBF4] text-[#16221F] flex overflow-x-clip"
    >
      {/* Desktop Fixed Pine Sidebar */}
      <aside className="hidden lg:block w-[256px] shrink-0 border-r border-[#D8CEBD] print:hidden">
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden flex print:hidden">
          <div
            className="fixed inset-0 bg-[#16221F]/60"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative w-[272px] max-w-[85vw] h-full z-10 shadow-[0_12px_32px_rgba(22,34,31,0.18)]">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}

      {/* Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Persistent Top Command Bar */}
        <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b border-[#D8CEBD] px-3 sm:px-6 min-h-[64px] py-2.5 flex items-center justify-between gap-2 print:hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label={isEn ? "Open navigation" : "মেনু খুলুন"}
              className="lg:hidden h-10 w-10 shrink-0 flex items-center justify-center border border-[#D8CEBD] rounded text-[#16221F] hover:bg-[#FFFBF4]"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>
            <h1
              className={`text-2xl sm:text-[26px] font-semibold tracking-[-0.015em] text-[#16221F] truncate ${
                isEn ? "font-editorial-promo" : "leading-snug"
              }`}
            >
              {activeNav?.label}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Unread Orders Bell + Dropdown */}
            <div className="relative" ref={bellMenuRef}>
              <button
                type="button"
                data-admin-new-orders-badge="true"
                onClick={() => setBellDropdownOpen((prev) => !prev)}
                className={`min-h-[40px] px-3 inline-flex items-center gap-1.5 rounded border text-[13.5px] font-semibold tabular-nums transition-colors ${
                  unreadNewOrders > 0
                    ? "bg-[#0F4C4B] border-[#0F4C4B] text-[#FFFFFF] hover:bg-[#0B3A39]"
                    : "bg-[#FFFBF4] border-[#D8CEBD] text-[#16221F] hover:border-[#16221F]"
                }`}
              >
                <Bell className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span className="hidden md:inline">
                  {isEn
                    ? `New Orders (${unreadNewOrders})`
                    : `নতুন অর্ডার (${unreadNewOrders})`}
                </span>
                <span className="md:hidden">{unreadNewOrders}</span>
              </button>

              {bellDropdownOpen && (
                <div className="absolute right-0 mt-2 w-[310px] sm:w-[360px] bg-[#FFFFFF] border border-[#D8CEBD] rounded-md shadow-[0_12px_32px_rgba(22,34,31,0.12)] z-50 overflow-hidden">
                  <div className="px-4 py-3 bg-[#FFFBF4] border-b border-[#D8CEBD] flex items-center justify-between">
                    <span className="text-[14px] font-semibold text-[#16221F]">
                      {isEn ? "Recent Orders" : "সাম্প্রতিক অর্ডার"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        markOrdersSeen();
                        setBellDropdownOpen(false);
                      }}
                      className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#0F4C4B] hover:underline"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      <span>{isEn ? "Mark seen" : "দেখা হয়েছে"}</span>
                    </button>
                  </div>

                  <div className="max-h-[300px] overflow-y-auto divide-y divide-[#D8CEBD]">
                    {recentBellOrders.length === 0 ? (
                      <p className="p-4 text-[13.5px] text-[#525E5A] text-center">
                        {isEn ? "No recent orders." : "কোনো সাম্প্রতিক অর্ডার নেই।"}
                      </p>
                    ) : (
                      recentBellOrders.map((o) => (
                        <button
                          key={o.id}
                          type="button"
                          onClick={() => handleJumpToOrder(o.id)}
                          className="w-full text-left px-4 py-3 hover:bg-[#FFFBF4] transition-colors flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-[14.5px] font-semibold text-[#16221F] tabular-nums">
                              {o.order_code}{" "}
                              <span className="font-normal text-[#525E5A]">
                                · {o.customer_name}
                              </span>
                            </p>
                            <p className="text-[13px] text-[#525E5A] truncate leading-relaxed">
                              {o.district} · {o.mobile}
                            </p>
                          </div>
                          <span className="text-[14.5px] font-semibold text-[#0F4C4B] tabular-nums shrink-0">
                            ৳{o.total_tk.toLocaleString()}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Alert Sound Toggle */}
            <button
              type="button"
              data-admin-alert-toggle="true"
              aria-pressed={alertsEnabled}
              onClick={handleToggleAlerts}
              title={
                isEn
                  ? "Toggle order alert sound & notification"
                  : "অর্ডার সাউন্ড অ্যালার্ট চালু/বন্ধ"
              }
              className={`min-h-[40px] w-10 sm:w-auto sm:px-3 inline-flex items-center justify-center gap-1.5 rounded border text-[13.5px] font-medium transition-colors ${
                alertsEnabled
                  ? "bg-[#16221F] border-[#16221F] text-[#FFFFFF]"
                  : "bg-[#FFFFFF] border-[#D8CEBD] text-[#525E5A] hover:border-[#16221F] hover:text-[#16221F]"
              }`}
            >
              {alertsEnabled ? (
                <Bell className="h-4 w-4 text-[#9CC7C5]" strokeWidth={1.75} />
              ) : (
                <BellOff className="h-4 w-4" strokeWidth={1.75} />
              )}
              <span className="hidden xl:inline">
                {alertsEnabled
                  ? isEn
                    ? "Sound On"
                    : "সাউন্ড চালু"
                  : isEn
                    ? "Sound Off"
                    : "সাউন্ড বন্ধ"}
              </span>
            </button>

            {/* BN / EN Toggle */}
            <div className="inline-flex items-center border border-[#D8CEBD] bg-[#FFFBF4] rounded p-0.5 text-[13px] font-semibold">
              <button
                type="button"
                onClick={() => setLocale("bn")}
                className={`h-8 px-2.5 rounded transition-colors ${
                  locale === "bn"
                    ? "bg-[#16221F] text-[#FFFFFF]"
                    : "text-[#525E5A] hover:text-[#16221F]"
                }`}
              >
                বাং
              </button>
              <button
                type="button"
                onClick={() => setLocale("en")}
                className={`h-8 px-2.5 rounded transition-colors ${
                  locale === "en"
                    ? "bg-[#16221F] text-[#FFFFFF]"
                    : "text-[#525E5A] hover:text-[#16221F]"
                }`}
              >
                EN
              </button>
            </div>

            {/* Always-Visible Top-Right Logout Button */}
            <button
              type="button"
              data-admin-top-logout="true"
              onClick={handleLogout}
              className="min-h-[40px] px-3 sm:px-3.5 inline-flex items-center gap-1.5 rounded border border-[#16221F] bg-[#FFFFFF] text-[#16221F] hover:bg-[#B42318] hover:border-[#B42318] hover:text-[#FFFFFF] text-[13.5px] font-semibold transition-colors shrink-0 active:scale-[0.98]"
            >
              <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>{isEn ? "Log Out" : "লগ আউট"}</span>
            </button>
          </div>
        </header>

        {/* Dismissible Live New-Order Banner */}
        {bannerOrder && (
          <div
            role="status"
            data-admin-new-order-banner="true"
            className="bg-[#0F4C4B] text-[#FFFFFF] border-b border-[#16221F] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 print:hidden"
          >
            <div className="flex items-center gap-2 text-[14px] font-medium min-w-0">
              <Bell className="h-4 w-4 text-[#9CC7C5] shrink-0" />
              <p className="truncate tabular-nums">
                {isEn
                  ? `New order: ${bannerOrder.order_code} — ${bannerOrder.customer_name} (৳${bannerOrder.total_tk.toLocaleString()})`
                  : `নতুন অর্ডার: ${bannerOrder.order_code} — ${bannerOrder.customer_name} (৳${bannerOrder.total_tk.toLocaleString()})`}
                {bannerExtraCount > 0
                  ? isEn
                    ? ` +${bannerExtraCount} more`
                    : ` এবং আরও ${bannerExtraCount}টি`
                  : ""}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleJumpToOrder(bannerOrder.id)}
                className="h-8 px-3.5 bg-[#FFFFFF] hover:bg-[#FFFBF4] text-[#16221F] rounded text-[13px] font-semibold transition-colors"
              >
                {isEn ? "Inspect" : "দেখুন"}
              </button>
              <button
                type="button"
                onClick={markOrdersSeen}
                aria-label={isEn ? "Dismiss alert" : "বন্ধ করুন"}
                className="h-8 w-8 inline-flex items-center justify-center rounded text-[#FFFFFF]/85 hover:text-[#FFFFFF] hover:bg-[#16221F]/40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Active Tab Viewport */}
        <div className="flex-1 p-4 sm:p-6 max-w-[1360px] w-full mx-auto">
          {activeTab === "overview" && (
            <AdminOverviewTab
              onNavigate={(tab) => setActiveTab(tab)}
              onInspectOrder={handleJumpToOrder}
              onBadgesRefresh={refreshBadges}
            />
          )}
          {activeTab === "orders" && (
            <AdminOrdersTab
              onRefreshStats={refreshBadges}
              initialInspectOrderId={inspectOrderId}
              onClearInspectOrder={() => setInspectOrderId(null)}
              unreadOrdersCount={unreadNewOrders}
              onMarkOrdersSeen={markOrdersSeen}
              liveOrdersVersion={liveOrdersVersion}
            />
          )}
          {activeTab === "products" && (
            <AdminProductsTab
              onRefreshStats={refreshBadges}
              isOwner={isOwner}
            />
          )}
          {activeTab === "customers" && <AdminCustomersTab />}
          {activeTab === "settings" && (
            <AdminSettingsTab
              adminUser={adminUser}
              onAdminUserRefresh={refreshAdminProfile}
            />
          )}
        </div>
      </div>
    </div>
  );
}
