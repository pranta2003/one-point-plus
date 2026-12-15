import React from "react";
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

export default async function FabricGuidePage() {
  const posts = await api.getPosts();

  return <FabricGuideView posts={posts} />;
}
