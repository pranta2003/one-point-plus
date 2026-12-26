"use client";

import React from "react";
import Link from "next/link";

interface FooterLinkColumnsProps {
  locale: "bn" | "en";
  fbUrl: string;
}

export function FooterLinkColumns({ locale, fbUrl }: FooterLinkColumnsProps) {
  const openCookiePreferences = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("opp:open-cookie-preferences"));
    }
  };

  const headingClass = `text-[13px] sm:text-[14px] font-bold uppercase tracking-[0.1em] text-[#141414] mb-4 ${
    locale === "en" ? "font-brand" : ""
  }`;
  const linkClass =
    "inline-block text-[15.5px] sm:text-[16px] leading-[1.7] text-[#403830] hover:text-[#C8102E] underline decoration-transparent hover:decoration-[#C8102E] underline-offset-4 transition-colors duration-150";
  const followLinkClass =
    "inline-flex items-center gap-1.5 text-[15.5px] sm:text-[16px] leading-[1.7] text-[#141414] underline decoration-[#141414]/30 hover:text-[#C8102E] hover:decoration-[#C8102E] underline-offset-4 transition-colors duration-150";

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 lg:gap-10">
      {/* Column 1: Shop */}
      <div>
        <h2 className={headingClass}>
          {locale === "bn" ? "শপ" : "Shop"}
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

      {/* Column 2: Customer Care */}
      <div>
        <h2 className={headingClass}>
          {locale === "bn" ? "গ্রাহক সেবা" : "Customer Care"}
        </h2>
        <ul className="space-y-2.5">
          <li>
            <Link href="/contact" className={linkClass}>
              {locale === "bn" ? "অর্ডার হেল্প ও যোগাযোগ" : "Contact & Order Help"}
            </Link>
          </li>
          <li>
            <Link href="/delivery-cod" className={linkClass}>
              {locale === "bn" ? "ডেলিভারি ও ক্যাশ অন ডেলিভারি" : "Delivery & Cash on Delivery"}
            </Link>
          </li>
          <li>
            <Link href="/fabric-guide" className={linkClass}>
              {locale === "bn" ? "সাইজ ও ফ্যাব্রিক গাইড" : "Size & Fabric Guide"}
            </Link>
          </li>
          <li>
            <Link href="/delivery-cod#exchange" className={linkClass}>
              {locale === "bn" ? "রিটার্ন ও সাইজ এক্সচেঞ্জ" : "Returns & Exchange"}
            </Link>
          </li>
          <li>
            <Link href="/profile" className={linkClass}>
              {locale === "bn" ? "আমার অর্ডার" : "My Orders"}
            </Link>
          </li>
          <li>
            <Link href="/messages" className={linkClass}>
              {locale === "bn" ? "ডাইরেক্ট মেসেজ" : "Direct Messages"}
            </Link>
          </li>
        </ul>
      </div>

      {/* Column 3: Company & Policies */}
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
              {locale === "bn" ? "শর্তাবলী" : "Terms of Service"}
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

      {/* Column 4: Connect */}
      <div>
        <h2 className={headingClass}>
          {locale === "bn" ? "সংযোগ" : "Connect"}
        </h2>
        <ul className="space-y-2.5">
          <li>
            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={followLinkClass}
            >
              <span>{locale === "bn" ? "ফেসবুক" : "Facebook"}</span>
              <span aria-hidden="true" className="text-[11px]">↗</span>
            </a>
          </li>
          <li>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className={followLinkClass}
            >
              <span>{locale === "bn" ? "ইনস্টাগ্রাম" : "Instagram"}</span>
              <span aria-hidden="true" className="text-[11px]">↗</span>
            </a>
          </li>
          <li>
            <Link href="/messages" className={followLinkClass}>
              <span>{locale === "bn" ? "সরাসরি মেসেজ" : "Direct Message"}</span>
              <span aria-hidden="true" className="text-[11px]">↗</span>
            </Link>
          </li>
        </ul>
        <p className="mt-5 text-[14px] text-[#574D43]">
          {locale === "bn" ? "ঢাকা, বাংলাদেশ" : "Dhaka, Bangladesh"}
        </p>
      </div>
    </div>
  );
}
