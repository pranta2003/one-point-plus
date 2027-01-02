import React from "react";
import type { Metadata } from "next";
import { TermsView } from "@/components/content/TermsView";

export const metadata: Metadata = {
  title: "Terms of Service | শর্তাবলী",
  description:
    "One Point Plus (Dhaka, Bangladesh) terms of service for orders, Cash on Delivery, nationwide shipping, and size exchanges.",
};

export default function TermsPage() {
  return <TermsView />;
}
