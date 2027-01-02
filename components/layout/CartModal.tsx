"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  MessageCircle,
  Minus,
  Plus,
  Shirt,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import type { DeliveryZone } from "@/types";
import { useStore } from "@/context/StoreProvider";
import { useAnimatedPresence } from "@/hooks/useAnimatedPresence";
import { formatPriceTk, getDeliveryChargeTk } from "@/lib/format";
import { hasPanjabiInCart } from "@/lib/panjabi";

export function CartModal() {
  const router = useRouter();
  const {
    locale,
    settings,
    cart,
    cartCount,
    cartSubtotalTk,
    hasInboxItems,
    isCartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    user,
    authToken,
  } = useStore();

  const [zone, setZone] = useState<DeliveryZone>("inside_dhaka");
  const { shouldRender, isVisible } = useAnimatedPresence(isCartOpen, 260);

  const freePanjabiDelivery = hasPanjabiInCart(cart);
  const deliveryCharge = freePanjabiDelivery
    ? 0
    : getDeliveryChargeTk(
        zone,
        settings.delivery_inside_dhaka_tk,
        settings.delivery_outside_dhaka_tk
      );
  const estimatedTotal = cartSubtotalTk + deliveryCharge;

  const close = () => setCartOpen(false);

  const handleProceedToCheckout = () => {
    close();
    const checkoutPath = freePanjabiDelivery ? "/checkout" : `/checkout?zone=${zone}`;
    if (!user || !authToken) {
      router.push(`/profile?redirect=${encodeURIComponent(checkoutPath)}`);
      return;
    }
    router.push(checkoutPath);
  };

  useEffect(() => {
    if (!isCartOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isCartOpen, setCartOpen]);

  if (!shouldRender) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        locale === "bn"
          ? `শপিং ব্যাগ (${cartCount})`
          : `Shopping Bag (${cartCount})`
      }
      data-blocking-overlay="true"
      data-cart-modal="true"
      data-open={isVisible ? "true" : "false"}
      data-lenis-prevent
      className={`fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-4 ${
        isVisible ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      {/* Smooth Backdrop */}
      <div
        aria-hidden="true"
        data-cart-backdrop="true"
        onClick={close}
        className={`fixed inset-0 bg-black/55 backdrop-blur-[2px] transition-opacity duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Mobile Bottom Sheet / Desktop Editorial Modal */}
      <div
        data-cart-panel="true"
        data-lenis-prevent
        className={`relative z-10 w-full md:max-w-3xl max-h-[92dvh] md:max-h-[88vh] flex flex-col overflow-hidden rounded-t-[12px] md:rounded-[4px] border border-[#D8CEBD] bg-[#FFFFFF] shadow-2xl will-change-[transform,opacity] transition-[transform,opacity] ${
          isVisible
            ? "translate-y-0 opacity-100 md:scale-100 duration-[320ms] md:duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            : "translate-y-full md:translate-y-2 md:scale-[0.97] md:opacity-0 duration-[240ms] ease-[cubic-bezier(0.4,0,1,1)]"
        }`}
      >
        {/* Sticky Top Header Bar */}
        <div className="shrink-0 w-full flex items-center justify-between px-4 sm:px-5 py-3 sm:py-4 border-b border-[#D8CEBD] bg-[#FFFBF4]">
          <h2 className="text-[16px] sm:text-[17px] font-bold text-[var(--opp-ink)] tabular-nums">
            {locale === "bn"
              ? `শপিং ব্যাগ (${cartCount})`
              : `Shopping Bag (${cartCount})`}
          </h2>
          <button
            type="button"
            onClick={close}
            data-cart-close="true"
            aria-label={locale === "bn" ? "ব্যাগ বন্ধ করুন" : "Close bag"}
            className="min-h-[44px] min-w-[44px] md:min-h-[36px] md:min-w-[36px] md:h-9 md:w-9 -mr-1.5 md:mr-0 inline-flex items-center justify-center md:border md:border-[var(--opp-border)] md:bg-[var(--opp-surface-elevated)] rounded-[4px] md:rounded-[2px] text-[var(--opp-ink)] hover:border-[var(--opp-ink)] hover:bg-[var(--opp-surface)] active:scale-90 transition-[background-color,border-color,transform] duration-150"
          >
            <X className="h-5 w-5 md:h-4 md:w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Middle Body */}
        <div
          data-lenis-prevent
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y"
        >
          {cart.length === 0 ? (
            <div className="py-14 px-6 flex flex-col items-center justify-center text-center">
              <ShoppingBag
                className="h-6 w-6 text-[var(--color-text-muted)] mb-3"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <p className="text-[16px] font-semibold text-[var(--color-text)]">
                {locale === "bn"
                  ? "আপনার শপিং ব্যাগ এখন খালি"
                  : "Your shopping bag is currently empty"}
              </p>
              <p className="text-[13px] text-[var(--color-text-muted)] mt-1 mb-5 max-w-[42ch]">
                {locale === "bn"
                  ? "উইন্টার হুডি, পোলো টি-শার্ট বা ফর্মাল শার্ট থেকে আপনার পছন্দের পোশাক ব্যাগে যোগ করুন।"
                  : "Add Winter Hoodies, Polo T-Shirts, or Formal Shirts to continue to checkout."}
              </p>
              <Link
                href="/shop"
                onClick={close}
                className="inline-flex items-center justify-center h-11 px-6 bg-[var(--opp-header)] hover:bg-[var(--opp-accent)] text-[var(--opp-header-text)] text-[14px] font-semibold rounded-[2px] transition-colors"
              >
                {locale === "bn" ? "কালেকশন দেখুন" : "Browse Collection"}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left Column: Cart Items */}
              <div className="md:col-span-7 p-4 sm:p-5 md:max-h-[460px] md:overflow-y-auto bg-[#FFFFFF] divide-y divide-[#D8CEBD]">
                {cart.map((item) => (
                  <div
                    key={item.key}
                    className="py-3.5 first:pt-0 last:pb-0 flex gap-3.5"
                  >
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={close}
                      className="w-16 aspect-[3/4] shrink-0 bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center overflow-hidden"
                    >
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={locale === "bn" ? item.name_bn : item.name_en}
                          width={64}
                          height={85}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <Shirt
                          className="h-5 w-5 text-[var(--color-text-muted)]"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      )}
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={close}
                        className="block text-[14px] font-medium text-[var(--color-text)] truncate hover:underline"
                      >
                        {locale === "bn" ? item.name_bn : item.name_en}
                      </Link>
                      <p className="text-[12px] text-[var(--color-text-muted)] mt-0.5">
                        {item.colour ? `${item.colour} · ` : ""}
                        {locale === "bn" ? "সাইজ" : "Size"} {item.size}
                      </p>
                      <p className="text-[14px] font-bold text-[var(--color-pine)] mt-1 tabular-nums">
                        {formatPriceTk(item.price_tk, locale)}
                      </p>

                      <div className="flex items-center justify-between mt-2.5">
                        <div className="inline-flex items-center border border-[var(--color-border)] rounded-[2px]">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, item.qty - 1)}
                            aria-label={
                              locale === "bn"
                                ? "পরিমাণ কমান"
                                : "Decrease quantity"
                            }
                            className="h-8 w-8 inline-flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-ivory)]"
                          >
                            <Minus
                              className="h-4 w-4"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                          </button>
                          <span className="w-8 text-center text-[13px] font-medium tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, item.qty + 1)}
                            aria-label={
                              locale === "bn"
                                ? "পরিমাণ বাড়ান"
                                : "Increase quantity"
                            }
                            className="h-8 w-8 inline-flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-ivory)]"
                          >
                            <Plus
                              className="h-4 w-4"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label={`${item.name_bn} সরান`}
                          className="h-8 px-2 inline-flex items-center gap-1 text-[12px] text-[var(--color-text-muted)] hover:text-[var(--color-danger)]"
                        >
                          <Trash2
                            className="h-4 w-4"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                          <span>{locale === "bn" ? "মুছুন" : "Remove"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right Column: Delivery Zone, Summary, Desktop Checkout CTA */}
              <div className="md:col-span-5 p-4 sm:p-5 bg-[#FFF5EA] border-t md:border-t-0 md:border-l border-[#D8CEBD] flex flex-col justify-between gap-4">
                <div className="space-y-4">
                  {freePanjabiDelivery ? (
                    <>
                      <div
                        data-cart-free-panjabi-banner="true"
                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FFFBF4] border border-[#0F4C4B]/30 rounded-[2px] text-[12px] font-semibold text-[#0F4C4B]"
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
                      </div>

                      <div className="pt-3 border-t border-[var(--color-border)]">
                        <div className="flex justify-between items-baseline text-[15px] font-bold text-[var(--color-text)]">
                          <span>{locale === "bn" ? "সর্বমোট" : "Total"}</span>
                          <span
                            data-cart-total="true"
                            className="tabular-nums text-[var(--color-pine)]"
                          >
                            {formatPriceTk(estimatedTotal, locale)}
                            {hasInboxItems
                              ? locale === "bn"
                                ? " + ইনবক্স দাম"
                                : " + Inbox Price"
                              : ""}
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-[11.5px] text-[#574D43] leading-snug">
                        {locale === "bn"
                          ? "পাঞ্জাবি যোগ করলে সারা বাংলাদেশে ডেলিভারি ফ্রি"
                          : "Add a Panjabi for free nationwide delivery"}
                      </p>

                      <div>
                        <p className="text-[12px] font-semibold text-[var(--opp-muted)] mb-2">
                          {locale === "bn"
                            ? "ডেলিভারি জোন নির্বাচন করুন:"
                            : "Select Delivery Zone:"}
                        </p>
                        <div
                          className="grid grid-cols-2 md:grid-cols-1 gap-2"
                          role="group"
                          aria-label={
                            locale === "bn" ? "ডেলিভারি জোন" : "Delivery Zone"
                          }
                        >
                          <button
                            type="button"
                            onClick={() => setZone("inside_dhaka")}
                            aria-pressed={zone === "inside_dhaka"}
                            className={`h-9 px-2.5 sm:px-3 text-[12px] font-semibold border rounded-[2px] text-left flex items-center justify-between gap-1 transition-[background-color,border-color,color] duration-150 ease-out ${
                              zone === "inside_dhaka"
                                ? "bg-[var(--opp-header)] text-[var(--opp-header-text)] border-[var(--opp-header)]"
                                : "bg-[var(--opp-surface-elevated)] text-[var(--opp-ink)] border-[var(--opp-border)] hover:border-[var(--opp-ink)]"
                            }`}
                          >
                            <span className="truncate">
                              {locale === "bn" ? "ঢাকার ভিতরে" : "Inside Dhaka"}
                            </span>
                            <span className="tabular-nums shrink-0">
                              {formatPriceTk(settings.delivery_inside_dhaka_tk, locale)}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setZone("outside_dhaka")}
                            aria-pressed={zone === "outside_dhaka"}
                            className={`h-9 px-2.5 sm:px-3 text-[12px] font-semibold border rounded-[2px] text-left flex items-center justify-between gap-1 transition-[background-color,border-color,color] duration-150 ease-out ${
                              zone === "outside_dhaka"
                                ? "bg-[var(--opp-header)] text-[var(--opp-header-text)] border-[var(--opp-header)]"
                                : "bg-[var(--opp-surface-elevated)] text-[var(--opp-ink)] border-[var(--opp-border)] hover:border-[var(--opp-ink)]"
                            }`}
                          >
                            <span className="truncate">
                              {locale === "bn" ? "ঢাকার বাইরে" : "Outside Dhaka"}
                            </span>
                            <span className="tabular-nums shrink-0">
                              {formatPriceTk(settings.delivery_outside_dhaka_tk, locale)}
                            </span>
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-[13px] pt-3 border-t border-[var(--color-border)]">
                        <div className="flex justify-between text-[var(--color-text-muted)]">
                          <span>{locale === "bn" ? "পণ্যের মূল্য" : "Subtotal"}</span>
                          <span className="tabular-nums font-medium text-[var(--color-text)]">
                            {formatPriceTk(cartSubtotalTk, locale)}
                          </span>
                        </div>
                        <div className="flex justify-between text-[var(--color-text-muted)]">
                          <span>
                            {locale === "bn" ? "ডেলিভারি চার্জ" : "Delivery Charge"}
                          </span>
                          <span
                            data-cart-delivery-charge="true"
                            className="tabular-nums font-semibold text-[var(--color-text)]"
                          >
                            {formatPriceTk(deliveryCharge, locale)}
                          </span>
                        </div>
                        <div className="flex justify-between text-[15px] font-bold text-[var(--color-text)] pt-2 border-t border-[var(--color-border)]">
                          <span>{locale === "bn" ? "সর্বমোট" : "Total"}</span>
                          <span
                            data-cart-total="true"
                            className="tabular-nums text-[var(--color-pine)]"
                          >
                            {formatPriceTk(estimatedTotal, locale)}
                            {hasInboxItems
                              ? locale === "bn"
                                ? " + ইনবক্স দাম"
                                : " + Inbox Price"
                              : ""}
                          </span>
                        </div>
                      </div>
                    </>
                  )}

                  {hasInboxItems && (
                    <p className="text-[12px] text-[var(--color-text-muted)]">
                      {locale === "bn"
                        ? 'ব্যাগে "ইনবক্সে দাম জানুন" পণ্য রয়েছে।'
                        : 'Includes "Price by Inbox" items.'}
                    </p>
                  )}
                </div>

                {/* Desktop CTAs */}
                <div className="hidden md:flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleProceedToCheckout}
                    data-cart-checkout="true"
                    className="h-11 w-full inline-flex items-center justify-center gap-2 bg-[var(--opp-header)] hover:bg-[var(--opp-accent)] text-[var(--opp-header-text)] text-[14px] font-semibold rounded-[2px] transition-colors"
                  >
                    <span>
                      {locale === "bn" ? "চেকআউট করুন" : "Proceed to Checkout"}
                    </span>
                    <ArrowRight
                      className="h-4 w-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </button>
                  <Link
                    href="/messages"
                    onClick={close}
                    className="h-10 w-full inline-flex items-center justify-center gap-2 border border-[#141414] text-[#141414] text-[13px] font-semibold rounded-[2px] hover:bg-[#141414] hover:text-[#F5F1EA] transition-[background-color,color] duration-150"
                  >
                    <MessageCircle
                      className="h-4 w-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>
                      {locale === "bn"
                        ? "ইন-অ্যাপ মেসেজিংয়ে অর্ডার"
                        : "Order via In-App Messaging"}
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Bottom Action Bar on Mobile (only when cart has items) */}
        {cart.length > 0 && (
          <div className="md:hidden shrink-0 border-t border-[#D8CEBD] bg-[#FFFFFF] px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] space-y-2.5">
            <div className="flex items-center justify-between text-[14px]">
              <span className="font-medium text-[#574D43]">
                {freePanjabiDelivery
                  ? locale === "bn"
                    ? "সর্বমোট"
                    : "Total"
                  : locale === "bn"
                    ? "মোট (ডেলিভারিসহ)"
                    : "Total (incl. delivery)"}
              </span>
              <span className="font-bold text-[16px] text-[#0F4C4B] tabular-nums">
                {formatPriceTk(estimatedTotal, locale)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleProceedToCheckout}
              data-cart-checkout-mobile="true"
              className="h-12 w-full inline-flex items-center justify-center gap-2 bg-[#16221F] hover:bg-[#0F4C4B] text-[#FFFFFF] text-[15px] font-semibold rounded-[3px] active:scale-[0.98] transition-[background-color,transform] duration-150"
            >
              <span>
                {locale === "bn" ? "চেকআউট করুন" : "Proceed to Checkout"}
              </span>
              <ArrowRight
                className="h-4 w-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
