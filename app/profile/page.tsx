"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  Package,
  User as UserIcon,
} from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { api } from "@/lib/api";
import { formatPriceTk, toBanglaDigits } from "@/lib/format";
import type { Order } from "@/types";

function GoogleGlyph() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.23 1.18-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.05 21.22 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.02 14.03a7.18 7.18 0 0 1 0-4.06V6.83H1.01a12 12 0 0 0 0 10.34l4.01-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.79 0 3.4.62 4.67 1.82l3.5-3.5C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.78 1.01 6.83l4.01 3.14c.98-2.95 3.73-5.22 6.98-5.22Z"
      />
    </svg>
  );
}

export default function ProfilePage() {
  const { user, mounted, login, loginWithGoogle, register, updateProfile, logout, locale } =
    useStore();

  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [signupForm, setSignupForm] = useState({
    full_name: "",
    identifier: "",
    password: "",
  });

  const [editForm, setEditForm] = useState({
    full_name: "",
    mobile: "",
    email: "",
    address: "",
    district: "",
  });

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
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

      api
        .getAdminOrders()
        .then((allOrders) => {
          const mine = allOrders.filter(
            (o) =>
              (user.mobile && o.mobile.includes(user.mobile.slice(-10))) ||
              (user.full_name &&
                o.customer_name.toLowerCase().includes(user.full_name.toLowerCase()))
          );
          setOrders(mine.length > 0 ? mine : allOrders.slice(0, 3));
        })
        .catch(() => {});
    }
  }, [user]);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-20 text-center">
        <p className="text-[14px] text-[var(--color-text-muted)]">
          {locale === "bn" ? "লোড হচ্ছে..." : "Loading..."}
        </p>
      </div>
    );
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!identifier.trim()) {
      setErrorMsg(
        locale === "bn"
          ? "অনুগ্রহ করে মোবাইল নম্বর অথবা ইমেইল দিন।"
          : "Please enter your email or mobile number."
      );
      return;
    }
    setLoading(true);
    try {
      await login(identifier.trim(), password);
      setSuccessMsg(
        locale === "bn" ? "সফলভাবে লগইন হয়েছে!" : "Signed in successfully!"
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      setErrorMsg(
        msg ||
          (locale === "bn"
            ? "লগইন ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
            : "Sign in failed. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    const fullName = signupForm.full_name.trim();
    const idVal = signupForm.identifier.trim();
    if (!fullName || !idVal) {
      setErrorMsg(
        locale === "bn"
          ? "অনুগ্রহ করে পূর্ণ নাম এবং মোবাইল বা ইমেইল দিন।"
          : "Please enter your full name and email or mobile number."
      );
      return;
    }
    const isEmail = idVal.includes("@");
    setLoading(true);
    try {
      await register({
        full_name: fullName,
        mobile: isEmail ? "" : idVal,
        email: isEmail ? idVal : undefined,
        password: signupForm.password || undefined,
      });
      setSuccessMsg(
        locale === "bn"
          ? "অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!"
          : "Account created successfully!"
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      setErrorMsg(
        msg ||
          (locale === "bn"
            ? "অ্যাকাউন্ট তৈরি করা যায়নি। আবার চেষ্টা করুন।"
            : "Could not create account. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      setSuccessMsg(
        locale === "bn"
          ? "Google দিয়ে সফলভাবে লগইন হয়েছে!"
          : "Signed in with Google!"
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      setErrorMsg(
        msg ||
          (locale === "bn"
            ? "Google লগইন সম্পন্ন করা যায়নি।"
            : "Google Sign-In could not be completed.")
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);
    try {
      await updateProfile(editForm);
      setSuccessMsg(
        locale === "bn"
          ? "প্রোফাইল সফলভাবে আপডেট করা হয়েছে!"
          : "Profile updated successfully!"
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      setErrorMsg(
        msg ||
          (locale === "bn"
            ? "প্রোফাইল আপডেট করতে সমস্যা হয়েছে।"
            : "Could not update profile.")
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full h-11 bg-[#FAF8F5] border border-[#DDD7CC] rounded-xl text-[14px] text-[#141414] placeholder:text-[#737373] transition-colors focus:outline-none focus:border-[#16221F] focus:ring-2 focus:ring-[#16221F]/10";

  if (!user) {
    return (
      <div className="mx-auto max-w-[1000px] px-4 sm:px-6 py-10 sm:py-16">
        <div className="bg-[#FAF8F5] border border-[#DDD7CC] rounded-3xl overflow-hidden shadow-[0_12px_40px_rgba(22,34,31,0.08)] grid grid-cols-1 md:grid-cols-12 min-h-[560px]">
          {/* Left Panel (Desktop Only): Editorial Menswear Photo */}
          <div className="hidden md:flex md:col-span-5 relative bg-[#16221F] overflow-hidden flex-col justify-between p-8 text-[#FAF8F5]">
            <img
              src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80"
              alt="One Point Plus Editorial Menswear"
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#16221F]/95 via-[#16221F]/45 to-[#16221F]/30"
            />
            <div className="relative z-10 flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-xl bg-[#D9B44A] text-[#16221F] font-brand font-bold text-[14px] flex items-center justify-center">
                1P+
              </span>
              <span className="font-brand text-[16px] font-bold tracking-tight text-white">
                One Point Plus
              </span>
            </div>

            <div className="relative z-10 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#D9B44A]">
                {locale === "bn" ? "মেনস ও বেবি কালেকশন" : "Menswear & Baby Edit"}
              </p>
              <h2 className="text-[24px] font-bold leading-snug text-white">
                {locale === "bn"
                  ? "প্রতিদিনের স্টাইল ও আস্থার সাথে কেনাকাটা"
                  : "Crafted for everyday confidence."}
              </h2>
              <p className="text-[13px] text-white/80 leading-relaxed">
                {locale === "bn"
                  ? "সারা দেশে ক্যাশ অন ডেলিভারি এবং দ্রুত অর্ডার ট্র্যাকিং।"
                  : "Nationwide Cash on Delivery and seamless order tracking."}
              </p>
            </div>
          </div>

          {/* Right Panel: Sign In First -> Create Account Swap */}
          <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-[var(--opp-bg)]">
            <div className="max-w-[380px] w-full mx-auto space-y-6">
              {errorMsg && (
                <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-[13px] flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-[13px] flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <AnimatePresence mode="wait">
                {authMode === "signin" ? (
                  <motion.div
                    key="signin"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-5"
                  >
                    <div className="space-y-1">
                      <h1 className="text-[26px] font-bold tracking-tight text-[#141414]">
                        {locale === "bn" ? "লগইন" : "Sign In"}
                      </h1>
                      <p className="text-[13px] text-[#525252]">
                        {locale === "bn"
                          ? "আপনার অর্ডার এবং প্রোফাইল দেখতে লগইন করুন।"
                          : "Access your saved details and order history."}
                      </p>
                    </div>

                    <form onSubmit={handleLoginSubmit} className="space-y-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="signin-identifier"
                          className="block text-[12.5px] font-semibold text-[#141414]"
                        >
                          {locale === "bn" ? "ইমেইল বা মোবাইল নম্বর" : "Email or BD Mobile"}
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#737373]" />
                          <input
                            id="signin-identifier"
                            type="text"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            placeholder={
                              locale === "bn"
                                ? "01712345678 অথবা ইমেইল"
                                : "01712345678 or you@example.com"
                            }
                            required
                            className={`${inputClass} pl-10 pr-4`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="signin-password"
                          className="block text-[12.5px] font-semibold text-[#141414]"
                        >
                          {locale === "bn" ? "পাসওয়ার্ড" : "Password"}
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#737373]" />
                          <input
                            id="signin-password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className={`${inputClass} pl-10 pr-10`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={
                              showPassword
                                ? locale === "bn"
                                  ? "পাসওয়ার্ড লুকান"
                                  : "Hide password"
                                : locale === "bn"
                                  ? "পাসওয়ার্ড দেখুন"
                                  : "Show password"
                            }
                            className="absolute right-3 top-3 text-[#737373] hover:text-[#141414]"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loading || googleLoading}
                        className="w-full h-11 bg-[#16221F] text-[#FAF8F5] font-semibold rounded-xl text-[14px] hover:bg-[#1f2f2b] active:scale-[0.99] transition-all disabled:opacity-50"
                      >
                        {loading
                          ? locale === "bn"
                            ? "অপেক্ষা করুন..."
                            : "Signing in..."
                          : locale === "bn"
                            ? "লগইন করুন"
                            : "Sign In"}
                      </button>
                    </form>

                    <div className="relative flex items-center py-1">
                      <div className="flex-grow border-t border-[#E5E0D8]" />
                      <span className="mx-3 text-[12px] font-medium text-[#737373]">
                        {locale === "bn" ? "অথবা" : "or"}
                      </span>
                      <div className="flex-grow border-t border-[#E5E0D8]" />
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={loading || googleLoading}
                      className="w-full h-11 bg-[var(--opp-surface-elevated)] border border-[var(--opp-border)] text-[var(--opp-ink)] font-semibold rounded-[2px] text-[14px] flex items-center justify-center gap-2.5 hover:bg-[var(--opp-surface)] active:scale-[0.99] transition-all disabled:opacity-50"
                    >
                      <GoogleGlyph />
                      <span>
                        {googleLoading
                          ? locale === "bn"
                            ? "সংযোগ হচ্ছে..."
                            : "Connecting..."
                          : locale === "bn"
                            ? "Google দিয়ে চালিয়ে যান"
                            : "Continue with Google"}
                      </span>
                    </button>

                    <p className="text-center text-[13px] text-[#525252] pt-1">
                      {locale === "bn" ? "অ্যাকাউন্ট নেই?" : "Don't have an account?"}{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode("signup");
                          setErrorMsg("");
                          setSuccessMsg("");
                        }}
                        className="font-semibold text-[#16221F] underline underline-offset-4 hover:text-[#B85D3B]"
                      >
                        {locale === "bn" ? "নতুন অ্যাকাউন্ট খুলুন" : "Create account"}
                      </button>
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="signup"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-5"
                  >
                    <div className="space-y-1">
                      <h1 className="text-[26px] font-bold tracking-tight text-[#141414]">
                        {locale === "bn" ? "নতুন অ্যাকাউন্ট" : "Create Account"}
                      </h1>
                      <p className="text-[13px] text-[#525252]">
                        {locale === "bn"
                          ? "দ্রুত চেকআউট ও অর্ডার ট্র্যাকিংয়ের জন্য অ্যাকাউন্ট খুলুন।"
                          : "Join One Point Plus for faster checkout and order updates."}
                      </p>
                    </div>

                    <form onSubmit={handleSignupSubmit} className="space-y-3.5">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="signup-name"
                          className="block text-[12.5px] font-semibold text-[#141414]"
                        >
                          {locale === "bn" ? "পূর্ণ নাম" : "Full Name"}
                        </label>
                        <div className="relative">
                          <UserIcon className="absolute left-3.5 top-3 h-4 w-4 text-[#737373]" />
                          <input
                            id="signup-name"
                            type="text"
                            value={signupForm.full_name}
                            onChange={(e) =>
                              setSignupForm({ ...signupForm, full_name: e.target.value })
                            }
                            placeholder={
                              locale === "bn" ? "আপনার পূর্ণ নাম" : "Your full name"
                            }
                            required
                            className={`${inputClass} pl-10 pr-4`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="signup-identifier"
                          className="block text-[12.5px] font-semibold text-[#141414]"
                        >
                          {locale === "bn" ? "ইমেইল বা মোবাইল নম্বর" : "Email or BD Mobile"}
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#737373]" />
                          <input
                            id="signup-identifier"
                            type="text"
                            value={signupForm.identifier}
                            onChange={(e) =>
                              setSignupForm({ ...signupForm, identifier: e.target.value })
                            }
                            placeholder={
                              locale === "bn"
                                ? "01712345678 অথবা ইমেইল"
                                : "01712345678 or you@example.com"
                            }
                            required
                            className={`${inputClass} pl-10 pr-4`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="signup-password"
                          className="block text-[12.5px] font-semibold text-[#141414]"
                        >
                          {locale === "bn" ? "পাসওয়ার্ড" : "Password"}
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#737373]" />
                          <input
                            id="signup-password"
                            type={showPassword ? "text" : "password"}
                            value={signupForm.password}
                            onChange={(e) =>
                              setSignupForm({ ...signupForm, password: e.target.value })
                            }
                            placeholder={
                              locale === "bn" ? "কমপক্ষে ৬ অক্ষর" : "At least 6 characters"
                            }
                            className={`${inputClass} pl-10 pr-10`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={
                              showPassword
                                ? locale === "bn"
                                  ? "পাসওয়ার্ড লুকান"
                                  : "Hide password"
                                : locale === "bn"
                                  ? "পাসওয়ার্ড দেখুন"
                                  : "Show password"
                            }
                            className="absolute right-3 top-3 text-[#737373] hover:text-[#141414]"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loading || googleLoading}
                        className="w-full h-11 bg-[#16221F] text-[#FAF8F5] font-semibold rounded-xl text-[14px] hover:bg-[#1f2f2b] active:scale-[0.99] transition-all disabled:opacity-50"
                      >
                        {loading
                          ? locale === "bn"
                            ? "তৈরি হচ্ছে..."
                            : "Creating account..."
                          : locale === "bn"
                            ? "অ্যাকাউন্ট তৈরি করুন"
                            : "Create Account"}
                      </button>
                    </form>

                    <div className="relative flex items-center py-1">
                      <div className="flex-grow border-t border-[#E5E0D8]" />
                      <span className="mx-3 text-[12px] font-medium text-[#737373]">
                        {locale === "bn" ? "অথবা" : "or"}
                      </span>
                      <div className="flex-grow border-t border-[#E5E0D8]" />
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={loading || googleLoading}
                      className="w-full h-11 bg-[var(--opp-surface-elevated)] border border-[var(--opp-border)] text-[var(--opp-ink)] font-semibold rounded-[2px] text-[14px] flex items-center justify-center gap-2.5 hover:bg-[var(--opp-surface)] active:scale-[0.99] transition-all disabled:opacity-50"
                    >
                      <GoogleGlyph />
                      <span>
                        {googleLoading
                          ? locale === "bn"
                            ? "সংযোগ হচ্ছে..."
                            : "Connecting..."
                          : locale === "bn"
                            ? "Google দিয়ে চালিয়ে যান"
                            : "Continue with Google"}
                      </span>
                    </button>

                    <p className="text-center text-[13px] text-[#525252] pt-1">
                      {locale === "bn" ? "ইতিমধ্যে অ্যাকাউন্ট আছে?" : "Already have an account?"}{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode("signin");
                          setErrorMsg("");
                          setSuccessMsg("");
                        }}
                        className="font-semibold text-[#16221F] underline underline-offset-4 hover:text-[#B85D3B]"
                      >
                        {locale === "bn" ? "লগইন করুন" : "Sign in"}
                      </button>
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* Logged In: Clean Profile Dashboard */
  return (
    <div className="mx-auto max-w-[1040px] px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="bg-[var(--color-pine)] text-[var(--color-primary-contrast)] p-6 sm:p-8 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-[#2a3a35]">
        <div className="space-y-1">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-[#D9B44A]">
            {locale === "bn" ? "গ্রাহক প্রোফাইল" : "Customer Account"}
          </p>
          <h1 className="text-[24px] sm:text-[28px] font-bold">
            {locale === "bn" ? `স্বাগতম, ${user.full_name}` : `Welcome, ${user.full_name}`}
          </h1>
          <p className="text-[13px] text-[var(--color-header-text)]/80">
            {locale === "bn"
              ? "আপনার ডেলিভারি তথ্য ও অর্ডার ইতিহাস পরিচালনা করুন।"
              : "Manage your delivery details and track your orders."}
          </p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 h-10 px-4 bg-[var(--color-surface)] text-[var(--color-text)] rounded-xl text-[13px] font-semibold hover:bg-[var(--color-ivory)] transition-colors"
        >
          <LogOut className="h-4 w-4 text-[var(--color-accent)]" />
          <span>{locale === "bn" ? "লগআউট" : "Sign Out"}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-[14px] flex items-center gap-2">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-[14px] flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Edit Profile Form */}
        <div className="lg:col-span-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-3">
            <Edit3 className="h-5 w-5 text-[var(--color-pine)]" />
            <h2 className="text-[17px] font-bold text-[var(--color-text)]">
              {locale === "bn" ? "প্রোফাইল তথ্য" : "Profile Details"}
            </h2>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-3.5">
            <div className="space-y-1">
              <label className="block text-[12px] font-semibold text-[var(--color-text-muted)]">
                {locale === "bn" ? "পূর্ণ নাম" : "Full Name"}
              </label>
              <input
                type="text"
                value={editForm.full_name}
                onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                required
                className="w-full h-10 px-3 bg-[var(--opp-surface-elevated)] border border-[var(--opp-border)] rounded-[2px] text-[14px]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[12px] font-semibold text-[var(--color-text-muted)]">
                {locale === "bn" ? "মোবাইল নম্বর" : "Mobile Number"}
              </label>
              <input
                type="tel"
                value={editForm.mobile}
                onChange={(e) => setEditForm({ ...editForm, mobile: e.target.value })}
                placeholder="01712345678"
                className="w-full h-10 px-3 bg-[var(--opp-surface-elevated)] border border-[var(--opp-border)] rounded-[2px] text-[14px]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[12px] font-semibold text-[var(--color-text-muted)]">
                {locale === "bn" ? "ইমেইল ঠিকানা" : "Email Address"}
              </label>
              <input
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                className="w-full h-10 px-3 bg-[var(--opp-surface-elevated)] border border-[var(--opp-border)] rounded-[2px] text-[14px]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[12px] font-semibold text-[var(--color-text-muted)]">
                {locale === "bn" ? "জেলা" : "District"}
              </label>
              <input
                type="text"
                value={editForm.district}
                onChange={(e) => setEditForm({ ...editForm, district: e.target.value })}
                className="w-full h-10 px-3 bg-[var(--opp-surface-elevated)] border border-[var(--opp-border)] rounded-[2px] text-[14px]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[12px] font-semibold text-[var(--color-text-muted)]">
                {locale === "bn" ? "ডেলিভারি ঠিকানা" : "Delivery Address"}
              </label>
              <textarea
                value={editForm.address}
                onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                rows={2}
                className="w-full p-2.5 bg-[var(--opp-surface-elevated)] border border-[var(--opp-border)] rounded-[2px] text-[14px]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] font-semibold rounded-xl text-[14px] hover:bg-[var(--color-accent)] transition-colors disabled:opacity-50"
            >
              {loading
                ? locale === "bn"
                  ? "সংরক্ষণ হচ্ছে..."
                  : "Saving..."
                : locale === "bn"
                  ? "পরিবর্তন সংরক্ষণ করুন"
                  : "Save Changes"}
            </button>
          </form>
        </div>

        {/* Order History */}
        <div className="lg:col-span-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5 text-[var(--color-pine)]" />
              <h2 className="text-[17px] font-bold text-[var(--color-text)]">
                {locale === "bn" ? "অর্ডার ইতিহাস" : "Order History"}
              </h2>
            </div>
            <span className="text-[13px] font-semibold text-[var(--color-text-muted)]">
              {locale === "bn"
                ? `${toBanglaDigits(orders.length)}টি অর্ডার`
                : `${orders.length} orders`}
            </span>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Package className="h-10 w-10 text-[var(--color-text-muted)] mx-auto" />
              <p className="text-[15px] font-semibold text-[var(--color-text)]">
                {locale === "bn" ? "কোনো অর্ডার পাওয়া যায়নি।" : "No orders found yet."}
              </p>
              <p className="text-[13px] text-[var(--color-text-muted)]">
                {locale === "bn"
                  ? "শপ থেকে আপনার পছন্দের পোশাক অর্ডার করুন।"
                  : "Browse our collection to place your first order."}
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center h-10 px-6 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] rounded-xl text-[13px] font-semibold hover:bg-[var(--color-accent)] transition-colors"
              >
                {locale === "bn" ? "শপ ভিজিট করুন" : "Browse Shop"}
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-[var(--opp-surface)] border border-[var(--opp-border)] p-4 rounded-[2px] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-2 text-[13px]">
                    <div>
                      <span className="font-bold text-[var(--color-pine)]">
                        {order.order_code}
                      </span>
                      <span className="text-[var(--color-text-muted)] ml-2">
                        {new Date(order.created_at).toLocaleDateString(
                          locale === "bn" ? "bn-BD" : "en-US"
                        )}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-[var(--color-ivory)] border border-[var(--color-border)] rounded text-[11px] font-semibold uppercase">
                        {order.status}
                      </span>
                      <span className="font-bold text-[var(--color-text)] tabular-nums">
                        {formatPriceTk(order.total_tk, locale)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex justify-between text-[13px] text-[var(--color-text)]"
                      >
                        <span>
                          {locale === "bn" ? item.product_name_bn : item.product_name_en} (
                          {item.colour}, {item.size}) × {item.qty}
                        </span>
                        <span className="tabular-nums font-semibold">
                          {item.unit_price_tk !== null
                            ? formatPriceTk(item.unit_price_tk * item.qty, locale)
                            : formatPriceTk(null, locale)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end pt-1">
                    <Link
                      href={`/order-confirmation/${order.order_code}`}
                      className="text-[12px] font-semibold text-[var(--color-pine)] hover:text-[var(--color-accent)]"
                    >
                      {locale === "bn" ? "অর্ডার স্ট্যাটাস দেখুন" : "View Order Status"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
