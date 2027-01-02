"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  Copy,
  CreditCard,
  Lock,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Truck,
} from "lucide-react";
import type {
  DeliveryZone,
  PaymentMethod,
  SslcommerzInitResponse,
} from "@/types";
import { api } from "@/lib/api";
import { useStore } from "@/context/StoreProvider";
import {
  formatPriceTk,
  getDeliveryChargeTk,
  isValidBangladeshiMobile,
} from "@/lib/format";
import { hasPanjabiInCart } from "@/lib/panjabi";
import { getFacebookPageUrl } from "@/lib/facebook";
import { SslcommerzSandboxModal } from "./SslcommerzSandboxModal";

const MFS_CONFIG = {
  bkash: {
    label: "bKash",
    label_bn: "বিকাশ (bKash)",
    accentVar: "var(--color-bkash)",
    merchantNote_bn:
      "Send Money / Merchant Payment: TBD (অর্ডার নিশ্চিত করতে পেজ ইনবক্সে নম্বর যাচাই করুন)",
  },
  nagad: {
    label: "Nagad",
    label_bn: "নগদ (Nagad)",
    accentVar: "var(--color-nagad)",
    merchantNote_bn:
      "Send Money / Merchant Payment: TBD (অর্ডার নিশ্চিত করতে পেজ ইনবক্সে নম্বর যাচাই করুন)",
  },
  rocket: {
    label: "Rocket",
    label_bn: "রকেট (Rocket)",
    accentVar: "var(--color-rocket)",
    merchantNote_bn:
      "Send Money / Merchant Payment: TBD (অর্ডার নিশ্চিত করতে পেজ ইনবক্সে নম্বর যাচাই করুন)",
  },
} as const;

