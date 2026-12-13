import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ShopCatalogView } from "@/components/catalog/ShopCatalogView";

export const metadata: Metadata = {
  title: "সব কালেকশন (Shop)",
  description:
    "One Point Plus এর সব মেনস ও বেবি পোশাক: পোলো টি-শার্ট, ক্যাজুয়াল টি-শার্ট, উইন্টার হুডি, জ্যাকেট, ফর্মাল শার্ট ও সিল্ক শার্ট। সারা দেশে ক্যাশ অন ডেলিভারি।",
};

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-8 text-[14px] text-[var(--color-text-muted)]">
          কালেকশন লোড হচ্ছে...
        </div>
      }
    >
      <ShopCatalogView />
    </Suspense>
  );
}
