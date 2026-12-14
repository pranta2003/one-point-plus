"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Drawer } from "@heroui/react";
import {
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

export function CartDrawer() {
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
    <Drawer isOpen={isCartOpen} onOpenChange={setCartOpen}>
      <Drawer.Backdrop isDismissable>
        <Drawer.Content placement="right">
          <Drawer.Dialog className="p-0 flex flex-col h-full w-full max-w-[420px] rounded-none bg-[var(--color-bg)] border-l border-[var(--color-border)]">
            <Drawer.Header className="w-full flex items-center justify-between px-5 py-4 border-b border-[var(--color-border)] bg-[var(--color-bg)] shrink-0">
              <Drawer.Heading className="text-[16px] font-bold text-[var(--color-text)] tabular-nums text-left">
                {locale === "bn"
                  ? `শপিং ব্যাগ (${cartCount})`
                  : `Shopping Bag (${cartCount})`}
              </Drawer.Heading>
              <button
                type="button"
                onClick={close}
                aria-label={locale === "bn" ? "ব্যাগ বন্ধ করুন" : "Close bag"}
                className="inline-flex items-center justify-center h-10 w-10 rounded-[2px] border border-[var(--color-border)] text-[var(--color-text)] hover:border-[var(--color-pine)] hover:bg-[var(--color-ivory)]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </Drawer.Header>

            <Drawer.Body className="p-5 flex-1 overflow-y-auto">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                  <ShoppingBag
                    className="h-6 w-6 text-[var(--color-text-muted)] mb-3"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <p className="text-[15px] font-semibold text-[var(--color-text)]">
                    {locale === "bn"
                      ? "আপনার ব্যাগ এখন খালি"
                      : "Your bag is currently empty"}
                  </p>
                  <p className="text-[13px] text-[var(--color-text-muted)] mt-1 mb-5">
                    {locale === "bn"
                      ? "উইন্টার হুডি, পোলো টি-শার্ট বা ফর্মাল শার্ট থেকে আপনার পছন্দের পণ্য যোগ করুন।"
                      : "Add Winter Hoodies, Polo T-Shirts, or Formal Shirts to place a COD order."}
                  </p>
                  <Link
                    href="/shop"
                    onClick={close}
                    className="inline-flex items-center justify-center h-11 px-6 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[var(--radius-sm)]"
                  >
                    {locale === "bn" ? "কালেকশন দেখুন" : "Browse Collection"}
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-[var(--color-border)]">
                  {cart.map((item) => (
                    <li key={item.key} className="py-4 first:pt-0 flex gap-3.5">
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
                          {item.colour} ·{" "}
                          {locale === "bn" ? "সাইজ" : "Size"} {item.size}
                        </p>
                        <p className="text-[14px] font-bold text-[var(--color-pine)] mt-1 tabular-nums">
                          {formatPriceTk(item.price_tk, locale)}
                        </p>

                        <div className="flex items-center justify-between mt-2.5">
                          <div className="inline-flex items-center border border-[var(--color-border)] rounded-[var(--radius-sm)]">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.key, item.qty - 1)}
                              aria-label={
                                locale === "bn" ? "পরিমাণ কমান" : "Decrease quantity"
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
                                locale === "bn" ? "পরিমাণ বাড়ান" : "Increase quantity"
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
                    </li>
                  ))}
                </ul>
              )}
            </Drawer.Body>

            {cart.length > 0 && (
              <Drawer.Footer className="p-5 border-t border-[var(--color-border)] bg-[var(--color-ivory)] flex flex-col gap-3.5 shrink-0">
                <div className="w-full">
                  <p className="text-[12px] font-medium text-[var(--color-text-muted)] mb-2">
                    {locale === "bn"
                      ? "ডেলিভারি জোন নির্বাচন করুন (ক্যাশ অন ডেলিভারি):"
                      : "Select Delivery Zone (Cash on Delivery):"}
                  </p>
                  <div
                    className="grid grid-cols-2 gap-2"
                    role="group"
                    aria-label={
                      locale === "bn" ? "ডেলিভারি জোন" : "Delivery Zone"
                    }
                  >
                    <button
                      type="button"
                      onClick={() => setZone("inside_dhaka")}
                      aria-pressed={zone === "inside_dhaka"}
                      className={`h-9 px-2 text-[12px] font-semibold border rounded-[var(--radius-sm)] transition-[background-color,border-color,color] duration-150 ease-out ${
                        zone === "inside_dhaka"
                          ? "bg-[var(--color-pine)] text-[var(--color-primary-contrast)] border-[var(--color-pine)]"
                          : "bg-[var(--color-bg)] text-[var(--color-text)] border-[var(--color-border)]"
                      }`}
                    >
                      {locale === "bn"
                        ? "ঢাকার ভিতরে (৮০ টাকা)"
                        : "Inside Dhaka (80 Tk)"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setZone("outside_dhaka")}
                      aria-pressed={zone === "outside_dhaka"}
                      className={`h-9 px-2 text-[12px] font-semibold border rounded-[var(--radius-sm)] transition-[background-color,border-color,color] duration-150 ease-out ${
                        zone === "outside_dhaka"
                          ? "bg-[var(--color-pine)] text-[var(--color-primary-contrast)] border-[var(--color-pine)]"
                          : "bg-[var(--color-bg)] text-[var(--color-text)] border-[var(--color-border)]"
                      }`}
                    >
                      {locale === "bn"
                        ? "ঢাকার বাইরে (১২০ টাকা)"
                        : "Outside Dhaka (120 Tk)"}
                    </button>
                  </div>
                </div>

                <div className="w-full space-y-1.5 text-[13px] pt-2 border-t border-[var(--color-border)]">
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
                    <span className="tabular-nums font-medium text-[var(--color-text)]">
                      {formatPriceTk(deliveryCharge, locale)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[15px] font-bold text-[var(--color-text)] pt-1.5 border-t border-[var(--color-border)]">
                    <span>{locale === "bn" ? "মোট (COD)" : "Total (COD)"}</span>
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
                  <p className="w-full text-[12px] text-[var(--color-text-muted)]">
                    {locale === "bn"
                      ? 'ব্যাগে "ইনবক্সে দাম জানুন" পণ্য রয়েছে। অর্ডার করলে ইনবক্স বা কলের মাধ্যমে দাম নিশ্চিত করা হবে।'
                      : 'Your bag includes "Price by Inbox" items. Final price will be confirmed via Inbox.'}
                  </p>
                )}

                <div className="w-full flex flex-col gap-2">
                  <Link
                    href={`/checkout?zone=${zone}`}
                    onClick={close}
                    className="h-11 w-full inline-flex items-center justify-center bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[var(--radius-sm)] hover:opacity-90"
                  >
                    {locale === "bn"
                      ? "ক্যাশ অন ডেলিভারি অর্ডার করুন"
                      : "Proceed to COD Checkout"}
                  </Link>
                  <a
                    href={fbUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 w-full inline-flex items-center justify-center gap-2 bg-[var(--color-fb)] text-[var(--color-primary-contrast)] text-[13px] font-semibold rounded-[var(--radius-sm)] hover:opacity-95"
                  >
                    <MessageCircle
                      className="h-4 w-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>
                      {locale === "bn"
                        ? "ফেসবুক ইনবক্সে অর্ডার করুন"
                        : "Order via Facebook Inbox"}
                    </span>
                  </a>
                </div>
              </Drawer.Footer>
            )}
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}
