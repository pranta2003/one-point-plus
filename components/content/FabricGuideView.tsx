"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Snowflake } from "lucide-react";
import { FABRIC_GUIDE_TABLE } from "@/lib/mock-data";
import { useStore } from "@/context/StoreProvider";
import { formatDateBn } from "@/lib/format";
import type { FabricSummaryRow } from "@/lib/mock-data";
import type { Post } from "@/types";

interface FabricDetail {
  messageEn: string;
  bestForBn: string;
  bestForEn: string;
  careBn: string[];
  careEn: string[];
  shopHref: string;
  shopLabelBn: string;
  shopLabelEn: string;
}

const FABRIC_DETAILS: Record<string, FabricDetail> = {
  Wool: {
    messageEn: "Retains body heat naturally; warm even in light winter chill",
    bestForBn: "হালকা থেকে মাঝারি শীতের সোয়েটার",
    bestForEn: "Light-to-mid winter sweaters",
    careBn: ["ঠান্ডা পানিতে হালকা ডিটারজেন্টে ধুয়ে সমতলে শুকান", "ভাঁজ করে রাখুন, হ্যাঙ্গারে ঝুলাবেন না"],
    careEn: ["Wash in cold water with mild detergent, dry flat", "Store folded, never hang on a hanger"],
    shopHref: "/shop/winter-collection?fabric=Wool",
    shopLabelBn: "উল সোয়েটার দেখুন",
    shopLabelEn: "Shop Wool Sweaters",
  },
  Fleece: {
    messageEn: "Soft inner lining that blocks cold wind; ideal for jackets & hoodies",
    bestForBn: "উইন্টার হুডি, জ্যাকেট ও সোয়েটশার্ট",
    bestForEn: "Winter hoodies, jackets & sweatshirts",
    careBn: ["উল্টো করে ধুলে বাইরের লুক ভালো থাকে", "অতিরিক্ত গরমে আয়রন এড়িয়ে চলুন"],
    careEn: ["Wash inside-out to protect the outer surface", "Avoid high-heat ironing"],
    shopHref: "/shop/winter-collection?fabric=Fleece",
    shopLabelBn: "ফ্লিস কালেকশন দেখুন",
    shopLabelEn: "Shop Fleece Collection",
  },
  Pique: {
    messageEn: "Classic polo texture: fine dotted knit you can feel by hand",
    bestForBn: "সারাবছরের পোলো টি-শার্ট",
    bestForEn: "All-year polo t-shirts",
    careBn: ["রঙ ধরে রাখতে হালকা ডিটারজেন্ট ব্যবহার করুন", "কলারের আকার ঠিক রাখতে ছায়ায় শুকান"],
    careEn: ["Use mild detergent to keep colours true", "Dry in shade to preserve the collar shape"],
    shopHref: "/shop/polo-t-shirts?fabric=Pique",
    shopLabelBn: "পিকে পোলো দেখুন",
    shopLabelEn: "Shop Pique Polos",
  },
  Cotton: {
    messageEn: "Soft, breathable everyday comfort that absorbs sweat",
    bestForBn: "ক্যাজুয়াল টি-শার্ট, ফর্মাল শার্ট ও বেবি সেট",
    bestForEn: "Casual tees, formal shirts & baby sets",
    careBn: ["সাবান-ডিটারজেন্টে স্বাভাবিকভাবে ধোয়া যায়", "রোদে শুকালে কাপড়ের রঙ বেশি দিন টেকে"],
    careEn: ["Machine washable with regular detergent", "Sun-drying helps colours last longer"],
    shopHref: "/shop?fabric=Cotton",
    shopLabelBn: "কটন পোশাক দেখুন",
    shopLabelEn: "Shop Cotton Clothing",
  },
  Linen: {
    messageEn: "Light and airy; very comfortable in Bangladeshi heat",
    bestForBn: "গরমের জন্য হালকা লিনেন পোলো",
    bestForEn: "Light linen polos for hot weather",
    careBn: ["কোমল ডিটারজেন্টে আলাদাভাবে ধুয়ে বাতাসে শুকান", "কুসুম গরম আয়রনে হালকা ক্রিস্প ফিনিশ আসে"],
    careEn: ["Wash gently, separately, and air-dry", "A warm iron restores a crisp finish"],
    shopHref: "/shop/polo-t-shirts?fabric=Linen",
    shopLabelBn: "লিনেন পোলো দেখুন",
    shopLabelEn: "Shop Linen Polos",
  },
  Silk: {
    messageEn: "Soft, smooth with a gentle sheen; premium party & festive look",
    bestForBn: "পার্টি ও উৎসবের সিল্ক শার্ট",
    bestForEn: "Silk shirts for parties & occasions",
    careBn: ["সম্ভব হলে ড্রাই ক্লিন করুন", "সরাসরি শক্ত রোদ ও ঘর্ষণ এড়িয়ে চলুন"],
    careEn: ["Dry clean when possible", "Avoid harsh sun and rough friction"],
    shopHref: "/shop/formal-shirts?fabric=Silk",
    shopLabelBn: "সিল্ক শার্ট দেখুন",
    shopLabelEn: "Shop Silk Shirts",
  },
};

