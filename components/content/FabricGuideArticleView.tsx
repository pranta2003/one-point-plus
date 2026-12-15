"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Post, Product } from "@/types";
import { useStore } from "@/context/StoreProvider";
import { formatDateBn } from "@/lib/format";
import { ProductGrid } from "@/components/catalog/ProductGrid";

interface FabricGuideArticleViewProps {
  post: Post;
  relatedProducts: Product[];
  otherPosts: Post[];
}

export function FabricGuideArticleView({
  post,
  relatedProducts,
  otherPosts,
}: FabricGuideArticleViewProps) {
  const { locale } = useStore();

  const title =
    locale === "bn" ? post.title_bn : (post.title_en ?? post.title_bn);
  const paragraphs = post.body_bn
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-6 sm:py-8 space-y-10">
      <div className="max-w-[68ch]">
        <nav
          aria-label="Breadcrumb"
          className="text-[12px] text-[var(--color-text-muted)] mb-2 flex items-center gap-1.5 flex-wrap"
        >
          <Link href="/" className="hover:underline">
            {locale === "bn" ? "হোম" : "Home"}
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/fabric-guide" className="hover:underline">
            {locale === "bn" ? "ফ্যাব্রিক গাইড" : "Fabric Guide"}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[var(--color-text)] font-medium line-clamp-1">
            {title}
          </span>
        </nav>

        <div className="flex flex-wrap items-center gap-2 text-[12px] mb-3">
          {post.fabric_tag && (
            <span className="inline-block px-2.5 py-0.5 bg-[var(--color-ivory)] border border-[var(--color-border)] font-semibold text-[var(--color-pine)]">
              {post.fabric_tag}
            </span>
          )}
          {post.season_tag && (
            <span className="inline-block px-2.5 py-0.5 border border-[var(--color-border)] font-semibold text-[var(--color-text-muted)]">
              {post.season_tag}
            </span>
          )}
          <time
            dateTime={post.published_at}
            className="text-[var(--color-text-muted)]"
          >
            {formatDateBn(post.published_at)}
          </time>
        </div>

        <h1 className="text-[26px] sm:text-[36px] leading-tight font-bold text-[var(--color-text)]">
          {title}
        </h1>
        {locale === "en" && post.title_en && (
          <p className="text-[16px] text-[var(--color-text-muted)] mt-1.5">
            {post.title_bn}
          </p>
        )}
      </div>

      {post.cover_image_url && (
        <figure className="max-w-[960px]">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--color-surface)] border border-[var(--color-border)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.cover_image_url}
              alt={title}
              width={960}
              height={540}
              className="h-full w-full object-cover object-top"
            />
          </div>
        </figure>
      )}

      <article className="max-w-[68ch] space-y-4">
        {paragraphs.map((block, index) => (
          <p
            key={`${post.id}-p-${index}`}
            className="text-[16px] leading-[1.85] text-[var(--color-text)] whitespace-pre-line"
          >
            {block}
          </p>
        ))}
      </article>

      <section
        aria-label={
          locale === "bn"
            ? "সম্পর্কিত পোশাক কালেকশন"
            : "Related Products"
        }
        className="space-y-5 border-t border-[var(--color-border)] pt-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h2 className="text-[20px] sm:text-[24px] font-bold text-[var(--color-text)]">
            {post.fabric_tag
              ? locale === "bn"
                ? `${post.fabric_tag} ফ্যাব্রিকের পোশাক`
                : `${post.fabric_tag} Clothing`
              : locale === "bn"
                ? "আমাদের কালেকশন"
                : "Our Collection"}
          </h2>
          <Link
            href={
              post.fabric_tag
                ? `/shop?fabric=${encodeURIComponent(post.fabric_tag)}`
                : "/shop"
            }
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--color-pine)] underline underline-offset-4 hover:opacity-80"
          >
            <span>
              {locale === "bn" ? "সব পোশাক দেখুন" : "Shop All Clothing"}
            </span>
            <ArrowRight
              className="h-4 w-4"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </Link>
        </div>

        {relatedProducts.length > 0 ? (
          <ProductGrid products={relatedProducts} priorityCount={5} />
        ) : (
          <p className="text-[14px] text-[var(--color-text-muted)] border border-[var(--color-border)] bg-[var(--color-ivory)] px-4 py-5">
            {locale === "bn"
              ? "এই ফ্যাব্রিকের পোশাক শীঘ্রই আসছে। আপাতত সব কালেকশন দেখুন।"
              : "Clothing in this fabric is coming soon. Browse the full collection meanwhile."}
          </p>
        )}
      </section>

      {otherPosts.length > 0 && (
        <section
          aria-label={
            locale === "bn" ? "আরও ফ্যাব্রিক গাইড" : "More From the Fabric Guide"
          }
          className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-5 sm:p-7 space-y-4"
        >
          <h2 className="text-[18px] font-bold text-[var(--color-text)]">
            {locale === "bn" ? "আরও পড়ুন" : "Read Next"}
          </h2>
          <ul className="divide-y divide-[var(--color-border)]">
            {otherPosts.map((other) => {
              const otherTitle =
                locale === "bn"
                  ? other.title_bn
                  : (other.title_en ?? other.title_bn);
              return (
                <li key={other.id}>
                  <Link
                    href={`/fabric-guide/${other.slug}`}
                    className="py-3 flex items-center justify-between gap-3 group"
                  >
                    <span className="min-w-0">
                      <span className="block text-[15px] font-semibold text-[var(--color-text)] group-hover:underline line-clamp-1">
                        {otherTitle}
                      </span>
                      <span className="block text-[12px] text-[var(--color-text-muted)] mt-0.5">
                        {other.fabric_tag ? `${other.fabric_tag} · ` : ""}
                        {formatDateBn(other.published_at)}
                      </span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[var(--color-pine)]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
