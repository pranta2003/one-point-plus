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
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFD8CA] pb-3.5">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="font-brand text-[11px] font-bold tracking-[0.18em] uppercase text-[#16221F]">
            ONE POINT PLUS
          </span>
          <span className="text-[#DFD8CA]" aria-hidden="true">|</span>
          <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#15803D]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>
              {locale === "bn" ? "অর্ডার গৃহীত হয়েছে" : "Order Confirmed"}
            </span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#555C56]">
          <span className="px-2 py-0.5 bg-[#EFE7D6] border border-[#DFD8CA] rounded-[2px] font-brand font-bold text-[#16221F] tabular-nums">
            {orderCode}
          </span>
          <span className="tabular-nums">{formatDateBn(createdAt)}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onPrint}
        className="h-8 px-3 border border-[#DFD8CA] bg-[#FAF7F2] rounded-[2px] inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#1E2421] hover:border-[#16221F] transition-colors print:hidden"
      >
        <Printer className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
        <span>{locale === "bn" ? "রসিদ প্রিন্ট" : "Print Receipt"}</span>
      </button>
    </div>
  );
}
