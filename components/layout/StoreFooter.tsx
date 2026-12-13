"use client";

import React from "react";
import Link from "next/link";
import { MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { getFacebookPageUrl } from "@/lib/facebook";

export function StoreFooter() {
  const { settings } = useStore();
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);

  return (
    <footer className="mt-12 border-t border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)]">
      {/* Hairline Trust Strip (Brand Report Facts Only) */}
      <div className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 text-[13px]">
          <div className="flex items-center gap-2">
            <Truck
              className="h-4 w-4 shrink-0 text-[var(--color-text)]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>
              সারা দেশে ক্যাশ অন ডেলিভারি: ঢাকার ভিতরে {settings.delivery_inside_dhaka_tk} Tk · ঢাকার বাইরে {settings.delivery_outside_dhaka_tk} Tk
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-4 w-4 shrink-0 text-[var(--color-text)]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>ডেলিভারির আগে প্রতিটি পোশাক কোয়ালিটি চেক করা হয়</span>
          </div>

          <div className="flex items-center gap-2">
            <MessageCircle
              className="h-4 w-4 shrink-0 text-[var(--color-fb)]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium underline underline-offset-4 hover:opacity-80"
            >
              One Point Plus ফেসবুক ইনবক্সে অর্ডার
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <Link
            href="/"
            className="font-brand inline-block text-[18px] font-bold tracking-[0.04em] text-[var(--color-text)]"
          >
            ONE POINT PLUS
          </Link>
          <p className="text-[14px] leading-relaxed text-[var(--color-text-muted)] max-w-[52ch]">
            নতুন পেজ, নতুন শুরু, কিন্তু আমাদের প্রতিশ্রুতি একটাই: ভালো মানের পোশাক, সঠিক দামে, নিশ্চিন্তে কেনাকাটা।
          </p>
          <div className="pt-1">
            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-10 px-4 bg-[var(--color-fb)] text-[var(--color-primary-contrast)] text-[13px] font-semibold rounded-[var(--radius-sm)] hover:opacity-95"
            >
              <MessageCircle
                className="h-4 w-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>Order via Facebook Inbox</span>
            </a>
          </div>
        </div>

        <div>
          <h2 className="font-brand text-[14px] font-bold text-[var(--color-text)] mb-3">
            Shop
          </h2>
          <ul className="space-y-2 text-[13px] text-[var(--color-text-muted)]">
            <li>
              <Link href="/shop/winter-collection" className="hover:text-[var(--color-text)] hover:underline">
                Winter Collection
              </Link>
            </li>
            <li>
              <Link href="/shop/polo-t-shirts" className="hover:text-[var(--color-text)] hover:underline">
                Polo T-Shirts (650 Tk)
              </Link>
            </li>
            <li>
              <Link href="/shop/t-shirts" className="hover:text-[var(--color-text)] hover:underline">
                Casual T-Shirts (600 Tk)
              </Link>
            </li>
            <li>
              <Link href="/shop/formal-shirts" className="hover:text-[var(--color-text)] hover:underline">
                Formal &amp; Silk Shirts
              </Link>
            </li>
            <li>
              <Link href="/shop/babys-clothing" className="hover:text-[var(--color-text)] hover:underline">
                Baby&apos;s Clothing
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-brand text-[14px] font-bold text-[var(--color-text)] mb-3">
            Information
          </h2>
          <ul className="space-y-2 text-[13px] text-[var(--color-text-muted)]">
            <li>
              <Link href="/fabric-guide" className="hover:text-[var(--color-text)] hover:underline">
                Fabric Guide (ফ্যাব্রিক গাইড)
              </Link>
            </li>
            <li>
              <Link href="/delivery-cod" className="hover:text-[var(--color-text)] hover:underline">
                Delivery &amp; COD Policy
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[var(--color-text)] hover:underline">
                About One Point Plus
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[var(--color-text)] hover:underline">
                Order Help / Contact
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-[var(--color-text)] hover:underline">
                Owner Admin
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[var(--color-border)]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[12px] text-[var(--color-text-muted)]">
          <p className="font-brand">
            &copy; 2026 One Point Plus. Bangladesh.
          </p>
          <p>
            Cash on Delivery Nationwide · Facebook Page ID: {settings.facebook_page_id}
          </p>
        </div>
      </div>
    </footer>
  );
}
