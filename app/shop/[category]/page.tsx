import React, { Suspense } from "react";
import type { Metadata } from "next";
import { SEED_CATEGORIES } from "@/lib/mock-data";
import { ShopCatalogView } from "@/components/catalog/ShopCatalogView";

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

export function generateStaticParams() {
  return SEED_CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const match = SEED_CATEGORIES.find((c) => c.slug === category);
  const title = match ? `${match.name_bn} (${match.name_en})` : "কালেকশন";

  return {
    title,
    description: `${title} - One Point Plus বাংলাদেশ। সারা দেশে ক্যাশ অন ডেলিভারি: ঢাকার ভিতরে ৮০ টাকা, বাইরে ১২০ টাকা।`,
  };
}

async function CategoryShopContent({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  return <ShopCatalogView initialCategorySlug={category} />;
}

export default function CategoryShopPage({ params }: CategoryPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-8 text-[14px] text-[var(--color-text-muted)]">
          কালেকশন লোড হচ্ছে...
        </div>
      }
    >
      <CategoryShopContent params={params} />
    </Suspense>
  );
}
