"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  Bell,
  BellOff,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Settings,
  ShoppingBag,
  ShoppingCart,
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
import { AdminCartsTab } from "./AdminCartsTab";
import { AdminMessagesTab } from "./AdminMessagesTab";
import { AdminLogsTab } from "./AdminLogsTab";
import { AdminSettingsTab } from "./AdminSettingsTab";

export type AdminSection =
  | "overview"
  | "orders"
  | "products"
  | "customers"
  | "carts"
  | "messages"
  | "logs"
  | "settings";

const ORDER_POLL_INTERVAL_MS = 15_000;

export function AdminShell() {
  const { locale, setLocale } = useStore();
  const isEn = locale === "en";

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [sessionMessage, setSessionMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminSection>("overview");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [unreadMessages, setUnreadMessages] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [newOrdersCount, setNewOrdersCount] = useState(0);

  // Live order polling & notification state
  const [unreadNewOrders, setUnreadNewOrders] = useState(0);
  const [bannerOrder, setBannerOrder] = useState<AdminOrder | null>(null);
  const [bannerExtraCount, setBannerExtraCount] = useState(0);
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [inspectOrderId, setInspectOrderId] = useState<string | null>(null);
  const [liveOrdersVersion, setLiveOrdersVersion] = useState(0);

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
    setAlertsEnabled(getAlertsEnabled());
  }, []);

  const refreshBadges = useCallback(async () => {
    try {
      const ov = await adminApi.getOverview();
      setUnreadMessages(ov.unread_open_messages || 0);
      setLowStockCount(ov.low_stock_count || 0);
      setNewOrdersCount(
        (ov.order_counts_by_status?.new || 0) +
          (ov.order_counts_by_status?.pending || 0)
      );
    } catch {
      // ignore badge fetch errors
    }
  }, []);

  const pollLatestOrders = useCallback(
    async (isInitial = false) => {
      try {
        const res = await adminApi.getOrders({ page: 1, limit: 20 });
        const items = res.items || [];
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
          // First time in this browser: highlight pending/new orders in badge without noisy audio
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
    setBannerOrder(null);
    setUnreadNewOrders(0);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-[calc(100vh-104px)] bg-[#FAF7F2] flex items-center justify-center p-6">
        <div className="bg-[#FFFDF9] border border-[#DFD8CA] px-6 py-4 rounded-[2px] text-[13px] font-medium text-[#555C56]">
          {isEn ? "Verifying admin session..." : "অ্যাডমিন সেশন যাচাই করা হচ্ছে..."}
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

  const ordersBadgeCount = Math.max(unreadNewOrders, newOrdersCount);

  const navItems: Array<{
    id: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    badgeTone?: "gold" | "alert";
  }> = [
    {
      id: "overview",
      label: isEn ? "Overview" : "ওভারভিউ",
      icon: LayoutDashboard,
    },
    {
      id: "orders",
      label: isEn ? "Orders & Transactions" : "অর্ডার ও লেনদেন",
      icon: ShoppingBag,
      badge: ordersBadgeCount > 0 ? ordersBadgeCount : undefined,
      badgeTone: unreadNewOrders > 0 ? "alert" : "gold",
    },
    {
      id: "products",
      label: isEn ? "Products & Inventory" : "পণ্য ও ইনভেন্টরি",
      icon: Package,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
      badgeTone: "alert",
    },
    {
      id: "customers",
      label: isEn ? "Customers CRM" : "কাস্টমার CRM",
      icon: Users,
    },
    {
      id: "carts",
      label: isEn ? "Live & Abandoned Carts" : "লাইভ ও পরিত্যক্ত কার্ট",
      icon: ShoppingCart,
    },
    {
      id: "messages",
      label: isEn ? "Messages" : "গ্রাহক বার্তা",
      icon: MessageSquare,
      badge: unreadMessages > 0 ? unreadMessages : undefined,
      badgeTone: "alert",
    },
    {
      id: "logs",
      label: isEn ? "Logs & Growth" : "লগ ও গ্রোথ",
      icon: Activity,
    },
    {
      id: "settings",
      label: isEn ? "Settings" : "সেটিংস",
      icon: Settings,
    },
  ];

  const activeNav = navItems.find((n) => n.id === activeTab);

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#16221F] text-[#FAF7F2]">
      <div className="px-5 py-5 border-b border-[#23342E] flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D9B44A]">
            One Point Plus
          </p>
          <p className="text-[15px] font-bold tracking-tight text-[#FAF7F2] mt-0.5">
            {isEn ? "Operations Console" : "অপারেশনস কনসোল"}
          </p>
        </div>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label={isEn ? "Close navigation" : "মেনু বন্ধ করুন"}
            className="h-8 w-8 flex items-center justify-center rounded-[2px] text-[#FAF7F2]/80 hover:text-[#FAF7F2] hover:bg-[#23342E]"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav
        className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
        data-lenis-prevent
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                if (isMobile) setMobileDrawerOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-[2px] text-[13px] font-medium transition-colors text-left ${
                active
                  ? "bg-[#23342E] text-[#FAF7F2] border-l-2 border-[#D9B44A]"
                  : "text-[#FAF7F2]/75 hover:text-[#FAF7F2] hover:bg-[#23342E]/60 border-l-2 border-transparent"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-[#D9B44A]" : "text-[#FAF7F2]/70"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.5 text-[10px] font-bold rounded-[2px] tabular-nums shrink-0 ${
                    item.badgeTone === "alert"
                      ? "bg-[#8B3A2B] text-[#FAF7F2]"
                      : "bg-[#D9B44A] text-[#16221F]"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#23342E] space-y-3">
        <div className="bg-[#23342E]/80 border border-[#D9B44A]/25 rounded-[2px] px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-[#FAF7F2] truncate">
              {adminUser.display_name || adminUser.username}
            </span>
            <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-[#D9B44A] text-[#16221F] rounded-[2px] shrink-0">
              {adminUser.role || "OWNER"}
            </span>
          </div>
          <p className="text-[11px] text-[#FAF7F2]/65 mt-0.5 truncate">
            {adminUser.username}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="flex-1 h-9 px-2.5 flex items-center justify-center gap-1.5 border border-[#FAF7F2]/20 hover:border-[#FAF7F2]/40 rounded-[2px] text-[12px] font-medium text-[#FAF7F2]/85 hover:text-[#FAF7F2]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{isEn ? "Store" : "স্টোর"}</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex-1 h-9 px-2.5 flex items-center justify-center gap-1.5 bg-[#8B3A2B] hover:bg-[#6E2C20] rounded-[2px] text-[12px] font-semibold text-[#FAF7F2]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{isEn ? "Sign Out" : "লগ আউট"}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-104px)] bg-[#FAF7F2] text-[#1E2421] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 border-r border-[#DFD8CA] print:hidden">
        <div className="sticky top-[104px] h-[calc(100vh-104px)]">
          {renderSidebarContent(false)}
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden flex print:hidden">
          <div
            className="fixed inset-0 bg-[#16221F]/60"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative w-[280px] max-w-[85vw] h-full z-10 shadow-xl">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="bg-[#FFFDF9] border-b border-[#DFD8CA] px-3 sm:px-6 min-h-14 py-2 flex flex-wrap items-center justify-between gap-2.5 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label={isEn ? "Open navigation" : "মেনু খুলুন"}
              className="lg:hidden h-9 w-9 flex items-center justify-center border border-[#DFD8CA] rounded-[2px] text-[#16221F] hover:bg-[#F3EFE6]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-[16px] sm:text-[18px] font-bold text-[#1E2421] truncate">
              {activeNav?.label}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Unread New-Order Counter Badge */}
            <button
              type="button"
              data-admin-new-orders-badge="true"
              onClick={() => {
                setActiveTab("orders");
                if (bannerOrder) {
                  setInspectOrderId(bannerOrder.id);
                }
                markOrdersSeen();
              }}
              className={`h-8 px-2.5 inline-flex items-center gap-1.5 rounded-[2px] border text-[11.5px] font-semibold tabular-nums transition-colors ${
                unreadNewOrders > 0
                  ? "bg-[#0F4C4B] border-[#0F4C4B] text-[#FFFBF4] hover:bg-[#16221F]"
                  : "bg-[#FFFBF4] border-[#DFD8CA] text-[#16221F] hover:border-[#16221F]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  unreadNewOrders > 0 ? "bg-[#FED90B]" : "bg-[#15803D]"
                }`}
              />
              <span>
                {isEn
                  ? `New Orders (${unreadNewOrders})`
                  : `নতুন অর্ডার (${unreadNewOrders})`}
              </span>
            </button>

            {/* Browser Notification + Soft Chime Toggle */}
            <button
              type="button"
              data-admin-alert-toggle="true"
              aria-pressed={alertsEnabled}
              onClick={handleToggleAlerts}
              title={
                isEn
                  ? "Toggle browser notification and soft chime on new orders"
                  : "নতুন অর্ডারে ব্রাউজার নোটিফিকেশন ও মৃদু সাউন্ড অ্যালার্ট চালু/বন্ধ করুন"
              }
              className={`h-8 px-2.5 inline-flex items-center gap-1.5 rounded-[2px] border text-[11.5px] font-semibold transition-colors ${
                alertsEnabled
                  ? "bg-[#16221F] border-[#16221F] text-[#FAF7F2]"
                  : "bg-[#FAF7F2] border-[#DFD8CA] text-[#555C56] hover:border-[#16221F] hover:text-[#16221F]"
              }`}
            >
              {alertsEnabled ? (
                <Bell className="h-3.5 w-3.5 text-[#FED90B]" />
              ) : (
                <BellOff className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {alertsEnabled
                  ? isEn
                    ? "Alerts On"
                    : "নোটিফিকেশন অ্যালার্ট চালু"
                  : isEn
                    ? "Alerts Off"
                    : "নোটিফিকেশন অ্যালার্ট বন্ধ"}
              </span>
            </button>

            {/* Locale Toggle */}
            <div className="inline-flex items-center border border-[#DFD8CA] bg-[#FAF7F2] rounded-[2px] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setLocale("bn")}
                className={`px-2 py-1 rounded-[2px] transition-colors ${
                  locale === "bn"
                    ? "bg-[#16221F] text-[#FAF7F2]"
                    : "text-[#555C56] hover:text-[#16221F]"
                }`}
              >
                বাং
              </button>
              <button
                type="button"
                onClick={() => setLocale("en")}
                className={`px-2 py-1 rounded-[2px] transition-colors ${
                  locale === "en"
                    ? "bg-[#16221F] text-[#FAF7F2]"
                    : "text-[#555C56] hover:text-[#16221F]"
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </header>

        {/* Dismissible Live New-Order Alert Banner */}
        {bannerOrder && (
          <div
            role="status"
            data-admin-new-order-banner="true"
            className="bg-[#0F4C4B] text-[#FFFBF4] border-b border-[#16221F] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2.5 print:hidden"
          >
            <div className="flex items-center gap-2 text-[12.5px] font-medium min-w-0">
              <Bell className="h-4 w-4 text-[#FED90B] shrink-0" />
              <p className="truncate">
                {isEn
                  ? `New order received: ${bannerOrder.order_code} — ${bannerOrder.customer_name} (৳${bannerOrder.total_tk.toLocaleString()})`
                  : `নতুন অর্ডার এসেছে: ${bannerOrder.order_code} — ${bannerOrder.customer_name} (৳${bannerOrder.total_tk.toLocaleString()})`}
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
                onClick={() => {
                  const targetId = bannerOrder.id;
                  setActiveTab("orders");
                  setInspectOrderId(targetId);
                  markOrdersSeen();
                }}
                className="h-7 px-3 bg-[#FED90B] hover:bg-[#F2CE05] text-[#16221F] rounded-[2px] text-[11.5px] font-bold transition-colors"
              >
                {isEn ? "View" : "দেখুন"}
              </button>
              <button
                type="button"
                onClick={markOrdersSeen}
                aria-label={isEn ? "Dismiss alert" : "বন্ধ করুন"}
                className="h-7 w-7 inline-flex items-center justify-center rounded-[2px] text-[#FFFBF4]/80 hover:text-[#FFFBF4] hover:bg-[#16221F]/40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Active Tab Viewport */}
        <div className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {activeTab === "overview" && (
            <AdminOverviewTab
              onNavigate={(tab) => setActiveTab(tab)}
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
            <AdminProductsTab onRefreshStats={refreshBadges} />
          )}
          {activeTab === "customers" && <AdminCustomersTab />}
          {activeTab === "carts" && <AdminCartsTab />}
          {activeTab === "messages" && (
            <AdminMessagesTab onRefreshStats={refreshBadges} />
          )}
          {activeTab === "logs" && <AdminLogsTab />}
          {activeTab === "settings" && <AdminSettingsTab />}
        </div>
      </div>
    </div>
  );
}
