"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FABRIC_GUIDE_TABLE } from "@/lib/mock-data";
import { useStore } from "@/context/StoreProvider";

export function FabricGuideTeaser() {
  const { locale } = useStore();
  const [selectedFabric, setSelectedFabric] = useState(
    FABRIC_GUIDE_TABLE[0].fabric
  );

  const activeRow =
    FABRIC_GUIDE_TABLE.find((row) => row.fabric === selectedFabric) ??
    FABRIC_GUIDE_TABLE[0];

  return (
    <section
      aria-label={locale === "bn" ? "ফ্যাব্রিক গাইড" : "Fabric Guide"}
      className="bg-[var(--color-ivory)] border-y border-[var(--color-border)]"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-[20px] sm:text-[24px] font-bold text-[var(--color-text)]">
              {locale === "bn"
                ? "আবহাওয়া অনুযায়ী সঠিক ফ্যাব্রিক চিনুন"
                : "Fabric Guide: Choose the Right Cloth"}
            </h2>
            <p className="text-[14px] text-[var(--color-text-muted)] mt-1 max-w-[58ch]">
              {locale === "bn"
                ? "কোন কাপড় কোন মৌসুমে আরামদায়ক তা জেনে অর্ডার করুন। শীতের জন্য উল ও ফ্লিস, সারাবছরের জন্য পিকে ও কটন।"
                : "Know which fabric suits Bangladeshi weather before ordering: Wool & Fleece for winter, Pique & Cotton all year."}
            </p>
          </div>
          <Link
            href="/fabric-guide"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--color-text)] underline underline-offset-4 hover:text-[var(--color-accent-ink)] shrink-0"
          >
            <span>
              {locale === "bn"
                ? "সম্পূর্ণ ফ্যাব্রিক গাইড পড়ুন"
                : "Read Full Fabric Guide"}
            </span>
            <ArrowRight
              className="h-4 w-4"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* Interactive Fabric Tabs */}
        <div
          role="group"
          aria-label={locale === "bn" ? "ফ্যাব্রিক বাছাই" : "Select Fabric"}
          className="flex flex-wrap gap-2 mb-6"
        >
          {FABRIC_GUIDE_TABLE.map((row) => {
            const isActive = row.fabric === selectedFabric;
            return (
              <button
                key={row.fabric}
                type="button"
                onClick={() => setSelectedFabric(row.fabric)}
                aria-pressed={isActive}
                className={`h-10 px-4 text-[13px] font-semibold border rounded-[var(--radius-sm)] transition-[background-color,border-color,color] duration-150 ease-out ${
                  isActive
                    ? "bg-[var(--color-primary)] text-[var(--color-primary-contrast)] border-[var(--color-primary)]"
                    : "bg-[var(--color-bg)] text-[var(--color-text)] border-[var(--color-border)] hover:border-[var(--color-border-strong)]"
                }`}
              >
                {locale === "bn" ? row.name_bn : row.fabric}
              </button>
            );
          })}
        </div>

        {/* Active Fabric Detail Panel */}
        <div className="bg-[var(--color-bg)] border border-[var(--color-border)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[16px] font-bold text-[var(--color-text)]">
              {activeRow.name_bn}
              <span className="ml-2 text-[13px] font-semibold text-[var(--color-accent-ink)]">
                · {activeRow.season_bn}
              </span>
            </p>
            <p className="text-[14px] text-[var(--color-text-muted)] max-w-[64ch]">
              {activeRow.message_bn}
            </p>
          </div>
          <Link
            href={`/shop?fabric=${encodeURIComponent(activeRow.fabric)}`}
            className="inline-flex items-center justify-center h-10 px-5 border border-[var(--color-border-strong)] text-[13px] font-semibold text-[var(--color-text)] rounded-[var(--radius-sm)] hover:bg-[var(--color-primary)] hover:text-[var(--color-primary-contrast)] transition-[background-color,color] duration-150 ease-out shrink-0"
          >
            {locale === "bn"
              ? `${activeRow.fabric} পোশাক দেখুন`
              : `Shop ${activeRow.fabric}`}
          </Link>
        </div>
      </div>
    </section>
  );
}