interface FabricGuideViewProps {
  posts: Post[];
}

export function FabricGuideView({ posts }: FabricGuideViewProps) {
  const { locale } = useStore();

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-6 sm:py-8 space-y-10">
      <div className="border-b border-[var(--color-border)] pb-5">
        <nav
          aria-label="Breadcrumb"
          className="text-[12px] text-[var(--color-text-muted)] mb-1 flex items-center gap-1.5"
        >
          <Link href="/" className="hover:underline">
            {locale === "bn" ? "হোম" : "Home"}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[var(--color-text)] font-medium">
            {locale === "bn" ? "ফ্যাব্রিক গাইড" : "Fabric Guide"}
          </span>
        </nav>
        <h1 className="text-[24px] sm:text-[32px] font-bold text-[var(--color-text)]">
          {locale === "bn"
            ? "ফ্যাব্রিক গাইড: কোন কাপড় কোন মৌসুমে"
            : "Fabric Guide: Which Cloth for Which Season"}
        </h1>
        <p className="text-[15px] leading-relaxed text-[var(--color-text-muted)] max-w-[68ch] mt-2">
          {locale === "bn"
            ? "বাংলাদেশের আবহাওয়ার জন্য সঠিক কাপড় বেছে নেওয়া সবচেয়ে জরুরি। শীতের জন্য উল ও ফ্লিস, সারাবছরের জন্য পিকে ও কটন, গরমের জন্য লিনেন, আর উৎসবের জন্য সিল্ক—নিচে প্রতিটি ফ্যাব্রিকের বৈশিষ্ট্য ও যত্নের টিপস দেওয়া আছে।"
            : "Choosing the right fabric matters most in Bangladeshi weather: Wool & Fleece for winter, Pique & Cotton all year, Linen for heat, Silk for occasions. Below are the traits and care tips for each."}
        </p>
      </div>

      <section
        aria-label={locale === "bn" ? "ছয়টি ফ্যাব্রিক" : "Six Fabrics"}
        className="space-y-4"
      >
        <h2 className="text-[20px] sm:text-[24px] font-bold text-[var(--color-text)]">
          {locale === "bn" ? "৬টি ফ্যাব্রিক এক নজরে" : "All 6 Fabrics at a Glance"}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-7">
          {FABRIC_GUIDE_TABLE.map((row: FabricSummaryRow) => {
            const detail = FABRIC_DETAILS[row.fabric];
            const isWinter = row.season_key === "winter";
            return (
              <article
                key={row.fabric}
                className={`bg-[var(--color-bg)] border p-5 flex flex-col ${
                  isWinter
                    ? "border-[var(--color-pine)]"
                    : "border-[var(--color-border)]"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[17px] font-bold text-[var(--color-text)]">
                    {locale === "bn" ? row.name_bn : row.fabric}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 border text-[12px] font-semibold ${
                      isWinter
                        ? "bg-[var(--color-pine)] text-[var(--color-primary-contrast)] border-[var(--color-pine)]"
                        : "bg-[var(--color-ivory)] text-[var(--color-pine)] border-[var(--color-border)]"
                    }`}
                  >
                    {isWinter && (
                      <Snowflake
                        className="h-3.5 w-3.5"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    )}
                    {locale === "bn" ? row.season_bn : row.season_bn}
                  </span>
                  {isWinter && (
                    <span className="text-[12px] font-semibold text-[var(--color-pine)]">
                      {locale === "bn" ? "শীতকালীন ফোকাস" : "Winter Focus"}
                    </span>
                  )}
                </div>

                <p className="text-[14px] leading-relaxed text-[var(--color-text-muted)] mt-2.5">
                  {locale === "bn" ? row.message_bn : detail?.messageEn}
                </p>

                <p className="text-[13px] mt-3">
                  <span className="font-semibold text-[var(--color-text)]">
                    {locale === "bn" ? "সবচেয়ে মানানসই: " : "Best for: "}
                  </span>
                  <span className="text-[var(--color-text-muted)]">
                    {locale === "bn" ? detail?.bestForBn : detail?.bestForEn}
                  </span>
                </p>

                <div className="mt-3 pt-3 border-t border-[var(--color-border)]">
                  <h4 className="text-[12px] font-bold tracking-wide text-[var(--color-text)]">
                    {locale === "bn" ? "যত্নের টিপস" : "Care Tips"}
                  </h4>
                  <ul className="mt-1.5 space-y-1 text-[13px] leading-relaxed text-[var(--color-text-muted)] list-disc pl-4">
                    {(locale === "bn" ? detail?.careBn : detail?.careEn)?.map(
                      (tip) => (
                        <li key={tip}>{tip}</li>
                      )
                    )}
                  </ul>
                </div>

                {detail && (
                  <Link
                    href={detail.shopHref}
                    className="mt-4 inline-flex items-center gap-1.5 h-10 px-4 self-start bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[13px] font-semibold rounded-[var(--radius-sm)] hover:opacity-90 transition-[opacity] duration-150 ease-out"
                  >
                    <span>
                      {locale === "bn" ? detail.shopLabelBn : detail.shopLabelEn}
                    </span>
                    <ArrowRight
                      className="h-4 w-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {posts.length > 0 && (
        <section
          aria-label={
            locale === "bn" ? "ফ্যাব্রিক গাইড আর্টিকেল" : "Fabric Guide Articles"
          }
          className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-5 sm:p-7 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <h2 className="text-[20px] sm:text-[24px] font-bold text-[var(--color-text)]">
              {locale === "bn" ? "ফ্যাব্রিক গাইড আর্টিকেল" : "Fabric Guide Articles"}
            </h2>
            <p className="text-[13px] text-[var(--color-text-muted)]">
              {locale === "bn"
                ? `${posts.length}টি আর্টিকেল`
                : `${posts.length} articles`}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-7">
            {posts.map((post) => {
              const title =
                locale === "bn"
                  ? post.title_bn
                  : (post.title_en ?? post.title_bn);
              return (
                <article key={post.id} className="flex flex-col min-w-0">
                  <Link
                    href={`/fabric-guide/${post.slug}`}
                    className="block relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-surface)] border border-[var(--color-border)]"
                    aria-label={title}
                  >
                    {post.cover_image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={post.cover_image_url}
                        alt={title}
                        width={800}
                        height={600}
                        loading="lazy"
                        className="h-full w-full object-cover object-top hover:scale-[1.03] transition-transform duration-200 ease-out"
                      />
                    ) : (
                      <span className="h-full w-full flex items-center justify-center text-[13px] text-[var(--color-text-muted)] px-4 text-center">
                        {title}
                      </span>
                    )}
                  </Link>
                  <div className="pt-2.5 flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                      {post.fabric_tag && (
                        <span className="inline-block px-2 py-0.5 bg-[var(--color-bg)] border border-[var(--color-border)] font-semibold text-[var(--color-pine)]">
                          {post.fabric_tag}
                        </span>
                      )}
                      {post.season_tag && (
                        <span className="text-[var(--color-text-muted)]">
                          {post.season_tag}
                        </span>
                      )}
                      <span className="text-[var(--color-text-muted)]">
                        {formatDateBn(post.published_at)}
                      </span>
                    </div>
                    <Link
                      href={`/fabric-guide/${post.slug}`}
                      className="text-[15px] font-semibold leading-snug text-[var(--color-text)] hover:underline line-clamp-2"
                    >
                      {title}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
