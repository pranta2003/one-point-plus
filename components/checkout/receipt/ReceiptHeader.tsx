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
    <div className="flex items-start sm:items-center justify-between gap-3 border-b border-[#D8CEBD] pb-3">
      <div className="space-y-1.5 min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <div className="inline-flex items-center gap-1.5">
            <img
              src="/images/brand/opp-mark-dark.png"
              alt="1P+"
              width={24}
              height={19}
              className="h-[18px] w-auto object-contain shrink-0"
            />
            <span className="font-display text-[13px] font-bold tracking-[0.16em] uppercase text-[#16221F]">
              ONE POINT PLUS
            </span>
          </div>
          <span className="text-[#D8CEBD] hidden sm:inline" aria-hidden="true">
            |
          </span>
          <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0F4C4B]">
            <CheckCircle2
              className="h-3.5 w-3.5 shrink-0 text-[#15803D]"
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <span>
              {locale === "bn" ? "অর্ডার গৃহীত হয়েছে" : "Order Confirmed"}
            </span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-[#574D43]">
          <span
            data-receipt-order-code="true"
            className="px-2 py-0.5 bg-[#FFFBF4] border border-[#D8CEBD] rounded-[2px] font-brand font-bold text-[#16221F] tracking-[0.04em] tabular-nums"
          >
            {orderCode}
          </span>
          <span className="tabular-nums">{formatDateBn(createdAt)}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onPrint}
        data-receipt-print-btn="true"
        className="shrink-0 h-8 px-2.5 sm:px-3 border border-[#D8CEBD] bg-[#FFFBF4] hover:border-[#16221F] hover:bg-[#FFF3E6] rounded-[2px] inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#16221F] transition-colors print:hidden"
      >
        <Printer className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
        <span>{locale === "bn" ? "রসিদ প্রিন্ট" : "Print Receipt"}</span>
      </button>
    </div>
  );
}
