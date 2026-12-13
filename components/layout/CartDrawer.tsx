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
        <Drawer.Content
          placement="right"
          className="rounded-none max-w-[420px] w-full bg-[var(--color-bg)] border-l border-[var(--color-border)]"
        >
          <Drawer.Dialog className="p-0 flex flex-col h-full">
            <Drawer.Header className="flex items-center justify-between px-4 py-3.5 border-b border-[var(--color-border)] bg-[var(--color-bg)]">
              <Drawer.Heading className="text-[16px] font-bold text-[var(--color-text)] tabular-nums">
                শপিং ব্যাগ ({cartCount})
              </Drawer.Heading>
              <button
                type="button"
                onClick={close}
                aria-label="ব্যাগ বন্ধ করুন"
                className="inline-flex items-center justify-center h-11 w-11 text-[var(--color-text)] hover:bg-[var(--color-surface)]"
              >
                <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </Drawer.Header>

            <Drawer.Body className="p-4 flex-1 overflow-y-auto">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                  <ShoppingBag
                    className="h-6 w-6 text-[var(--color-text-muted)] mb-3"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <p className="text-[15px] font-semibold text-[var(--color-text)]">
                    আপনার ব্যাগ এখন খালি
                  </p>
                  <p className="text-[13px] text-[var(--color-text-muted)] mt-1 mb-5">
                    উইন্টার হুডি, পোলো টি-শার্ট বা ফরমাল শার্ট থেকে আপনার পছন্দের পণ্য যোগ করুন।
                  </p>
                  <Link
                    href="/shop"
                    onClick={close}
                    className="inline-flex items-center justify-center h-11 px-6 bg-[var(--color-primary)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[var(--radius-sm)]"
                  >
                    কালেকশন দেখুন
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-[var(--color-border)]">
                  {cart.map((item) => (
                    <li key={item.key} className="py-3.5 flex gap-3">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={close}
                        className="w-16 aspect-[3/4] shrink-0 bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center overflow-hidden"
                      >
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.name_en}
                            width={64}
                            height={85}
                            className="h-full w-full object-cover"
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
                          {item.name_bn}
                        </Link>
                        <p className="text-[12px] text-[var(--color-text-muted)] mt-0.5">
                          {item.colour} · সাইজ {item.size}
                        </p>
                        <p className="text-[13px] font-bold text-[var(--color-text)] mt-1 tabular-nums">
                          {formatPriceTk(item.price_tk, "bn")}
                        </p>

                        <div className="flex items-center justify-between mt-2.5">
                          <div className="inline-flex items-center border border-[var(--color-border)] rounded-[var(--radius-sm)]">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.key, item.qty - 1)}
                              aria-label="পরিমাণ কমান"
                              className="h-8 w-8 inline-flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-surface)]"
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
                              aria-label="পরিমাণ বাড়ান"
                              className="h-8 w-8 inline-flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-surface)]"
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
                            <span>মুছুন</span>
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Drawer.Body>

            {cart.length > 0 && (
              <Drawer.Footer className="p-4 border-t border-[var(--color-border)] bg-[var(--color-surface)] flex flex-col gap-3">
                {/* Inside vs Outside Dhaka zone toggle */}
                <div>
                  <p className="text-[12px] font-medium text-[var(--color-text-muted)] mb-1.5">
                    ডেলিভারি জোন নির্বাচন করুন (ক্যাশ অন ডেলিভারি):
                  </p>
                  <div
                    className="grid grid-cols-2 gap-2"
                    role="group"
                    aria-label="ডেলিভারি জোন"
                  >
                    <button
                      type="button"
                      onClick={() => setZone("inside_dhaka")}
                      aria-pressed={zone === "inside_dhaka"}
                      className={`h-9 px-2 text-[12px] font-medium border rounded-[var(--radius-sm)] transition-[background-color,border-color,color] duration-150 ease-out ${
                        zone === "inside_dhaka"
                          ? "bg-[var(--color-primary)] text-[var(--color-primary-contrast)] border-[var(--color-primary)]"
                          : "bg-[var(--color-bg)] text-[var(--color-text)] border-[var(--color-border)]"
                      }`}
                    >
                      ঢাকার ভিতরে (৮০ টাকা)
                    </button>
                    <button
                      type="button"
                      onClick={() => setZone("outside_dhaka")}
                      aria-pressed={zone === "outside_dhaka"}
                      className={`h-9 px-2 text-[12px] font-medium border rounded-[var(--radius-sm)] transition-[background-color,border-color,color] duration-150 ease-out ${
                        zone === "outside_dhaka"
                          ? "bg-[var(--color-primary)] text-[var(--color-primary-contrast)] border-[var(--color-primary)]"
                          : "bg-[var(--color-bg)] text-[var(--color-text)] border-[var(--color-border)]"
                      }`}
                    >
                      ঢাকার বাইরে (১২০ টাকা)
                    </button>
                  </div>
                </div>

                {/* Live Totals */}
                <div className="space-y-1 text-[13px] pt-1 border-t border-[var(--color-border)]">
                  <div className="flex justify-between text-[var(--color-text-muted)]">
                    <span>পণ্যের মূল্য</span>
                    <span className="tabular-nums font-medium text-[var(--color-text)]">
                      {cartSubtotalTk} Tk
                    </span>
                  </div>
                  <div className="flex justify-between text-[var(--color-text-muted)]">
                    <span>ডেলিভারি চার্জ</span>
                    <span className="tabular-nums font-medium text-[var(--color-text)]">
                      {deliveryCharge} Tk
                    </span>
                  </div>
                  <div className="flex justify-between text-[15px] font-bold text-[var(--color-text)] pt-1 border-t border-[var(--color-border)]">
                    <span>মোট (COD)</span>
                    <span className="tabular-nums">
                      {estimatedTotal} Tk
                      {hasInboxItems ? " + ইনবক্স দাম" : ""}
                    </span>
                  </div>
                </div>

                {hasInboxItems && (
                  <p className="text-[12px] text-[var(--color-accent)]">
                    ব্যাগে &ldquo;ইনবক্সে দাম জানুন&rdquo; পণ্য রয়েছে। অর্ডার করলে আমাদের টিম বা ফেসবুক ইনবক্সে দাম নিশ্চিত করা হবে।
                  </p>
                )}

                <div className="grid grid-cols-1 gap-2">
                  <Link
                    href={`/checkout?zone=${zone}`}
                    onClick={close}
                    className="h-11 w-full inline-flex items-center justify-center bg-[var(--color-primary)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[var(--radius-sm)] hover:opacity-90"
                  >
                    ক্যাশ অন ডেলিভারি অর্ডার করুন
                  </Link>
                  <a
                    href={fbUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 w-full inline-flex items-center justify-center gap-2 bg-[var(--color-bg)] text-[var(--color-fb)] border border-[var(--color-fb)] text-[13px] font-semibold rounded-[var(--radius-sm)] hover:bg-[var(--color-surface)]"
                  >
                    <MessageCircle
                      className="h-4 w-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>Order via Facebook Inbox</span>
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
