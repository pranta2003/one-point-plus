"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FABRIC_GUIDE_TABLE } from "@/lib/mock-data";
import { useStore } from "@/context/StoreProvider";

const FABRIC_EN_MAP: Record<string, { name: string; season: string; message: string }> = {
  Wool: {
    name: "Wool",
    season: "Winter",
    message: "Soft, warm, and comfortable for cool winter evenings and outdoor wear.",
  },
  Fleece: {
    name: "Fleece",
    season: "Winter",
    message: "Plush brushed inner lining that locks in warmth without feeling heavy.",
  },
  Silk: {
    name: "Silk",
    season: "Festive & Evening",
    message: "Smooth drape with a refined sheen, ideal for special occasions and events.",
  },
  Linen: {
    name: "Linen",
    season: "Summer & All-Season",
    message: "Naturally breathable weave that keeps you cool in humid weather.",
  },
  Pique: {
    name: "Pique",
    season: "All-Season",
    message: "Classic textured polo knit with a crisp collar that holds its shape.",
  },
  Cotton: {
    name: "Cotton",
    season: "All-Season",
    message: "Gentle, breathable 100% cotton made for everyday comfort.",
  },
};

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
      className="bg-[var(--color-bg)] border-y border-[var(--color-border)]"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-10 sm:py-12">
        <div className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="text-[22px] sm:text-[26px] font-bold text-[var(--color-text)]">
                {locale === "bn"
                  ? "আবহাওয়া অনুযায়ী সঠিক ফ্যাব্রিক চিনুন"
                  : "Fabric Guide: Choose the Right Cloth"}
              </h2>
              <p className="text-[15px] leading-relaxed text-[var(--color-text-muted)] max-w-[60ch]">
                {locale === "bn"
                  ? "কোন কাপড় কোন মৌসুমে আরামদায়ক তা জেনে অর্ডার করুন। শীতের জন্য উল ও ফ্লিস, সারাবছরের জন্য পিকে ও কটন।"
                  : "Know which fabric suits Bangladeshi weather before ordering: Wool & Fleece for winter, Pique & Cotton all year."}
              </p>
            </div>
            <Link
              href="/fabric-guide"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--color-pine)] underline underline-offset-4 hover:opacity-80 shrink-0"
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
            className="flex flex-wrap gap-2.5"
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
                      ? "bg-[var(--color-pine)] text-[var(--color-primary-contrast)] border-[var(--color-pine)]"
                      : "bg-[var(--color-bg)] text-[var(--color-text)] border-[var(--color-border)] hover:border-[var(--color-pine)]"
                  }`}
                >
                  {locale === "bn" ? row.name_bn : row.fabric}
                </button>
              );
            })}
          </div>

          {/* Active Fabric Detail Card */}
          <div className="bg-[var(--color-bg)] border border-[var(--color-border)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-[17px] font-bold text-[var(--color-text)]">
                  {locale === "bn"
                    ? activeRow.name_bn
                    : FABRIC_EN_MAP[activeRow.fabric]?.name ?? activeRow.fabric}
                </h3>
                <span className="inline-block px-2.5 py-0.5 bg-[var(--opp-badge)] border border-[var(--opp-border)] text-[12px] font-semibold text-[var(--opp-header)] rounded-[2px]">
                  {locale === "bn"
                    ? activeRow.season_bn
                    : FABRIC_EN_MAP[activeRow.fabric]?.season ?? "All-Season"}
                </span>
              </div>
              <p className="text-[14px] leading-relaxed text-[var(--color-text-muted)] max-w-[64ch]">
                {locale === "bn"
                  ? activeRow.message_bn
                  : FABRIC_EN_MAP[activeRow.fabric]?.message ?? ""}
              </p>
            </div>
            <Link
              href={`/shop?fabric=${encodeURIComponent(activeRow.fabric)}`}
              className="inline-flex items-center justify-center h-11 px-5 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[13px] font-semibold rounded-[var(--radius-sm)] hover:opacity-90 transition-[opacity] duration-150 ease-out shrink-0"
            >
              {locale === "bn"
                ? `${activeRow.fabric} পোশাক দেখুন`
                : `Shop ${activeRow.fabric}`}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
