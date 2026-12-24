"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { User, LogOut, Package, ShieldCheck, Phone, Mail, MapPin, CheckCircle2, AlertCircle, Lock, Edit3 } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { api } from "@/lib/api";
import type { Order } from "@/types";

export default function ProfilePage() {
  const { user, mounted, login, register, updateProfile, logout, locale } = useStore();

  const [authTab, setAuthTab] = useState<"login" | "signup">("login");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const [signupForm, setSignupForm] = useState({
    full_name: "",
    mobile: "",
    email: "",
    password: "",
    address: "",
    district: "",
  });

  const [editForm, setEditForm] = useState({
    full_name: "",
    mobile: "",
    email: "",
    address: "",
    district: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (user) {
      setEditForm({
        full_name: user.full_name || "",
        mobile: user.mobile || "",
        email: user.email || "",
        address: user.address || "",
        district: user.district || "",
      });

      // Load user orders
      api.getAdminOrders()
        .then((allOrders) => {
          const mine = allOrders.filter(
            (o) => o.mobile.includes(user.mobile.slice(-10)) || (user.email && o.customer_name.toLowerCase().includes(user.full_name.toLowerCase()))
          );
          setOrders(mine.length > 0 ? mine : allOrders.slice(0, 3));
        })
        .catch(() => {});
    }
  }, [user]);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-[900px] px-4 py-16 text-center">
        <p className="text-[15px] text-[var(--color-text-muted)]">লোডিং...</p>
      </div>
    );
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!identifier.trim()) {
      setErrorMsg("দয়া করে মোবাইল নম্বর বা ইমেল দিন");
      return;
    }
    setLoading(true);
    try {
      await login(identifier, password);
      setSuccessMsg("সফলভাবে লগইন হয়েছে!");
    } catch (err: any) {
      setErrorMsg(err?.message || "লগইন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!signupForm.full_name.trim() || !signupForm.mobile.trim()) {
      setErrorMsg("দয়া করে নাম ও মোবাইল নম্বর পূরণ করুন");
      return;
    }
    setLoading(true);
    try {
      await register(signupForm);
      setSuccessMsg("অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!");
    } catch (err: any) {
      setErrorMsg(err?.message || "রেজিস্ট্রেশন ব্যর্থ হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);
    try {
      await updateProfile(editForm);
      setSuccessMsg("প্রোফাইল সফলভাবে আপডেট করা হয়েছে!");
    } catch (err: any) {
      setErrorMsg(err?.message || "প্রোফাইল আপডেট করতে সমস্যা হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1000px] px-3 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Header Banner */}
      <div className="bg-[var(--color-pine)] text-[var(--color-primary-contrast)] p-6 sm:p-8 rounded-[var(--radius-md)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-[var(--shadow-overlay)] border border-[#2a3a35]">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 bg-[var(--color-accent)] text-[var(--color-primary-contrast)] px-2.5 py-0.5 rounded-[var(--radius-sm)] text-[12px] font-semibold">
            <ShieldCheck className="h-4 w-4" />
            <span>One Point Plus Secure Auth & Profile</span>
          </div>
          <h1 className="text-[24px] sm:text-[30px] font-bold">
            {user ? `স্বাগতম, ${user.full_name}` : "গ্রাহক অ্যাকাউন্ট ও লগইন"}
          </h1>
          <p className="text-[14px] text-[var(--color-header-text)]">
            {user
              ? "আপনার প্রোফাইল তথ্য এবং অর্ডার ইতিহাস পরিচালনা করুন।"
              : "এক ক্লিকে লগইন করুন অথবা নতুন অ্যাকাউন্ট তৈরি করে কেনাকাটা সহজ করুন।"}
          </p>
        </div>

        {user && (
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 h-11 px-4 bg-[var(--color-surface)] text-[var(--color-text)] rounded-[var(--radius-sm)] text-[13px] font-semibold hover:bg-[var(--color-ivory)] transition-colors"
          >
            <LogOut className="h-4 w-4 text-[var(--color-accent)]" />
            <span>লগআউট (Logout)</span>
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-[var(--radius-sm)] text-[14px] flex items-center gap-2">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-[var(--radius-sm)] text-[14px] flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {!user ? (
        /* Logged Out: Clean Login / Sign Up Tabs */
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] p-6 sm:p-8 max-w-[600px] mx-auto shadow-[var(--shadow-card)] space-y-6">
          <div className="flex border-b border-[var(--color-border)]">
            <button
              type="button"
              onClick={() => { setAuthTab("login"); setErrorMsg(""); setSuccessMsg(""); }}
              className={`flex-1 pb-3 text-[15px] font-semibold border-b-2 transition-colors ${
                authTab === "login"
                  ? "border-[var(--color-pine)] text-[var(--color-pine)]"
                  : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              লগইন (Sign In)
            </button>
            <button
              type="button"
              onClick={() => { setAuthTab("signup"); setErrorMsg(""); setSuccessMsg(""); }}
              className={`flex-1 pb-3 text-[15px] font-semibold border-b-2 transition-colors ${
                authTab === "signup"
                  ? "border-[var(--color-pine)] text-[var(--color-pine)]"
                  : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              নতুন অ্যাকাউন্ট (Register)
            </button>
          </div>

          {authTab === "login" ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-[var(--color-text)]">
                  মোবাইল নম্বর বা ইমেল (Mobile / Email)
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3 h-5 w-5 text-[var(--color-text-muted)]" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="যেমন: 01712345678"
                    required
                    className="w-full h-11 pl-11 pr-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[15px] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-pine)]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-[var(--color-text)]">
                  পাসওয়ার্ড (Password - ঐচ্ছিক)
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-5 w-5 text-[var(--color-text-muted)]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 pl-11 pr-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[15px] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-pine)]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] font-semibold rounded-[var(--radius-sm)] text-[15px] hover:bg-[var(--color-accent)] transition-colors disabled:opacity-50"
              >
                {loading ? "অপেক্ষা করুন..." : "লগইন করুন (Sign In)"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-[var(--color-text)]">
                  পূর্ণ নাম (Full Name) *
                </label>
                <input
                  type="text"
                  value={signupForm.full_name}
                  onChange={(e) => setSignupForm({ ...signupForm, full_name: e.target.value })}
                  placeholder="আপনার নাম লিখুন"
                  required
                  className="w-full h-11 px-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[15px] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-pine)]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-[var(--color-text)]">
                  মোবাইল নম্বর (Mobile Number) *
                </label>
                <input
                  type="tel"
                  value={signupForm.mobile}
                  onChange={(e) => setSignupForm({ ...signupForm, mobile: e.target.value })}
                  placeholder="01712345678"
                  required
                  className="w-full h-11 px-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[15px] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-pine)]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-[var(--color-text)]">
                  ইমেল ঠিকানা (Email Address)
                </label>
                <input
                  type="email"
                  value={signupForm.email}
                  onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                  placeholder="example@gmail.com"
                  className="w-full h-11 px-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[15px] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-pine)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-semibold text-[var(--color-text)]">
                    জেলা (District)
                  </label>
                  <input
                    type="text"
                    value={signupForm.district}
                    onChange={(e) => setSignupForm({ ...signupForm, district: e.target.value })}
                    placeholder="যেমন: ঢাকা"
                    className="w-full h-11 px-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[15px] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-pine)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[13px] font-semibold text-[var(--color-text)]">
                    পাসওয়ার্ড (Password)
                  </label>
                  <input
                    type="password"
                    value={signupForm.password}
                    onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                    placeholder="কমপক্ষে ৬ অক্ষর"
                    className="w-full h-11 px-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[15px] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-pine)]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-[var(--color-text)]">
                  পূর্ণ ঠিকানা (Full Address)
                </label>
                <textarea
                  value={signupForm.address}
                  onChange={(e) => setSignupForm({ ...signupForm, address: e.target.value })}
                  placeholder="বাসা/হোল্ডিং, রোড, এলাকা"
                  rows={2}
                  className="w-full p-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[15px] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-pine)]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] font-semibold rounded-[var(--radius-sm)] text-[15px] hover:bg-[var(--color-accent)] transition-colors disabled:opacity-50"
              >
                {loading ? "অপেক্ষা করুন..." : "অ্যাকাউন্ট তৈরি করুন (Register)"}
              </button>
            </form>
          )}
        </div>
      ) : (
        /* Logged In: Editable Profile + Order History */
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Edit Profile Form */}
            <div className="lg:col-span-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] p-6 space-y-6 shadow-[var(--shadow-card)]">
              <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-3">
                <Edit3 className="h-5 w-5 text-[var(--color-pine)]" />
                <h2 className="text-[18px] font-bold text-[var(--color-text)]">প্রোফাইল সম্পাদনা</h2>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-[12px] font-semibold text-[var(--color-text-muted)]">পূর্ণ নাম</label>
                  <input
                    type="text"
                    value={editForm.full_name}
                    onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                    required
                    className="w-full h-10 px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[12px] font-semibold text-[var(--color-text-muted)]">মোবাইল নম্বর</label>
                  <input
                    type="tel"
                    value={editForm.mobile}
                    onChange={(e) => setEditForm({ ...editForm, mobile: e.target.value })}
                    required
                    className="w-full h-10 px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[12px] font-semibold text-[var(--color-text-muted)]">ইমেল ঠিকানা</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="w-full h-10 px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[12px] font-semibold text-[var(--color-text-muted)]">জেলা</label>
                  <input
                    type="text"
                    value={editForm.district}
                    onChange={(e) => setEditForm({ ...editForm, district: e.target.value })}
                    className="w-full h-10 px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[12px] font-semibold text-[var(--color-text-muted)]">ডেলিভারি ঠিকানা</label>
                  <textarea
                    value={editForm.address}
                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                    rows={2}
                    className="w-full p-2.5 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] font-semibold rounded-[var(--radius-sm)] text-[14px] hover:bg-[var(--color-accent)] transition-colors"
                >
                  {loading ? "সংরক্ষণ হচ্ছে..." : "পরিবর্তন সংরক্ষণ করুন"}
                </button>
              </form>
            </div>

            {/* Order History */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] p-6 shadow-[var(--shadow-card)] space-y-6">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                  <div className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-[var(--color-pine)]" />
                    <h2 className="text-[18px] font-bold text-[var(--color-text)]">আমার অর্ডার ইতিহাস (Order History)</h2>
                  </div>
                  <span className="text-[13px] font-semibold text-[var(--color-text-muted)]">{orders.length}টি অর্ডার</span>
                </div>

                {orders.length === 0 ? (
                  <div className="text-center py-12 space-y-3">
                    <Package className="h-12 w-12 text-[var(--color-text-muted)] mx-auto" />
                    <p className="text-[15px] font-semibold text-[var(--color-text)]">আপনার কোনো অর্ডার পাওয়া যায়নি।</p>
                    <p className="text-[13px] text-[var(--color-text-muted)]">শপ থেকে আপনার পছন্দের পোশাক অর্ডার করুন।</p>
                    <Link
                      href="/shop"
                      className="inline-flex items-center justify-center h-10 px-6 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] rounded-[var(--radius-sm)] text-[13px] font-semibold hover:bg-[var(--color-accent)] transition-colors"
                    >
                      শপ ভিজিট করুন
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-4 rounded-[var(--radius-sm)] space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-2 text-[13px]">
                          <div>
                            <span className="font-bold text-[var(--color-pine)]">{order.order_code}</span>
                            <span className="text-[var(--color-text-muted)] ml-2">
                              ({new Date(order.created_at).toLocaleDateString("bn-BD")})
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded text-[11px] font-semibold uppercase">
                              {order.status}
                            </span>
                            <span className="font-bold text-[var(--color-text)] tabular-nums">{order.total_tk} Tk</span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          {order.items.map((item) => (
                            <div key={item.id} className="flex justify-between text-[13px] text-[var(--color-text)]">
                              <span>
                                {item.product_name_bn} ({item.colour}, {item.size}) × {item.qty}
                              </span>
                              <span className="tabular-nums font-semibold">
                                {item.unit_price_tk !== null ? `${item.unit_price_tk * item.qty} Tk` : "ইনবক্স প্রাইজ"}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="flex justify-end pt-1">
                          <Link
                            href={`/order-confirmation/${order.order_code}`}
                            className="text-[12px] font-semibold text-[var(--color-pine)] hover:text-[var(--color-accent)]"
                          >
                            অর্ডার স্ট্যাটাস দেখুন →
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
