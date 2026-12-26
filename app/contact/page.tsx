import React from "react";
import type { Metadata } from "next";
import { ContactView } from "@/components/content/ContactView";

export const metadata: Metadata = {
  title: "যোগাযোগ ও অর্ডার হেল্প",
  description:
    "One Point Plus ডিরেক্ট সাপোর্ট ও ইন-অ্যাপ মেসেজিংয়ে যোগাযোগ করুন। দ্রুত অর্ডার হেল্প FAQ: COD, ৮০/১২০ টাকা ডেলিভারি চার্জ ও কাস্টম অর্ডার সহায়তা।",
  openGraph: {
    title: "যোগাযোগ ও অর্ডার হেল্প | One Point Plus",
    description:
      "One Point Plus Direct Support & In-App Messaging — COD Order Help & Sizing.",
  },
};

export default function ContactPage() {
  return <ContactView />;
}
