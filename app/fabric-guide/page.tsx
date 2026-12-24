import React, { Suspense } from "react";
import type { Metadata } from "next";
import { api } from "@/lib/api";
import { FabricGuideView } from "@/components/content/FabricGuideView";

export const metadata: Metadata = {
  title: "ফ্যাব্রিক গাইড",
  description:
    "One Point Plus ফ্যাব্রিক গাইড: কটন, পিকে, লিনেন, সিল্ক, উল ও ফ্লিস—কোন কাপড় কোন মৌসুমে আরামদায়ক, যত্নের টিপস ও মিলিয়ে কেনাকাটা।",
  openGraph: {
    title: "ফ্যাব্রিক গাইড | One Point Plus",
    description:
      "শীতের জন্য উল ও ফ্লিস, সারাবছরের জন্য পিকে ও কটন, গরমের জন্য লিনেন, উৎসবের জন্য সিল্ক।",
  },
};

async function FabricGuideContent() {
  const posts = await api.getPosts();
  return <FabricGuideView posts={posts} />;
}

export default function FabricGuidePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1200px] px-4 py-12 text-[14px] text-[var(--color-text-muted)]">
          ফ্যাব্রিক গাইড লোড হচ্ছে...
        </div>
      }
    >
      <FabricGuideContent />
    </Suspense>
  );
}