export function CheckoutView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    locale,
    settings,
    cart,
    cartSessionId,
    cartSubtotalTk,
    hasInboxItems,
    clearCart,
    resetCartSession,
    mounted,
    user,
    authToken,
    logout,
  } = useStore();

  const initialZoneParam = searchParams.get("zone");
  const [zone, setZone] = useState<DeliveryZone>(
    initialZoneParam === "outside_dhaka" ? "outside_dhaka" : "inside_dhaka"
  );

  const [customerName, setCustomerName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [district, setDistrict] = useState("Dhaka");
  const [note, setNote] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [mfsSenderNumber, setMfsSenderNumber] = useState("");
  const [mfsTrxId, setMfsTrxId] = useState("");
  const [copiedMerchant, setCopiedMerchant] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [sslSession, setSslSession] = useState<SslcommerzInitResponse | null>(
    null
  );

  useEffect(() => {
    if (initialZoneParam === "outside_dhaka") {
      setZone("outside_dhaka");
    } else if (initialZoneParam === "inside_dhaka") {
      setZone("inside_dhaka");
    }
  }, [initialZoneParam]);

  // Mandatory login guard: never allow guest checkout
  const isAuthenticated = Boolean(user && authToken);

  useEffect(() => {
    if (!mounted) return;
    if (!isAuthenticated) {
      const target =
        initialZoneParam === "outside_dhaka"
          ? "/checkout?zone=outside_dhaka"
          : "/checkout";
      router.replace(`/profile?redirect=${encodeURIComponent(target)}`);
    }
  }, [mounted, isAuthenticated, initialZoneParam, router]);

  // Pre-fill saved profile shipping details when logged in
  useEffect(() => {
    if (!user) return;
    if (user.full_name) {
      setCustomerName((prev) => (prev.trim() ? prev : user.full_name));
    }
    if (user.mobile) {
      setMobile((prev) => (prev.trim() ? prev : user.mobile));
    }
    if (user.address) {
      setAddress((prev) => (prev.trim() ? prev : user.address || ""));
    }
    if (user.district) {
      setDistrict((prev) =>
        prev.trim() && prev !== "Dhaka" ? prev : user.district || "Dhaka"
      );
    }
  }, [user]);

  const freePanjabiDelivery = hasPanjabiInCart(cart);
  const normalizedDistrict = district.trim().toLowerCase();
  const effectiveDeliveryZone: DeliveryZone = freePanjabiDelivery
    ? !normalizedDistrict ||
      normalizedDistrict.includes("dhaka") ||
      normalizedDistrict.includes("ঢাকা")
      ? "inside_dhaka"
      : "outside_dhaka"
    : zone;
  const deliveryCharge = freePanjabiDelivery
    ? 0
    : getDeliveryChargeTk(
        zone,
        settings.delivery_inside_dhaka_tk,
        settings.delivery_outside_dhaka_tk
      );
  const payableTotal = cartSubtotalTk + deliveryCharge;
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);
  const isMfs =
    paymentMethod === "bkash" ||
    paymentMethod === "nagad" ||
    paymentMethod === "rocket";

  const validateForm = (): boolean => {
    const next: Record<string, string> = {};
    if (customerName.trim().length < 2) {
      next.customerName =
        locale === "bn" ? "আপনার পূর্ণ নাম লিখুন" : "Enter your full name";
    }
    if (!isValidBangladeshiMobile(mobile)) {
      next.mobile =
        locale === "bn"
          ? "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন 017XXXXXXXX)"
          : "Enter a valid 11-digit BD mobile number";
    }
    if (address.trim().length < 5) {
      next.address =
        locale === "bn"
          ? "সম্পূর্ণ ডেলিভারি ঠিকানা লিখুন"
          : "Enter your full delivery address";
    }
    if (district.trim().length < 2) {
      next.district =
        locale === "bn" ? "জেলার নাম লিখুন" : "Enter your district";
    }

    if (isMfs) {
      if (!isValidBangladeshiMobile(mfsSenderNumber)) {
        next.mfsSenderNumber =
          locale === "bn"
            ? "যে নম্বর থেকে টাকা পাঠিয়েছেন তা লিখুন"
            : "Enter the sender mobile number";
      }
      if (mfsTrxId.trim().length < 5) {
        next.mfsTrxId =
          locale === "bn"
            ? "সঠিক Transaction ID (TrxID) লিখুন"
            : "Enter a valid Transaction ID (TrxID)";
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const finalizeOrder = async (tranId?: string) => {
    if (!authToken) {
      router.replace("/profile?redirect=%2Fcheckout");
      return;
    }
    const order = await api.createOrder(
      {
        customer_name: customerName,
        mobile,
        address,
        district,
        delivery_zone: effectiveDeliveryZone,
        payment_method: paymentMethod,
        mfs_sender_number: isMfs ? mfsSenderNumber : null,
        mfs_trx_id: isMfs ? mfsTrxId.trim() : null,
        tran_id: tranId ?? null,
        note: note.trim() || undefined,
        cart_session_id: cartSessionId || null,
        items: cart.map((item) => ({
          product_id: item.product_id,
          colour: item.colour,
          size: item.size,
          qty: item.qty,
        })),
      },
      authToken
    );
    if (cartSessionId) {
      api.clearSyncedCart(cartSessionId, order.id).catch(() => undefined);
    }
    clearCart();
    resetCartSession();
    router.push(`/order-confirmation/${encodeURIComponent(order.order_code)}`);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError("");
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      if (paymentMethod === "sslcommerz") {
        const initRes = await api.initSslcommerzPayment({
          customer_name: customerName,
          mobile,
          address,
          district,
          delivery_zone: effectiveDeliveryZone,
          amount_tk: payableTotal,
        });
        if (initRes.mode === "remote" && initRes.gateway_url) {
          window.location.href = initRes.gateway_url;
          return;
        }
        setSslSession(initRes);
        setSubmitting(false);
        return;
      }

      await finalizeOrder();
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 401) {
        logout();
        router.replace("/profile?redirect=%2Fcheckout");
        return;
      }
      setSubmitError(
        err instanceof Error
          ? err.message
          : locale === "bn"
            ? "অর্ডার জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।"
            : "Could not submit order. Please try again."
      );
      setSubmitting(false);
    }
  };

  const handleCopyMerchant = async () => {
    try {
      await navigator.clipboard.writeText(
        settings.contact_phone || "One Point Plus Direct Support"
      );
      setCopiedMerchant(true);
      window.setTimeout(() => setCopiedMerchant(false), 1800);
    } catch {
      // Ignore clipboard error
    }
  };

  if (!mounted) {
    return (
      <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-16 text-center">
        <p className="text-[14px] text-[var(--color-text-muted)]">
          {locale === "bn" ? "চেকআউট লোড হচ্ছে..." : "Loading checkout..."}
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-[540px] px-4 py-16 text-center space-y-4">
        <div className="mx-auto h-12 w-12 rounded-full bg-[#FFF5EA] border border-[#D8CEBD] flex items-center justify-center">
          <Lock className="h-5 w-5 text-[#0F4C4B]" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <h1 className="text-[22px] font-bold text-[#16221F]">
          {locale === "bn"
            ? "চেকআউট করতে লগইন প্রয়োজন"
            : "Sign In Required for Checkout"}
        </h1>
        <p className="text-[14px] text-[#574D43]">
          {locale === "bn"
            ? "চেকআউট সম্পন্ন করতে অনুগ্রহ করে আগে লগইন করুন। আপনার ব্যাগের সব পণ্য সংরক্ষিত থাকবে।"
            : "Please sign in to proceed to checkout. Your shopping bag items will remain saved."}
        </p>
        <Link
          href="/profile?redirect=%2Fcheckout"
          className="inline-flex items-center justify-center h-11 px-6 bg-[#16221F] hover:bg-[#0F4C4B] text-[#FFFFFF] text-[14px] font-semibold rounded-[3px] transition-colors"
        >
          {locale === "bn" ? "লগইন পেজে যান" : "Go to Sign In"}
        </Link>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-16 text-center space-y-4">
        <ShoppingBag
          className="h-8 w-8 text-[var(--color-text-muted)] mx-auto"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <h1 className="text-[24px] font-bold text-[var(--color-text)]">
          {locale === "bn"
            ? "চেকআউট করার জন্য ব্যাগে কোনো পণ্য নেই"
            : "Your bag is empty"}
        </h1>
        <p className="text-[14px] text-[var(--color-text-muted)]">
          {locale === "bn"
            ? "প্রথমে শপ থেকে পছন্দের পোশাক ব্যাগে যোগ করুন।"
            : "Add clothing items to your bag before checking out."}
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center justify-center h-11 px-6 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[2px]"
        >
          {locale === "bn" ? "শপ দেখুন" : "Browse Shop"}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-8 sm:py-10">
      <div className="border-b border-[var(--color-border)] pb-4 mb-8">
        <h1 className="text-[26px] sm:text-[32px] font-bold text-[var(--color-text)]">
          {locale === "bn"
            ? "অর্ডার ও পেমেন্ট চেকআউট"
            : "Order & Payment Checkout"}
        </h1>
        <p className="text-[14px] text-[var(--color-text-muted)] mt-1">
          {locale === "bn"
            ? "ক্যাশ অন ডেলিভারি অথবা SSLCommerz / bKash / Nagad / Rocket দিয়ে অর্ডার সম্পন্ন করুন।"
            : "Complete your order via Cash on Delivery, SSLCommerz, bKash, Nagad, or Rocket."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left 7 cols: Shipping Form + Payment Method Selector */}
        <div className="lg:col-span-7 space-y-8">
          {/* Section 1: Shipping Details */}
          <section
            aria-label={locale === "bn" ? "ডেলিভারি তথ্য" : "Delivery Details"}
            className="border border-[var(--color-border)] bg-[var(--color-bg)] p-5 sm:p-6 space-y-4"
          >
            <h2 className="text-[18px] font-bold text-[var(--color-text)]">
              {locale === "bn"
                ? "১. ডেলিভারি ঠিকানা"
                : "1. Delivery Information"}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-[13px] font-semibold text-[var(--color-text)] mb-1.5"
                >
                  {locale === "bn" ? "আপনার নাম *" : "Full Name *"}
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={
                    locale === "bn" ? "যেমন: রাফিউল ইসলাম" : "Your full name"
                  }
                  className="h-11 w-full px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[2px] text-[16px] text-[var(--color-text)]"
                />
                {errors.customerName && (
                  <p className="text-[12px] text-[var(--color-danger)] mt-1">
                    {errors.customerName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-mobile"
                  className="block text-[13px] font-semibold text-[var(--color-text)] mb-1.5"
                >
                  {locale === "bn" ? "মোবাইল নম্বর *" : "Mobile Number *"}
                </label>
                <input
                  id="checkout-mobile"
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="h-11 w-full px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[2px] text-[16px] text-[var(--color-text)] tabular-nums"
                />
                {errors.mobile && (
                  <p className="text-[12px] text-[var(--color-danger)] mt-1">
                    {errors.mobile}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="checkout-address"
                className="block text-[13px] font-semibold text-[var(--color-text)] mb-1.5"
              >
                {locale === "bn" ? "সম্পূর্ণ ঠিকানা *" : "Full Address *"}
              </label>
              <textarea
                id="checkout-address"
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={
                  locale === "bn"
                    ? "বাসা নম্বর, রোড, এলাকা / থানা"
                    : "House, Road, Area / Thana"
                }
                className="w-full p-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[2px] text-[16px] text-[var(--color-text)]"
              />
              {errors.address && (
                <p className="text-[12px] text-[var(--color-danger)] mt-1">
                  {errors.address}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="checkout-district"
                  className="block text-[13px] font-semibold text-[var(--color-text)] mb-1.5"
                >
                  {locale === "bn" ? "জেলা *" : "District *"}
                </label>
                <input
                  id="checkout-district"
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Dhaka / Chattogram / Sylhet"
                  className="h-11 w-full px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[2px] text-[16px] text-[var(--color-text)]"
                />
                {errors.district && (
                  <p className="text-[12px] text-[var(--color-danger)] mt-1">
                    {errors.district}
                  </p>
                )}
              </div>

              {freePanjabiDelivery ? (
                <div>
                  <label
                    htmlFor="checkout-note"
                    className="block text-[13px] font-semibold text-[var(--color-text)] mb-1.5"
                  >
                    {locale === "bn"
                      ? "অতিরিক্ত নির্দেশনা (ঐচ্ছিক)"
                      : "Order Note (Optional)"}
                  </label>
                  <input
                    id="checkout-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={
                      locale === "bn"
                        ? "যেমন: বিকাল ৫টার পর কল করবেন"
                        : "Any delivery instruction"
                    }
                    className="h-11 w-full px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[2px] text-[16px] text-[var(--color-text)]"
                  />
                </div>
              ) : (
                <div>
                  <p className="block text-[13px] font-semibold text-[var(--color-text)] mb-1.5">
                    {locale === "bn" ? "ডেলিভারি জোন *" : "Delivery Zone *"}
                  </p>
                  <div
                    className="grid grid-cols-2 gap-2"
                    role="group"
                    aria-label="Delivery Zone"
                  >
                    <button
                      type="button"
                      onClick={() => setZone("inside_dhaka")}
                      aria-pressed={zone === "inside_dhaka"}
                      className={`h-11 px-2.5 border rounded-[2px] text-[12px] font-semibold transition-[background-color,border-color,color] duration-150 ease-out ${
                        zone === "inside_dhaka"
                          ? "bg-[var(--color-pine)] text-[var(--color-primary-contrast)] border-[var(--color-pine)]"
                          : "bg-[var(--color-bg)] text-[var(--color-text)] border-[var(--color-border)]"
                      }`}
                    >
                      {locale === "bn"
                        ? `ঢাকার ভিতরে (${formatPriceTk(settings.delivery_inside_dhaka_tk, locale)})`
                        : `Inside Dhaka (${formatPriceTk(settings.delivery_inside_dhaka_tk, locale)})`}
                    </button>
                    <button
                      type="button"
                      onClick={() => setZone("outside_dhaka")}
                      aria-pressed={zone === "outside_dhaka"}
                      className={`h-11 px-2.5 border rounded-[2px] text-[12px] font-semibold transition-[background-color,border-color,color] duration-150 ease-out ${
                        zone === "outside_dhaka"
                          ? "bg-[var(--color-pine)] text-[var(--color-primary-contrast)] border-[var(--color-pine)]"
                          : "bg-[var(--color-bg)] text-[var(--color-text)] border-[var(--color-border)]"
                      }`}
                    >
                      {locale === "bn"
                        ? `ঢাকার বাইরে (${formatPriceTk(settings.delivery_outside_dhaka_tk, locale)})`
                        : `Outside Dhaka (${formatPriceTk(settings.delivery_outside_dhaka_tk, locale)})`}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {!freePanjabiDelivery && (
              <div>
                <label
                  htmlFor="checkout-note"
                  className="block text-[13px] font-semibold text-[var(--color-text)] mb-1.5"
                >
                  {locale === "bn"
                    ? "অতিরিক্ত নির্দেশনা (ঐচ্ছিক)"
                    : "Order Note (Optional)"}
                </label>
                <input
                  id="checkout-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={
                    locale === "bn"
                      ? "যেমন: বিকাল ৫টার পর কল করবেন"
                      : "Any delivery instruction"
                  }
                  className="h-11 w-full px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[2px] text-[16px] text-[var(--color-text)]"
                />
              </div>
            )}
          </section>

          {/* Section 2: Payment Method Selector */}
          <section
            aria-label={locale === "bn" ? "পেমেন্ট পদ্ধতি" : "Payment Method"}
            className="border border-[var(--color-border)] bg-[var(--color-bg)] p-5 sm:p-6 space-y-4"
          >
            <h2 className="text-[18px] font-bold text-[var(--color-text)]">
              {locale === "bn"
                ? "২. পেমেন্ট পদ্ধতি নির্বাচন করুন"
                : "2. Select Payment Method"}
            </h2>

            <div className="space-y-3">
              {/* Cash on Delivery */}
              <label
                htmlFor="pay-cod"
                className={`flex items-start gap-3 p-4 border rounded-[2px] cursor-pointer transition-[border-color,background-color] duration-150 ease-out ${
                  paymentMethod === "cod"
                    ? "border-[var(--color-pine)] bg-[var(--color-ivory)]"
                    : "border-[var(--color-border)] bg-[var(--color-bg)]"
                }`}
              >
                <input
                  id="pay-cod"
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="mt-1 h-4 w-4 accent-[var(--color-pine)]"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-bold text-[var(--color-text)]">
                      {locale === "bn"
                        ? "ক্যাশ অন ডেলিভারি (Cash on Delivery)"
                        : "Cash on Delivery (COD)"}
                    </span>
                    <Truck
                      className="h-4 w-4 text-[var(--color-pine)] shrink-0"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-[13px] text-[var(--color-text-muted)] mt-0.5">
                    {locale === "bn"
                      ? "পণ্য হাতে পেয়ে সম্পূর্ণ টাকা পরিশোধ করুন।"
                      : "Pay the full amount in cash when the parcel arrives."}
                  </p>
                </div>
              </label>

              {/* SSLCommerz */}
              <label
                htmlFor="pay-ssl"
                className={`flex items-start gap-3 p-4 border rounded-[2px] cursor-pointer transition-[border-color,background-color] duration-150 ease-out ${
                  paymentMethod === "sslcommerz"
                    ? "border-[var(--color-pine)] bg-[var(--color-ivory)]"
                    : "border-[var(--color-border)] bg-[var(--color-bg)]"
                }`}
              >
                <input
                  id="pay-ssl"
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "sslcommerz"}
                  onChange={() => setPaymentMethod("sslcommerz")}
                  className="mt-1 h-4 w-4 accent-[var(--color-pine)]"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[14px] font-bold text-[var(--color-text)]">
                      SSLCommerz (Cards / Mobile &amp; Net Banking)
                    </span>
                    <CreditCard
                      className="h-4 w-4 text-[var(--color-pine)] shrink-0"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-[13px] text-[var(--color-text-muted)] mt-0.5">
                    {locale === "bn"
                      ? "Visa, Mastercard, Amex অথবা মোবাইল ও নেট ব্যাংকিংয়ের মাধ্যমে নিরাপদ পেমেন্ট।"
                      : "Pay securely via Visa, Mastercard, Amex, Mobile Banking, or Net Banking."}
                  </p>
                </div>
              </label>

              {/* Direct MFS: bKash, Nagad, Rocket */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(["bkash", "nagad", "rocket"] as const).map((mfsKey) => {
                  const info = MFS_CONFIG[mfsKey];
                  const active = paymentMethod === mfsKey;
                  return (
                    <label
                      key={mfsKey}
                      htmlFor={`pay-${mfsKey}`}
                      className={`flex items-center gap-2.5 p-3.5 border rounded-[2px] cursor-pointer transition-[border-color,background-color] duration-150 ease-out ${
                        active
                          ? "border-[var(--color-pine)] bg-[var(--color-ivory)]"
                          : "border-[var(--color-border)] bg-[var(--color-bg)]"
                      }`}
                    >
                      <input
                        id={`pay-${mfsKey}`}
                        type="radio"
                        name="paymentMethod"
                        checked={active}
                        onChange={() => setPaymentMethod(mfsKey)}
                        className="h-4 w-4 accent-[var(--color-pine)]"
                      />
                      <span
                        className="inline-block px-2 py-0.5 text-[12px] font-bold text-[var(--color-primary-contrast)] rounded-[2px]"
                        style={{ backgroundColor: info.accentVar }}
                      >
                        {info.label}
                      </span>
                    </label>
                  );
                })}
              </div>

              {/* MFS Payment Instructions + Sender & TrxID */}
              {isMfs && (
                <div className="border border-[var(--color-border)] bg-[var(--color-ivory)] p-4 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-[14px] font-bold text-[var(--color-text)] flex items-center gap-1.5">
                        <Smartphone
                          className="h-4 w-4 text-[var(--color-pine)]"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        <span>
                          {
                            MFS_CONFIG[
                              paymentMethod as "bkash" | "nagad" | "rocket"
                            ].label_bn
                          }
                        </span>
                      </p>
                      <p className="text-[13px] text-[var(--color-text-muted)]">
                        {
                          MFS_CONFIG[
                            paymentMethod as "bkash" | "nagad" | "rocket"
                          ].merchantNote_bn
                        }
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyMerchant}
                      className="h-9 px-3 shrink-0 border border-[var(--color-border)] bg-[var(--color-bg)] rounded-[2px] inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--color-text)] hover:border-[var(--color-pine)]"
                    >
                      {copiedMerchant ? (
                        <Check
                          className="h-4 w-4 text-[var(--color-success)]"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy
                          className="h-4 w-4"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {copiedMerchant
                          ? locale === "bn"
                            ? "কপি হয়েছে"
                            : "Copied"
                          : locale === "bn"
                            ? "তথ্য কপি"
                            : "Copy"}
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="mfs-sender"
                        className="block text-[12px] font-semibold text-[var(--color-text)] mb-1"
                      >
                        {locale === "bn"
                          ? "প্রেরকের মোবাইল নম্বর *"
                          : "Sender Mobile Number *"}
                      </label>
                      <input
                        id="mfs-sender"
                        type="tel"
                        value={mfsSenderNumber}
                        onChange={(e) => setMfsSenderNumber(e.target.value)}
                        placeholder="017XXXXXXXX"
                        className="h-10 w-full px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[2px] text-[16px] text-[var(--color-text)] tabular-nums"
                      />
                      {errors.mfsSenderNumber && (
                        <p className="text-[12px] text-[var(--color-danger)] mt-1">
                          {errors.mfsSenderNumber}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="mfs-trx"
                        className="block text-[12px] font-semibold text-[var(--color-text)] mb-1"
                      >
                        {locale === "bn"
                          ? "Transaction ID (TrxID) *"
                          : "Transaction ID (TrxID) *"}
                      </label>
                      <input
                        id="mfs-trx"
                        type="text"
                        value={mfsTrxId}
                        onChange={(e) => setMfsTrxId(e.target.value)}
                        placeholder="e.g. BL74K92X1M"
                        className="h-10 w-full px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[2px] text-[16px] text-[var(--color-text)]"
                      />
                      {errors.mfsTrxId && (
                        <p className="text-[12px] text-[var(--color-danger)] mt-1">
                          {errors.mfsTrxId}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right 5 cols: Sticky Order Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-28 border border-[var(--color-border)] bg-[var(--color-ivory)] p-5 sm:p-6 space-y-5">
          <h2 className="text-[18px] font-bold text-[var(--color-text)]">
            {locale === "bn" ? "অর্ডার সামারি" : "Order Summary"}
          </h2>

          <ul className="divide-y divide-[var(--color-border)]">
            {cart.map((item) => (
              <li
                key={item.key}
                className="py-3 first:pt-0 flex items-start justify-between gap-3 text-[13px]"
              >
                <div className="min-w-0">
                  <p className="font-medium text-[var(--color-text)] truncate">
                    {locale === "bn" ? item.name_bn : item.name_en}
                  </p>
                  <p className="text-[12px] text-[var(--color-text-muted)]">
                    {item.colour ? `${item.colour} · ` : ""}
                    {item.size} × {item.qty}
                  </p>
                </div>
                <span className="font-semibold text-[var(--color-text)] tabular-nums shrink-0">
                  {item.price_tk !== null
                    ? formatPriceTk(item.price_tk * item.qty, locale)
                    : formatPriceTk(null, locale)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-2 pt-3 border-t border-[var(--color-border)] text-[14px]">
            {!freePanjabiDelivery && (
              <>
                <div className="flex justify-between text-[var(--color-text-muted)]">
                  <span>{locale === "bn" ? "সাবটোটাল" : "Subtotal"}</span>
                  <span className="tabular-nums font-medium text-[var(--color-text)]">
                    {formatPriceTk(cartSubtotalTk, locale)}
                  </span>
                </div>
                <div className="flex justify-between text-[var(--color-text-muted)]">
                  <span>
                    {locale === "bn" ? "ডেলিভারি চার্জ" : "Delivery Charge"}
                  </span>
                  <span
                    data-checkout-delivery-charge="true"
                    className="tabular-nums font-semibold text-[var(--color-text)]"
                  >
                    {formatPriceTk(deliveryCharge, locale)}
                  </span>
                </div>
              </>
            )}
            <div
              className={`flex justify-between text-[17px] font-bold text-[var(--color-text)] ${
                freePanjabiDelivery ? "" : "pt-2 border-t border-[var(--color-border)]"
              }`}
            >
              <span>{locale === "bn" ? "সর্বমোট" : "Total Payable"}</span>
              <span
                data-checkout-total="true"
                className="tabular-nums text-[var(--color-pine)]"
              >
                {formatPriceTk(payableTotal, locale)}
                {hasInboxItems
                  ? locale === "bn"
                    ? " + ইনবক্স দাম"
                    : " + Inbox Price"
                  : ""}
              </span>
            </div>
            {freePanjabiDelivery && (
              <p
                data-checkout-free-delivery-note="true"
                className="flex items-center gap-1.5 text-[12px] font-semibold text-[#0F4C4B] pt-0.5"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#0F4C4B] shrink-0"
                />
                <span>
                  {locale === "bn"
                    ? "সারা বাংলাদেশে ফ্রি ডেলিভারি"
                    : "Free Nationwide Delivery"}
                </span>
              </p>
            )}
          </div>

          {submitError && (
            <p className="text-[13px] text-[var(--color-danger)] font-medium">
              {submitError}
            </p>
          )}

          <div className="space-y-2.5">
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[2px] hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150 ease-out"
            >
              {submitting
                ? locale === "bn"
                  ? "অর্ডার প্রসেস হচ্ছে..."
                  : "Submitting Order..."
                : paymentMethod === "sslcommerz"
                  ? locale === "bn"
                    ? "SSLCommerz দিয়ে পেমেন্ট করুন"
                    : "Pay with SSLCommerz"
                  : locale === "bn"
                    ? "অর্ডার কনফার্ম করুন"
                    : "Confirm Order"}
            </button>

            <Link
              href="/messages"
              className="w-full h-10 inline-flex items-center justify-center gap-2 border border-[#141414] text-[#141414] text-[13px] font-semibold rounded-[2px] hover:bg-[#141414] hover:text-[#F5F1EA] transition-[background-color,color] duration-150"
            >
              <MessageCircle
                className="h-4 w-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>
                {locale === "bn"
                  ? "অথবা ইন-অ্যাপ মেসেজিংয়ে অর্ডার করুন"
                  : "Or Order via In-App Messaging"}
              </span>
            </Link>
          </div>

          <div className="flex items-start gap-2 text-[12px] text-[var(--color-text-muted)] pt-1">
            <ShieldCheck
              className="h-4 w-4 text-[var(--color-pine)] shrink-0 mt-0.5"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>
              {locale === "bn"
                ? "ডেলিভারির আগে প্রতিটি পোশাক কোয়ালিটি চেক করা হয়।"
                : "Every item is quality checked before dispatch."}
            </span>
          </div>
        </aside>
      </form>

      <SslcommerzSandboxModal
        session={sslSession}
        onCancel={() => setSslSession(null)}
        onSuccess={async (tranId) => {
          setSslSession(null);
          setSubmitting(true);
          try {
            await finalizeOrder(tranId);
          } finally {
            setSubmitting(false);
          }
        }}
      />
    </div>
  );
}
