import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { SEED_POSTS } from "@/lib/mock-data";
import { FabricGuideArticleView } from "@/components/content/FabricGuideArticleView";

interface FabricGuideArticlePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SEED_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: FabricGuideArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await api.getPostBySlug(slug);
  if (!post) {
    return { title: "আর্টিকেল পাওয়া যায়নি" };
  }

  return {
    title: post.title_bn,
    description: post.body_bn.slice(0, 160),
    openGraph: {
      type: "article",
      title: `${post.title_bn} | One Point Plus`,
      description: post.body_bn.slice(0, 160),
      images: post.cover_image_url
        ? [{ url: post.cover_image_url }]
        : undefined,
    },
  };
}

async function FabricGuideArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await api.getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedRes = post.fabric_tag
    ? await api.getProducts({ fabric: post.fabric_tag })
    : await api.getProducts({ featured: true });
  const relatedProducts = relatedRes.items.slice(0, 5);

  const allPosts = await api.getPosts();
  const otherPosts = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title_bn,
    description: post.body_bn.slice(0, 300),
    image: post.cover_image_url ? [post.cover_image_url] : undefined,
    datePublished: post.published_at,
    author: {
      "@type": "Organization",
      name: "One Point Plus",
    },
    publisher: {
      "@type": "Organization",
      name: "One Point Plus",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FabricGuideArticleView
        post={post}
        relatedProducts={relatedProducts}
        otherPosts={otherPosts}
      />
    </>
  );
}

export default function FabricGuideArticlePage({
  params,
}: FabricGuideArticlePageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1000px] px-4 py-12 text-[14px] text-[var(--color-text-muted)]">
          আর্টিকেল লোড হচ্ছে...
        </div>
      }
    >
      <FabricGuideArticleContent params={params} />
    </Suspense>
  );
}
