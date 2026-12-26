"use client";

import React from "react";

interface FooterLegalBarProps {
  locale: "bn" | "en";
}

const BADGE_CLASS =
  "bg-[#F2ECE1] border border-[#141414]/15 rounded-[3px] h-[32px] px-2.5 inline-flex items-center justify-center gap-1.5 shrink-0";

export function FooterLegalBar({ locale }: FooterLegalBarProps) {
  return (
    <div className="border-t border-[#C5B9A7]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-6 pb-24 lg:py-8 lg:pr-24 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <p className="text-[13.5px] sm:text-[14px] font-medium text-[#141414] leading-relaxed">
          {locale === "bn"
            ? "© ২০২৬ One Point Plus। সর্বস্বত্ব সংরক্ষিত।"
            : "© 2026 One Point Plus. All rights reserved."}
        </p>

        <div
          className="flex flex-wrap items-center gap-2 pr-4 lg:pr-0"
          aria-label={
            locale === "bn" ? "পেমেন্ট মাধ্যমসমূহ" : "Accepted payment methods"
          }
        >
          {/* 1. bKash */}
          <span className={BADGE_CLASS} title="bKash" aria-label="bKash">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path d="M4 5L14 10L9 14L4 5Z" fill="#E2136E" />
              <path d="M14 10L21 7L16 15L9 14L14 10Z" fill="#C20E5D" />
              <path d="M9 14L16 15L12 20L9 14Z" fill="#E2136E" />
            </svg>
            <span className="text-[12px] font-bold tracking-tight text-[#E2136E] leading-none">
              bKash
            </span>
          </span>

          {/* 2. Nagad */}
          <span className={BADGE_CLASS} title="Nagad" aria-label="Nagad">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9.5" fill="#F7941D" />
              <path
                d="M12.5 5.5C9.5 8 8.5 11.5 10.5 15C11.5 16.5 13.5 17.5 15 17.5C13.5 15.5 13.5 13 15 10.5C15.5 9.5 15 7.5 12.5 5.5Z"
                fill="#ED1C24"
              />
            </svg>
            <span className="text-[12px] font-bold tracking-tight text-[#ED1C24] leading-none">
              Nagad
            </span>
          </span>

          {/* 3. Rocket */}
          <span className={BADGE_CLASS} title="Rocket" aria-label="Rocket">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 2C15.5 5.5 17 10 16 15L12 19L8 15C7 10 8.5 5.5 12 2Z"
                fill="#8C3494"
              />
              <circle cx="12" cy="10" r="2" fill="#F2ECE1" />
              <path d="M8 14L4.5 17.5L8 17V14Z" fill="#8C3494" />
              <path d="M16 14L19.5 17.5L16 17V14Z" fill="#8C3494" />
            </svg>
            <span className="text-[12px] font-bold tracking-tight text-[#8C3494] leading-none">
              Rocket
            </span>
          </span>

          {/* 4. SSLCommerz */}
          <span
            className={BADGE_CLASS}
            title="SSLCommerz"
            aria-label="SSLCommerz"
          >
            <svg
              width="15"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 2L4 5.5V11.5C4 16.5 7.4 20.9 12 22C16.6 20.9 20 16.5 20 11.5V5.5L12 2Z"
                fill="#0066B3"
              />
              <path
                d="M9 12.2L11.2 14.4L15.5 9.8"
                stroke="#23B26D"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-[11.5px] font-bold tracking-tight leading-none">
              <span className="text-[#0066B3]">SSL</span>
              <span className="text-[#23B26D]">Commerz</span>
            </span>
          </span>

          {/* 5. VISA */}
          <span className={BADGE_CLASS} title="Visa" aria-label="Visa">
            <svg
              width="34"
              height="12"
              viewBox="0 0 60 20"
              fill="none"
              aria-hidden="true"
            >
              <text
                x="2"
                y="16"
                fill="#1A1F71"
                fontFamily="sans-serif"
                fontWeight="900"
                fontStyle="italic"
                fontSize="18"
                letterSpacing="1"
              >
                VISA
              </text>
            </svg>
          </span>

          {/* 6. Mastercard */}
          <span
            className={BADGE_CLASS}
            title="Mastercard"
            aria-label="Mastercard"
          >
            <svg
              width="26"
              height="16"
              viewBox="0 0 36 22"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="13" cy="11" r="9" fill="#EB001B" />
              <circle cx="23" cy="11" r="9" fill="#F79E1B" />
              <path
                d="M18 3.6C19.8 5.4 21 8.1 21 11C21 13.9 19.8 16.6 18 18.4C16.2 16.6 15 13.9 15 11C15 8.1 16.2 5.4 18 3.6Z"
                fill="#FF5F00"
              />
            </svg>
            <span className="text-[11px] font-bold tracking-tight text-[#141414] leading-none">
              Mastercard
            </span>
          </span>

          {/* 7. Cash on Delivery (COD) */}
          <span
            className={BADGE_CLASS}
            title="Cash on Delivery"
            aria-label="Cash on Delivery"
          >
            <svg
              width="17"
              height="15"
              viewBox="0 0 24 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 4H14V14H2V4Z"
                stroke="#141414"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M14 7H18.5L22 10.5V14H14V7Z"
                stroke="#141414"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <circle cx="6.5" cy="16.5" r="2" fill="#141414" />
              <circle cx="18" cy="16.5" r="2" fill="#141414" />
            </svg>
            <span className="text-[11.5px] font-bold tracking-[0.06em] text-[#141414] leading-none">
              COD
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
