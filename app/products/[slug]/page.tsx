import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SEED_PRODUCTS } from "@/lib/mock-data";
import { formatPriceTk } from "@/lib/format";
import { ProductDetailView } from "@/components/catalog/ProductDetailView";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SEED_PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = SEED_PRODUCTS.find((p) => p.slug === slug);
  if (!product) {
    return { title: "পণ্য পাওয়া যায়নি" };
  }

  const priceText = formatPriceTk(product.price_tk, "bn");
  const primaryImg = product.images[0]?.url;

  return {
    title: `${product.name_bn} (${priceText})`,
    description: `${product.name_en} - ${product.description_bn}`,
    openGraph: {
      title: `${product.name_bn} | One Point Plus`,
      description: `${priceText} · সারা দেশে ক্যাশ অন ডেলিভারি`,
      images: primaryImg ? [{ url: primaryImg }] : undefined,
    },
  };
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = SEED_PRODUCTS.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name_en,
    description: product.description_bn,
    image: product.images.map((i) => i.url).filter(Boolean),
    brand: {
      "@type": "Brand",
      name: "One Point Plus",
    },
    offers:
      product.price_tk !== null
        ? {
            "@type": "Offer",
            priceCurrency: "BDT",
            price: product.price_tk,
            availability: "https://schema.org/InStock",
          }
        : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailView initialProduct={product} />
    </>
  );
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-10 text-[14px] text-[var(--color-text-muted)]">
          পণ্যের তথ্য লোড হচ্ছে...
        </div>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
