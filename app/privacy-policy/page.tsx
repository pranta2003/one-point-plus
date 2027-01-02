import React from "react";
import type { Metadata } from "next";
import { PrivacyPolicyView } from "@/components/content/PrivacyPolicyView";

export const metadata: Metadata = {
  title: "Privacy Policy | প্রাইভেসি পলিসি",
  description:
    "One Point Plus (Dhaka, Bangladesh) privacy policy covering customer order details, Google Sign-In data, cookies, and account security.",
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyView />;
}
