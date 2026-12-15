"use client";

import React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  PackageCheck,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { getFacebookPageUrl } from "@/lib/facebook";
import { formatPriceTk } from "@/lib/format";

export function DeliveryCodView() {
  const { locale, settings } = useStore();
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);
  const inside = settings.delivery_inside_dhaka_tk;
  const outside = settings.delivery_outside_dhaka_tk;

  const steps = [
    {
      icon: ClipboardList,
      titleBn: "অর্ডার করুন",
      titleEn: "Place your order",
      bodyBn:
        "ওয়েবসাইটের চেকআউট থেকে অথবা ফেসবুক ইনবক্সে পণ্য, রঙ ও সাইজ জানিয়ে অর্ডার করুন।",
      bodyEn:
        "Order through website checkout, or message the product, colour and size on Facebook Inbox.",
    },
    {
      icon: PackageCheck,
      titleBn: "ডেলিভারির আগে কোয়ালিটি চেক",
      titleEn: "Quality check before dispatch",
      bodyBn:
        "পাঠানোর আগে প্রতিটি পোশাক হাতে ধরে যাচাই করা হয়।",
      bodyEn: "Every garment is hand-checked before it is dispatched.",
    },
    {
      icon: Truck,
      titleBn: "সারা দেশে ডেলিভারি",
      titleEn: "Nationwide delivery",
      bodyBn:
        "ঢাকার ভিতরে ও ঢাকার বাইরে—সারা বাংলাদেশে ডেলিভারি সুবিধা।",
      bodyEn:
        "Delivery available inside and outside Dhaka, across Bangladesh.",
    },
    {
      icon: CheckCircle2,
      titleBn: "পণ্য হাতে পেয়ে পেমেন্ট",
      titleEn: "Pay on handover",
      bodyBn:
        "পার্সেল হাতে পেয়ে ডেলিভারি ম্যানকে মোট টাকা পরিশোধ করুন—আগে কোনো অগ্রিম পেমেন্ট নয়।",
      bodyEn:
        "Pay the delivery rider only when your parcel is in your hands — no advance payment.",
    },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-6 sm:py-8 space-y-10">
      <div className="border-b border-[var(--color-border)] pb-5 max-w-[68ch]">
        <nav
          aria-label="Breadcrumb"
          className="text-[12px] text-[var(--color-text-muted)] mb-1 flex items-center gap-1.5"
        >
          <Link href="/" className="hover:underline">
            {locale === "bn" ? "হোম" : "Home"}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[var(--color-text)] font-medium">
            {locale === "bn" ? "ডেলিভারি ও ক্যাশ অন ডেলিভারি" : "Delivery & COD"}
          </span>
        </nav>
        <h1 className="text-[24px] sm:text-[32px] font-bold text-[var(--color-text)]">
          {locale === "bn"
            ? "ডেলিভারি ও ক্যাশ অন ডেলিভারি (COD)"
            : "Delivery & Cash on Delivery (COD)"}
        </h1>
        <p className="text-[15px] leading-[1.85] text-[var(--color-text-muted)] mt-2">
          {locale === "bn"
            ? "One Point Plus থেকে সারা দেশে ক্যাশ অন ডেলিভারি: পণ্য হাতে পেয়ে পেমেন্ট করুন। ডেলিভারি চার্জ এলাকা অনুযায়ী নির্ধারিত—ঢাকার ভিতরে ও বাইরের হার নিচে দেওয়া আছে।"
            : "Cash on Delivery nationwide from One Point Plus: pay when your item reaches your hands. Delivery charges depend on zone — inside and outside Dhaka rates are listed below."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-x-8 gap-y-8 items-start">
        <div className="lg:col-span-3 space-y-8">
          <section aria-label={locale === "bn" ? "ডেলিভারি চার্জ" : "Delivery Charge"}>
            <h2 className="text-[20px] sm:text-[24px] font-bold text-[var(--color-text)] mb-3">
              {locale === "bn" ? "ডেলিভারি চার্জ" : "Delivery Charge"}
            </h2>
            <div className="border border-[var(--color-border)] overflow-hidden">
              <table className="w-full text-left text-[14px]">
                <thead>
                  <tr className="bg-[var(--color-pine)] text-[var(--color-primary-contrast)]">
                    <th scope="col" className="px-4 py-3 font-semibold">
                      {locale === "bn" ? "ডেলিভারি এলাকা" : "Delivery Zone"}
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      {locale === "bn" ? "চার্জ" : "Charge"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  <tr className="bg-[var(--color-bg)]">
                    <th scope="row" className="px-4 py-3.5 font-semibold text-[var(--color-text)]">
                      {locale === "bn" ? "ঢাকার ভিতরে (Inside Dhaka)" : "Inside Dhaka"}
                    </th>
                    <td className="px-4 py-3.5 tabular-nums font-bold text-[var(--color-text)]">
                      {formatPriceTk(inside, locale)}
                    </td>
                  </tr>
                  <tr className="bg-[var(--color-ivory)]">
                    <th scope="row" className="px-4 py-3.5 font-semibold text-[var(--color-text)]">
                      {locale === "bn" ? "ঢাকার বাইরে (Outside Dhaka)" : "Outside Dhaka"}
                    </th>
                    <td className="px-4 py-3.5 tabular-nums font-bold text-[var(--color-text)]">
                      {formatPriceTk(outside, locale)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-[13px] leading-relaxed text-[var(--color-text-muted)] mt-2.5">
              {locale === "bn"
                ? "চেকআউটে এলাকা বাছাই করলেই মোট হিসাব (পণ্যের দাম + ডেলিভারি চার্জ) সঙ্গে সঙ্গে দেখতে পাবেন।"
                : "Choose your zone at checkout and the total (item price + delivery charge) updates instantly."}
            </p>
          </section>

          <section
            aria-label={
              locale === "bn" ? "মোট হিসাব কীভাবে হয়" : "How the Total Works"
            }
          >
            <h2 className="text-[18px] font-bold text-[var(--color-text)] mb-3">
              {locale === "bn" ? "মোট হিসাব কীভাবে হয়" : "How the Total Works"}
            </h2>
            <div className="border border-[var(--color-border)] bg-[var(--color-bg)] p-5 space-y-3 text-[14px] leading-relaxed text-[var(--color-text-muted)]">
              <p>
                {locale === "bn" ? (
                  <>
                    <span className="font-semibold text-[var(--color-text)]">
                      মোট = পণ্যের দাম + ডেলিভারি চার্জ।
                    </span>{" "}
                    উদাহরণ: ৯৫০ টাকার হুডি + {formatPriceTk(inside, "bn")}{" "}
                    (ঢাকার ভিতরে ডেলিভারি) ={" "}
                    <span className="tabular-nums font-semibold text-[var(--color-text)]">
                      {formatPriceTk(950 + inside, "bn")}
                    </span>
                    ।
                  </>
                ) : (
                  <>
                    <span className="font-semibold text-[var(--color-text)]">
                      Total = item price + delivery charge.
                    </span>{" "}
                    Example: a 950 Tk hoodie inside Dhaka totals{" "}
                    <span className="tabular-nums font-semibold text-[var(--color-text)]">
                      {formatPriceTk(950 + inside, "en")}
                    </span>
                    .
                  </>
                )}
              </p>
              <p>
                {locale === "bn"
                  ? "“ইনবক্সে দাম জানুন” লেখা পণ্যের ক্ষেত্রে নির্দিষ্ট মোট হিসাব হয় না—ফেসবুক ইনবক্সে দাম নিশ্চিত করে তারপর অর্ডার চূড়ান্ত করুন।"
                  : "For “Price by Inbox” items there is no fixed total — confirm the price on Facebook Inbox first, then finalise your order."}
              </p>
            </div>
          </section>

          <section
            aria-label={
              locale === "bn" ? "কীভাবে কাজ করে" : "How COD Works"
            }
          >
            <h2 className="text-[18px] font-bold text-[var(--color-text)] mb-3">
              {locale === "bn" ? "কীভাবে কাজ করে" : "How It Works"}
            </h2>
            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li
                    key={step.titleBn}
                    className="border border-[var(--color-border)] bg-[var(--color-bg)] p-4 flex gap-3"
                  >
                    <Icon
                      className="h-5 w-5 shrink-0 text-[var(--color-pine)] mt-0.5"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>
                      <span className="block text-[14px] font-semibold text-[var(--color-text)]">
                        {locale === "bn"
                          ? ["১", "২", "৩", "৪"][index]
                          : index + 1}
                        {". "}
                        {locale === "bn" ? step.titleBn : step.titleEn}
                      </span>
                      <span className="block text-[13px] leading-relaxed text-[var(--color-text-muted)] mt-1">
                        {locale === "bn" ? step.bodyBn : step.bodyEn}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        <aside className="lg:col-span-2 space-y-5">
          <div className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-5 space-y-3">
            <h2 className="text-[15px] font-bold text-[var(--color-text)]">
              {locale === "bn"
                ? "ইনবক্স প্রাইসের পণ্য অর্ডার"
                : "Ordering Price-by-Inbox Items"}
            </h2>
            <p className="text-[13px] leading-relaxed text-[var(--color-text-muted)]">
              {locale === "bn"
                ? "ফর্মাল শার্ট, উইন্টার জ্যাকেট, সোয়েটশার্ট, সিল্ক শার্ট, উল সোয়েটার ও বেবি ক্লথিংয়ের কিছু পণ্যে লেখা থাকে “ইনবক্সে দাম জানুন”। ফেসবুক ইনবক্সে পণ্য, রঙ ও সাইজ জানিয়ে দাম নিশ্চিত করুন।"
                : "Some items — formal shirts, winter jackets, sweatshirts, silk shirts, wool sweaters and parts of the baby range — show “Price by Inbox”. Message us on Facebook Inbox with the product, colour and size to confirm the price."}
            </p>
            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 h-11 w-full px-5 bg-[var(--color-fb)] text-[var(--color-primary-contrast)] text-[13px] font-semibold rounded-[var(--radius-sm)] hover:opacity-95 transition-[opacity] duration-150 ease-out"
            >
              <MessageCircle
                className="h-4 w-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>
                {locale === "bn"
                  ? "ফেসবুক ইনবক্সে মেসেজ করুন"
                  : "Message on Facebook Inbox"}
              </span>
            </a>
          </div>

          <div
            role="note"
            className="border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface)] p-5 space-y-2"
          >
            <h2 className="text-[15px] font-bold text-[var(--color-text)]">
              {locale === "bn"
                ? "রিটার্ন / এক্সচেঞ্জ নীতি"
                : "Return / Exchange Policy"}{" "}
              <span className="inline-block align-middle px-2 py-0.5 ml-1 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[11px] font-bold tracking-wide">
                TBD
              </span>
            </h2>
            <p className="text-[13px] leading-relaxed text-[var(--color-text-muted)]">
              {locale === "bn"
                ? "রিটার্ন ও এক্সচেঞ্জ সংক্রান্ত আমাদের নীতি এখনো প্রকাশ হয়নি—এটি শীঘ্রই যুক্ত হবে (TBD)।"
                : "Our return & exchange policy has not been published yet — it will be added soon (TBD)."}
            </p>
            <p className="text-[13px] leading-relaxed text-[var(--color-text-muted)]">
              {locale === "bn"
                ? "পণ্য নিয়ে কোনো প্রশ্ন বা সমস্যা থাকলে অর্ডারের পর ফেসবুক ইনবক্সে মেসেজ করে জানান, আমরা সাহায্য করব।"
                : "If you have any question or issue with an item, message us on Facebook Inbox after ordering and we will help."}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
