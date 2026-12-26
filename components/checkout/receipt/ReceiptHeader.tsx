"use client";

import React from "react";
import { CheckCircle2, Printer } from "lucide-react";
import { formatDateBn } from "@/lib/format";

interface ReceiptHeaderProps {
  orderCode: string;
  createdAt: string;
  locale: "bn" | "en";
  onPrint: () => void;
}

export function ReceiptHeader({
  orderCode,
  createdAt,
  locale,
  onPrint,
}: ReceiptHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C5B9A7] pb-3.5">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <img
            src="/images/brand/opp-mark-dark.png"
            alt="1P+"
            width={28}
            height={22}
            className="h-5 w-auto object-contain"
          />
          <span className="font-display text-[12px] font-bold tracking-[0.16em] uppercase text-[#141414]">
            ONE POINT PLUS
          </span>
          <span className="text-[#C5B9A7]" aria-hidden="true">|</span>
          <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#15803D]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>
              {locale === "bn" ? "অর্ডার গৃহীত হয়েছে" : "Order Confirmed"}
            </span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#4D473F]">
          <span className="px-2 py-0.5 bg-[#D6CCBC] border border-[#C5B9A7] rounded-[2px] font-brand font-bold text-[#141414] tabular-nums">
            {orderCode}
          </span>
          <span className="tabular-nums">{formatDateBn(createdAt)}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onPrint}
        className="h-8 px-3 border border-[#C5B9A7] bg-[#EAE3D8] rounded-[2px] inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#141414] hover:border-[#141414] transition-colors print:hidden"
      >
        <Printer className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
        <span>{locale === "bn" ? "রসিদ প্রিন্ট" : "Print Receipt"}</span>
      </button>
    </div>
  );
}
