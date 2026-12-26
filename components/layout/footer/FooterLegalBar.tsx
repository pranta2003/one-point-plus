"use client";

import React from "react";
import { Truck } from "lucide-react";

interface FooterLegalBarProps {
  locale: "bn" | "en";
}

const PAYMENT_BADGES: { key: string; label: string; content: React.ReactNode }[] = [
  {
    key: "bKash",
    label: "bKash",
    content: (
      <svg viewBox="0 0 84 24" className="h-4 w-auto" role="img" aria-label="bKash">
        <path d="M2 15 L10 3 L13 10 L21 4 L16 12 L21 12 L9 20 L8 14 Z" fill="#E2136E" />
        <text x="25" y="17" fontSize="13" fontWeight="800" fontStyle="italic" fill="#E2136E">
          bKash
        </text>
      </svg>
    ),
  },
  {
    key: "Nagad",
    label: "Nagad",
    content: (
      <svg viewBox="0 0 76 24" className="h-4 w-auto" role="img" aria-label="Nagad">
        <path d="M3 16 C8 7 15 4 21 6 L14 11 L20 11 C15 16 8 18 3 16 Z" fill="#F15A24" />
        <text x="24" y="17" fontSize="13" fontWeight="800" fill="#F15A24">
          Nagad
        </text>
      </svg>
    ),
  },
  {
    key: "Rocket",
    label: "Rocket",
    content: (
      <svg viewBox="0 0 80 24" className="h-4 w-auto" role="img" aria-label="Rocket">
        <path d="M10 2 C14 5 15 10 13 14 L7 14 C5 10 6 5 10 2 Z" fill="#8C3494" />
        <path d="M7 14 L4 19 L8 17 Z M13 14 L16 19 L12 17 Z" fill="#8C3494" />
        <circle cx="10" cy="8" r="2" fill="#FFFFFF" />
        <text x="19" y="17" fontSize="13" fontWeight="800" fill="#8C3494">
          Rocket
        </text>
      </svg>
    ),
  },
  {
    key: "SSLCommerz",
    label: "SSLCommerz",
    content: (
      <svg viewBox="0 0 118 24" className="h-4 w-auto" role="img" aria-label="SSLCommerz">
        <path d="M2 5 L14 5 L11 19 L2 19 Z" fill="#0067B8" />
        <path d="M6 5 L16 5 L13 19 L7 19 Z" fill="#00A651" fillOpacity="0.85" />
        <text x="19" y="17" fontSize="12" fontWeight="800" fill="#0067B8">
          SSL<tspan fill="#00A651">Commerz</tspan>
        </text>
      </svg>
    ),
  },
  {
    key: "Visa",
    label: "Visa",
    content: (
      <svg viewBox="0 0 62 24" className="h-4 w-auto" role="img" aria-label="Visa">
        <rect x="2" y="3" width="58" height="4" fill="#F7B600" />
        <text
          x="6"
          y="21"
          fontSize="16"
          fontWeight="900"
          fontStyle="italic"
          letterSpacing="1"
          fill="#1A1F71"
        >
          VISA
        </text>
      </svg>
    ),
  },
  {
    key: "Mastercard",
    label: "Mastercard",
    content: (
      <svg viewBox="0 0 40 24" className="h-4 w-auto" role="img" aria-label="Mastercard">
        <circle cx="14" cy="12" r="9" fill="#EB001B" />
        <circle cx="26" cy="12" r="9" fill="#F79E1B" fillOpacity="0.85" />
      </svg>
    ),
  },
  {
    key: "Cash on Delivery",
    label: "Cash on Delivery",
    content: (
      <span className="inline-flex items-center gap-1.5">
        <Truck className="h-3.5 w-3.5 text-[#16221F]" strokeWidth={1.75} aria-hidden="true" />
        <span className="text-[11px] font-bold tracking-tight text-[#16221F] font-brand">
          Cash on Delivery
        </span>
      </span>
    ),
  },
];

export function FooterLegalBar({ locale }: FooterLegalBarProps) {
  return (
    <div className="border-t border-[#23342E] bg-[#111A17]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-5 pb-24 lg:py-6 lg:pr-24 flex flex-col lg:flex-row items-center justify-between gap-4">
        <p className="text-[12px] text-[#9EABA5] font-brand text-center lg:text-left">
          &copy; 2026 One Point Plus. All rights reserved.
        </p>

        <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9EABA5] mr-1">
            {locale === "bn" ? "পেমেন্ট মাধ্যম:" : "We Accept:"}
          </span>
          {PAYMENT_BADGES.map((badge) => (
            <span
              key={badge.key}
              title={badge.label}
              role="img"
              aria-label={badge.label}
              className="h-7 px-2.5 rounded-[2px] border border-[#DFD8CA]/70 bg-[#FAF7F2]/92 inline-flex items-center justify-center"
            >
              {badge.content}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
