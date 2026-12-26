"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Package, ShoppingBag, BookOpen, Settings, Key, ArrowLeft, TrendingUp, MessageSquare } from "lucide-react";
import { api } from "@/lib/api";
import { useStore } from "@/context/StoreProvider";
import { AdminProductsTab } from "./AdminProductsTab";
import { AdminOrdersTab } from "./AdminOrdersTab";
import { AdminPostsTab } from "./AdminPostsTab";
import { AdminSettingsTab } from "./AdminSettingsTab";
import { AdminMessagesTab } from "./AdminMessagesTab";

type AdminTab = "products" | "orders" | "posts" | "messages" | "settings";

export function AdminShell() {
  const { locale } = useStore();
  const isEn = locale === "en";
  const [activeTab, setActiveTab] = useState<AdminTab>("products");
  const [adminKey, setAdminKey] = useState("");
  const [showKeyInput, setShowKeyInput] = useState(false);

  const [stats, setStats] = useState({
    totalProducts: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    publishedPosts: 0,
  });

  const loadStats = async () => {
    try {
      const [prodRes, orders, posts] = await Promise.all([
        api.getProducts({ include_inactive: true } as any),
        api.getAdminOrders(undefined, adminKey),
        api.getPosts(),
      ]);

      const pending = orders.filter((o) => o.status === "new").length;
      const revenue = orders
        .filter((o) => o.status === "delivered" || o.status === "confirmed")
        .reduce((sum, o) => sum + o.total_tk, 0);

      setStats({
        totalProducts: prodRes.items.length,
        pendingOrders: pending,
        totalRevenue: revenue,
        publishedPosts: posts.length,
      });
    } catch {
      // fallback
    }
  };

  useEffect(() => {
    loadStats();
  }, [adminKey]);

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Header & Store Link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border)] pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{isEn ? "Back to Store" : "স্টোরে ফিরে যান (Back to Store)"}</span>
            </Link>
          </div>
          <h1 className="text-[24px] sm:text-[28px] font-bold text-[var(--color-text)]">
            One Point Plus : Owner Admin Console
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowKeyInput((prev) => !prev)}
            className="inline-flex items-center gap-1.5 h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[13px] font-semibold text-[var(--color-text)] hover:border-[var(--color-border-strong)]"
          >
            <Key className="h-4 w-4 text-[var(--color-text-muted)]" />
            <span>{adminKey ? "Admin Key Set" : "Enter Admin Key"}</span>
          </button>
        </div>
      </div>

      {showKeyInput && (
        <div className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-4 rounded-[var(--radius-sm)] flex items-center gap-3">
          <span className="text-[13px] font-semibold text-[var(--color-text)]">Admin Key (x-admin-key):</span>
          <input aria-label="Enter secret admin key..."
            type="password"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            placeholder="Enter secret admin key..."
            className="flex-1 h-9 px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[13px]" />
          <button
            type="button"
            onClick={() => setShowKeyInput(false)}
            className="h-9 px-4 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] rounded-[var(--radius-sm)] text-[12px] font-semibold"
          >
            Done
          </button>
        </div>
      )}

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-4 rounded-[var(--radius-sm)] space-y-1">
          <p className="text-[12px] font-semibold text-[var(--color-text-muted)] flex items-center gap-1.5">
            <Package className="h-4 w-4 text-[var(--color-pine)]" /> Total Products
          </p>
          <p className="text-[24px] font-bold text-[var(--color-text)] tabular-nums">{stats.totalProducts}</p>
        </div>

        <div className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-4 rounded-[var(--radius-sm)] space-y-1">
          <p className="text-[12px] font-semibold text-[var(--color-text-muted)] flex items-center gap-1.5">
            <ShoppingBag className="h-4 w-4 text-[var(--color-pine)]" /> Pending Orders (New)
          </p>
          <p className="text-[24px] font-bold text-[var(--color-text)] tabular-nums">{stats.pendingOrders}</p>
        </div>

        <div className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-4 rounded-[var(--radius-sm)] space-y-1">
          <p className="text-[12px] font-semibold text-[var(--color-text-muted)] flex items-center gap-1.5">
            <TrendingUp className="h-4 w-4 text-[var(--color-pine)]" /> Total Revenue (Confirmed/Delivered)
          </p>
          <p className="text-[24px] font-bold text-[var(--color-text)] tabular-nums">{stats.totalRevenue} Tk</p>
        </div>

        <div className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-4 rounded-[var(--radius-sm)] space-y-1">
          <p className="text-[12px] font-semibold text-[var(--color-text-muted)] flex items-center gap-1.5">
            <BookOpen className="h-4 w-4 text-[var(--color-pine)]" /> Published Posts
          </p>
          <p className="text-[24px] font-bold text-[var(--color-text)] tabular-nums">{stats.publishedPosts}</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-[var(--color-border)] overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("products")}
          className={`flex items-center gap-2 px-6 py-3 text-[14px] font-semibold whitespace-nowrap border-b-2 transition-[border-color,color] ${
            activeTab === "products"
              ? "border-[var(--color-pine)] text-[var(--color-pine)] bg-[var(--color-surface)]/40"
              : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
          }`}
        >
          <Package className="h-4 w-4" />
          <span>{isEn ? "Products" : "পণ্য (Products)"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`flex items-center gap-2 px-6 py-3 text-[14px] font-semibold whitespace-nowrap border-b-2 transition-[border-color,color] ${
            activeTab === "orders"
              ? "border-[var(--color-pine)] text-[var(--color-pine)] bg-[var(--color-surface)]/40"
              : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          <span>{isEn ? "Orders" : "অর্ডার (Orders)"}</span>
          {stats.pendingOrders > 0 && (
            <span className="ml-1 px-1.5 py-0.5 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] rounded-full text-[11px] tabular-nums">
              {stats.pendingOrders}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("posts")}
          className={`flex items-center gap-2 px-6 py-3 text-[14px] font-semibold whitespace-nowrap border-b-2 transition-[border-color,color] ${
            activeTab === "posts"
              ? "border-[var(--color-pine)] text-[var(--color-pine)] bg-[var(--color-surface)]/40"
              : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>{isEn ? "Fabric Guide & Posts" : "ফ্যাব্রিক গাইড ও পোস্ট (Posts)"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("messages")}
          className={`flex items-center gap-2 px-6 py-3 text-[14px] font-semibold whitespace-nowrap border-b-2 transition-[border-color,color] ${
            activeTab === "messages"
              ? "border-[var(--color-pine)] text-[var(--color-pine)] bg-[var(--color-surface)]/40"
              : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          <span>{isEn ? "Customer Messages" : "গ্রাহক বার্তা (Messages)"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("settings")}
          className={`flex items-center gap-2 px-6 py-3 text-[14px] font-semibold whitespace-nowrap border-b-2 transition-[border-color,color] ${
            activeTab === "settings"
              ? "border-[var(--color-pine)] text-[var(--color-pine)] bg-[var(--color-surface)]/40"
              : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
          }`}
        >
          <Settings className="h-4 w-4" />
          <span>{isEn ? "Settings" : "সেটিংস (Settings)"}</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="pt-2">
        {activeTab === "products" && <AdminProductsTab adminKey={adminKey} onRefreshStats={loadStats} />}
        {activeTab === "orders" && <AdminOrdersTab adminKey={adminKey} onRefreshStats={loadStats} />}
        {activeTab === "posts" && <AdminPostsTab adminKey={adminKey} onRefreshStats={loadStats} />}
        {activeTab === "messages" && <AdminMessagesTab adminKey={adminKey} onRefreshStats={loadStats} />}
        {activeTab === "settings" && <AdminSettingsTab adminKey={adminKey} onSettingsUpdated={loadStats} />}
      </div>
    </div>
  );
}
