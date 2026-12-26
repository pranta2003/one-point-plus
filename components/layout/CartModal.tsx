"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Modal } from "@heroui/react";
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
import { formatPriceTk, getDeliveryChargeTk } from "@/lib/format";
import { getFacebookPageUrl } from "@/lib/facebook";

export function CartModal() {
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
  } = useStore();

  const [zone, setZone] = useState<DeliveryZone>("inside_dhaka");

  const deliveryCharge = getDeliveryChargeTk(
    zone,
    settings.delivery_inside_dhaka_tk,
    settings.delivery_outside_dhaka_tk
  );
  const estimatedTotal = cartSubtotalTk + deliveryCharge;
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);

  const close = () => setCartOpen(false);

  return (
    <Modal isOpen={isCartOpen} onOpenChange={setCartOpen}>
      <Modal.Backdrop isDismissable>
        <Modal.Container size="lg" placement="center" className="p-3 sm:p-4">
          <Modal.Dialog className="w-full max-w-3xl p-0 rounded-[4px] border border-[var(--opp-border)] bg-[var(--opp-surface-elevated)] overflow-hidden">
            {/* Balanced Header: Left Title, Right Close Button */}
            <Modal.Header className="w-full flex items-center justify-between px-5 py-4 border-b border-[var(--opp-border)] bg-[var(--opp-bg)]">
              <Modal.Heading className="text-[17px] font-bold text-[var(--opp-ink)] tabular-nums">
                {locale === "bn"
                  ? `শপিং ব্যাগ (${cartCount})`
                  : `Shopping Bag (${cartCount})`}
              </Modal.Heading>
              <button
                type="button"
                onClick={close}
                aria-label={locale === "bn" ? "ব্যাগ বন্ধ করুন" : "Close bag"}
                className="h-9 w-9 inline-flex items-center justify-center border border-[var(--opp-border)] bg-[var(--opp-surface-elevated)] rounded-[2px] text-[var(--opp-ink)] hover:border-[var(--opp-ink)] hover:bg-[var(--opp-surface)] transition-colors"
              >
                <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </Modal.Header>

            <Modal.Body data-lenis-prevent className="p-0">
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
                  {/* Left Column: Scrollable Cart Items */}
                  <div className="md:col-span-7 p-5 max-h-[420px] overflow-y-auto bg-[var(--opp-surface-elevated)] divide-y divide-[var(--opp-border)]">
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
                              alt={
                                locale === "bn" ? item.name_bn : item.name_en
                              }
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
                            {item.colour} · {locale === "bn" ? "সাইজ" : "Size"}{" "}
                            {item.size}
                          </p>
                          <p className="text-[14px] font-bold text-[var(--color-pine)] mt-1 tabular-nums">
                            {formatPriceTk(item.price_tk, locale)}
                          </p>

                          <div className="flex items-center justify-between mt-2.5">
                            <div className="inline-flex items-center border border-[var(--color-border)] rounded-[2px]">
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQty(item.key, item.qty - 1)
                                }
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
                                onClick={() =>
                                  updateCartQty(item.key, item.qty + 1)
                                }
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
                              <span>
                                {locale === "bn" ? "মুছুন" : "Remove"}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Right Column: Delivery Zone, Summary, Checkout CTA */}
                  <div className="md:col-span-5 p-5 bg-[var(--opp-surface)] border-t md:border-t-0 md:border-l border-[var(--opp-border)] flex flex-col justify-between gap-4">
                    <div className="space-y-4">
                      <div>
                        <p className="text-[12px] font-semibold text-[var(--opp-muted)] mb-2">
                          {locale === "bn"
                            ? "ডেলিভারি জোন নির্বাচন করুন:"
                            : "Select Delivery Zone:"}
                        </p>
                        <div
                          className="grid grid-cols-1 gap-2"
                          role="group"
                          aria-label={
                            locale === "bn" ? "ডেলিভারি জোন" : "Delivery Zone"
                          }
                        >
                          <button
                            type="button"
                            onClick={() => setZone("inside_dhaka")}
                            aria-pressed={zone === "inside_dhaka"}
                            className={`h-9 px-3 text-[12px] font-semibold border rounded-[2px] text-left flex items-center justify-between transition-[background-color,border-color,color] duration-150 ease-out ${
                              zone === "inside_dhaka"
                                ? "bg-[var(--opp-header)] text-[var(--opp-header-text)] border-[var(--opp-header)]"
                                : "bg-[var(--opp-surface-elevated)] text-[var(--opp-ink)] border-[var(--opp-border)] hover:border-[var(--opp-ink)]"
                            }`}
                          >
                            <span>
                              {locale === "bn"
                                ? "ঢাকার ভিতরে"
                                : "Inside Dhaka"}
                            </span>
                            <span className="tabular-nums">
                              {locale === "bn" ? "৮০ টাকা" : "80 Tk"}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setZone("outside_dhaka")}
                            aria-pressed={zone === "outside_dhaka"}
                            className={`h-9 px-3 text-[12px] font-semibold border rounded-[2px] text-left flex items-center justify-between transition-[background-color,border-color,color] duration-150 ease-out ${
                              zone === "outside_dhaka"
                                ? "bg-[var(--opp-header)] text-[var(--opp-header-text)] border-[var(--opp-header)]"
                                : "bg-[var(--opp-surface-elevated)] text-[var(--opp-ink)] border-[var(--opp-border)] hover:border-[var(--opp-ink)]"
                            }`}
                          >
                            <span>
                              {locale === "bn"
                                ? "ঢাকার বাইরে (সারা দেশ)"
                                : "Outside Dhaka"}
                            </span>
                            <span className="tabular-nums">
                              {locale === "bn" ? "১২০ টাকা" : "120 Tk"}
                            </span>
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-[13px] pt-3 border-t border-[var(--color-border)]">
                        <div className="flex justify-between text-[var(--color-text-muted)]">
                          <span>
                            {locale === "bn" ? "পণ্যের মূল্য" : "Subtotal"}
                          </span>
                          <span className="tabular-nums font-medium text-[var(--color-text)]">
                            {formatPriceTk(cartSubtotalTk, locale)}
                          </span>
                        </div>
                        <div className="flex justify-between text-[var(--color-text-muted)]">
                          <span>
                            {locale === "bn"
                              ? "ডেলিভারি চার্জ"
                              : "Delivery Charge"}
                          </span>
                          <span className="tabular-nums font-medium text-[var(--color-text)]">
                            {formatPriceTk(deliveryCharge, locale)}
                          </span>
                        </div>
                        <div className="flex justify-between text-[15px] font-bold text-[var(--color-text)] pt-2 border-t border-[var(--color-border)]">
                          <span>{locale === "bn" ? "মোট" : "Total"}</span>
                          <span className="tabular-nums text-[var(--color-pine)]">
                            {formatPriceTk(estimatedTotal, locale)}
                            {hasInboxItems
                              ? locale === "bn"
                                ? " + ইনবক্স দাম"
                                : " + Inbox Price"
                              : ""}
                          </span>
                        </div>
                      </div>

                      {hasInboxItems && (
                        <p className="text-[12px] text-[var(--color-text-muted)]">
                          {locale === "bn"
                            ? 'ব্যাগে "ইনবক্সে দাম জানুন" পণ্য রয়েছে।'
                            : 'Includes "Price by Inbox" items.'}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <Link
                        href={`/checkout?zone=${zone}`}
                        onClick={close}
                        className="h-11 w-full inline-flex items-center justify-center gap-2 bg-[var(--opp-header)] hover:bg-[var(--opp-accent)] text-[var(--opp-header-text)] text-[14px] font-semibold rounded-[2px] transition-colors"
                      >
                        <span>
                          {locale === "bn"
                            ? "চেকআউট করুন"
                            : "Proceed to Checkout"}
                        </span>
                        <ArrowRight
                          className="h-4 w-4"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </Link>
                      <Link
                        href="/messages"
                        onClick={() => setCartOpen(false)}
                        className="h-10 w-full inline-flex items-center justify-center gap-2 border border-[#122536] text-[#122536] text-[13px] font-semibold rounded-[2px] hover:bg-[#122536] hover:text-[#EAF1F6] transition-[background-color,color] duration-150"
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
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
