"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreProvider";

interface FabricTeaserItem {
  fabric: string;
  name_bn: string;
  name_en: string;
  season_bn: string;
  season_en: string;
  micro_bn: string;
  micro_en: string;
}

const FABRIC_TEASER_ITEMS: FabricTeaserItem[] = [
  {
    fabric: "Wool",
    name_bn: "উল",
    name_en: "Wool",
    season_bn: "শীতকাল",
    season_en: "Winter",
    micro_bn: "উষ্ণ শীতকালীন আরাম",
    micro_en: "Warm winter knit",
  },
  {
    fabric: "Fleece",
    name_bn: "ফ্লিস",
    name_en: "Fleece",
    season_bn: "শীতকাল",
    season_en: "Winter",
    micro_bn: "নরম ও আরামদায়ক",
    micro_en: "Soft brushed warmth",
  },
  {
    fabric: "Pique",
    name_bn: "পিকে",
    name_en: "Pique",
    season_bn: "সব ঋতু",
    season_en: "All-Season",
    micro_bn: "ক্লাসিক পোলো বুনন",
    micro_en: "Crisp polo weave",
  },
  {
    fabric: "Cotton",
    name_bn: "কটন",
    name_en: "Cotton",
    season_bn: "সব ঋতু",
    season_en: "All-Season",
    micro_bn: "প্রতিদিনের হালকা আরাম",
    micro_en: "Soft everyday cotton",
  },
  {
    fabric: "Linen",
    name_bn: "লিনেন",
    name_en: "Linen",
    season_bn: "গ্রীষ্মকাল",
    season_en: "Summer",
    micro_bn: "হালকা ও বাতাস চলাচল",
    micro_en: "Cool breathable weave",
  },
  {
    fabric: "Silk",
    name_bn: "সিল্ক",
    name_en: "Silk",
    season_bn: "উৎসব",
    season_en: "Occasion",
    micro_bn: "মসৃণ উৎসবের জেল্লা",
    micro_en: "Smooth festive sheen",
  },
];

export function FabricGuideTeaser() {
  const { locale } = useStore();
  const [selectedFabric, setSelectedFabric] = useState(
    FABRIC_TEASER_ITEMS[0].fabric
  );

  const activeItem =
    FABRIC_TEASER_ITEMS.find((item) => item.fabric === selectedFabric) ??
    FABRIC_TEASER_ITEMS[0];

  return (
    <section
      data-fabric-guide-teaser="true"
      aria-label={locale === "bn" ? "ফ্যাব্রিক গাইড" : "Fabric Guide"}
      className="bg-[#0F4C4B] text-white border-t border-[#0A3837]"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:pr-20 py-10 md:py-12">
        <div className="space-y-5">
          {/* Minimal Header Row */}
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-[22px] sm:text-[26px] font-bold text-white leading-tight">
              {locale === "bn" ? "ফ্যাব্রিক গাইড" : "Fabric Guide"}
            </h2>
            <Link
              href="/fabric-guide"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-white border-b border-white/60 pb-0.5 hover:border-white hover:text-[#E6F2F1] transition-colors shrink-0"
            >
              <span>{locale === "bn" ? "সব দেখুন" : "Full Guide"}</span>
              <ArrowRight
                className="h-4 w-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </Link>
          </div>

          {/* Single-Word Fabric Selector Pills */}
          <div
            role="group"
            aria-label={locale === "bn" ? "ফ্যাব্রিক বাছাই" : "Select Fabric"}
            className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto no-scrollbar pb-0.5"
          >
            {FABRIC_TEASER_ITEMS.map((item) => {
              const isActive = item.fabric === selectedFabric;
              return (
                <button
                  key={item.fabric}
                  type="button"
                  onClick={() => setSelectedFabric(item.fabric)}
                  aria-pressed={isActive}
                  className={`shrink-0 h-9 px-4 text-[13px] font-semibold border rounded-[var(--radius-sm)] active:scale-95 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isActive
                      ? "bg-[#FFFFFF] text-[#0F4C4B] border-[#FFFFFF]"
                      : "bg-transparent text-[#EAF3F2] border-white/35 hover:border-white hover:bg-white/10"
                  }`}
                >
                  {locale === "bn" ? item.name_bn : item.name_en}
                </button>
              );
            })}
          </div>

          {/* Compact Inner Strip */}
          <div
            key={activeItem.fabric}
            className="opp-tab-enter bg-[#155E5D] border border-[#2E7A78] rounded-[3px] px-4 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 transition-all duration-200"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 min-w-0">
              <h3 className="text-[17px] font-bold text-white leading-none">
                {locale === "bn" ? activeItem.name_bn : activeItem.name_en}
              </h3>
              <span className="inline-block px-2.5 py-0.5 bg-white/15 border border-white/30 text-white text-[11.5px] font-semibold rounded-[2px] leading-tight">
                {locale === "bn" ? activeItem.season_bn : activeItem.season_en}
              </span>
              <p className="text-[14px] text-[#E0F0EF] leading-snug">
                {locale === "bn" ? activeItem.micro_bn : activeItem.micro_en}
              </p>
            </div>
            <Link
              href={`/shop?fabric=${encodeURIComponent(activeItem.fabric)}`}
              data-fabric-cta="true"
              className="inline-flex items-center justify-center gap-1.5 h-10 px-5 bg-[#FFFFFF] text-[#0F4C4B] text-[13px] font-bold rounded-[var(--radius-sm)] hover:bg-[#E6F2F1] active:scale-95 transition-[background-color,transform] duration-150 ease-out shrink-0"
            >
              <span>{locale === "bn" ? "দেখুন" : "Shop"}</span>
              <ArrowRight
                className="h-3.5 w-3.5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
