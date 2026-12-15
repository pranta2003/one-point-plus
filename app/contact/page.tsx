import React from "react";
import type { Metadata } from "next";
import { ContactView } from "@/components/content/ContactView";

export const metadata: Metadata = {
  title: "যোগাযোগ ও অর্ডার হেল্প",
  description:
    "One Point Plus ফেসবুক ইনবক্সে অর্ডার করুন। দ্রুত অর্ডার হেল্প FAQ: COD, ৮০/১২০ টাকা ডেলিভারি চার্জ ও ইনবক্সে দাম জানার পণ্য।",
  openGraph: {
    title: "যোগাযোগ ও অর্ডার হেল্প | One Point Plus",
    description:
      "Order via Facebook Inbox — One Point Plus (Page ID: 1571746892679063)।",
  },
};

export default function ContactPage() {
  return <ContactView />;
}
