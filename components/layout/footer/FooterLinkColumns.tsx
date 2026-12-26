"use client";

import React from "react";
import Link from "next/link";

interface FooterLinkColumnsProps {
  locale: "bn" | "en";
}

export function FooterLinkColumns({ locale }: FooterLinkColumnsProps) {
  const openCookiePreferences = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("opp:open-cookie-preferences"));
    }
  };

  const headingClass = `text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#E2C15A] mb-3.5 ${
    locale === "en" ? "font-brand" : ""
  }`;
  const linkClass =
    "text-[13px] text-[#C4CEC8] hover:text-[#FAF7F2] hover:underline underline-offset-4 transition-colors";

  return (
    <>
      {/* Column 2: Shop */}
      <div>
        <h2 className={headingClass}>
          {locale === "bn" ? "শপ কালেকশন" : "Shop"}
        </h2>
        <ul className="space-y-2.5">
          <li>
            <Link href="/shop/winter-collection" className={linkClass}>
              {locale === "bn" ? "উইন্টার কালেকশন" : "Winter Collection"}
            </Link>
          </li>
          <li>
            <Link href="/shop/polo-t-shirts" className={linkClass}>
              {locale === "bn" ? "পোলো টি-শার্ট" : "Polo T-Shirts"}
            </Link>
          </li>
          <li>
            <Link href="/shop/t-shirts" className={linkClass}>
              {locale === "bn" ? "ক্যাজুয়াল টি-শার্ট" : "Casual T-Shirts"}
            </Link>
          </li>
          <li>
            <Link href="/shop/formal-shirts" className={linkClass}>
              {locale === "bn" ? "ফর্মাল ও সিল্ক শার্ট" : "Formal & Silk Shirts"}
            </Link>
          </li>
          <li>
            <Link href="/shop/babys-clothing" className={linkClass}>
              {locale === "bn" ? "বেবি কালেকশন" : "Baby Collection"}
            </Link>
          </li>
          <li>
            <Link href="/shop?sort=newest" className={linkClass}>
              {locale === "bn" ? "নতুন কালেকশন" : "New Arrivals"}
            </Link>
          </li>
        </ul>
      </div>

      {/* Column 3: Customer Care */}
      <div>
        <h2 className={headingClass}>
          {locale === "bn" ? "কাস্টমার কেয়ার" : "Customer Care"}
        </h2>
        <ul className="space-y-2.5">
          <li>
            <Link href="/contact" className={linkClass}>
              {locale === "bn" ? "অর্ডার হেল্প ও যোগাযোগ" : "Order Help & Contact"}
            </Link>
          </li>
          <li>
            <Link href="/delivery-cod" className={linkClass}>
              {locale === "bn" ? "ডেলিভারি ও ক্যাশ অন ডেলিভারি" : "Delivery & COD"}
            </Link>
          </li>
          <li>
            <Link href="/fabric-guide" className={linkClass}>
              {locale === "bn" ? "সাইজ ও ফ্যাব্রিক গাইড" : "Size & Fabric Guide"}
            </Link>
          </li>
          <li>
            <Link href="/delivery-cod#exchange" className={linkClass}>
              {locale === "bn" ? "রিটার্ন ও সাইজ এক্সচেঞ্জ" : "Return & Exchange"}
            </Link>
          </li>
          <li>
            <Link href="/profile" className={linkClass}>
              {locale === "bn" ? "অর্ডার ট্র্যাক / আমার অর্ডার" : "Track / My Orders"}
            </Link>
          </li>
          <li>
            <Link href="/messages" className={linkClass}>
              {locale === "bn" ? "ডাইরেক্ট মেসেজ" : "Direct Messages"}
            </Link>
          </li>
        </ul>
      </div>

      {/* Column 4: Company & Policies */}
      <div>
        <h2 className={headingClass}>
          {locale === "bn" ? "প্রতিষ্ঠান ও নীতিমালা" : "Company & Policies"}
        </h2>
        <ul className="space-y-2.5">
          <li>
            <Link href="/about" className={linkClass}>
              {locale === "bn" ? "One Point Plus সম্পর্কে" : "About One Point Plus"}
            </Link>
          </li>
          <li>
            <Link href="/privacy-policy" className={linkClass}>
              {locale === "bn" ? "প্রাইভেসি পলিসি" : "Privacy Policy"}
            </Link>
          </li>
          <li>
            <Link href="/terms" className={linkClass}>
              {locale === "bn" ? "শর্তাবলী ও নীতিমালা" : "Terms & Conditions"}
            </Link>
          </li>
          <li>
            <button
              type="button"
              onClick={openCookiePreferences}
              className={`${linkClass} text-left`}
            >
              {locale === "bn" ? "কুকি পছন্দসমূহ" : "Cookie Preferences"}
            </button>
          </li>
        </ul>
      </div>
    </>
  );
}
