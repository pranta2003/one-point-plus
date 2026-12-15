import React from "react";
import type { Metadata } from "next";
import { DeliveryCodView } from "@/components/content/DeliveryCodView";

export const metadata: Metadata = {
  title: "ডেলিভারি ও ক্যাশ অন ডেলিভারি নীতি",
  description:
    "সারা দেশে ক্যাশ অন ডেলিভারি: ঢাকার ভিতরে ৮০ টাকা, ঢাকার বাইরে ১২০ টাকা ডেলিভারি চার্জ। পণ্য হাতে পেয়ে পেমেন্ট, ডেলিভারির আগে কোয়ালিটি চেক।",
  openGraph: {
    title: "ডেলিভারি ও COD নীতি | One Point Plus",
    description:
      "ঢাকার ভিতরে ৮০ টাকা · ঢাকার বাইরে ১২০ টাকা · পণ্য হাতে পেয়ে পেমেন্ট।",
  },
};

export default function DeliveryCodPage() {
  return <DeliveryCodView />;
}
