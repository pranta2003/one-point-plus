import React from "react";
import type { Metadata } from "next";
import { AboutView } from "@/components/content/AboutView";

export const metadata: Metadata = {
  title: "আমাদের সম্পর্কে",
  description:
    "One Point Plus সম্পর্কে জানুন: ভালো মানের পোশাক, সঠিক দামে, নিশ্চিন্তে কেনাকাটা। ডেলিভারির আগে কোয়ালিটি চেক ও সারা দেশে ক্যাশ অন ডেলিভারি।",
  openGraph: {
    title: "আমাদের সম্পর্কে | One Point Plus",
    description:
      "নতুন পেজ, নতুন শুরু—প্রতিশ্রুতি একটাই: ভালো মানের পোশাক, সঠিক দামে, নিশ্চিন্তে কেনাকাটা।",
  },
};

export default function AboutPage() {
  return <AboutView />;
}
