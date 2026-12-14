import React, { Suspense } from "react";
import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "চেকআউট (Checkout)",
  description:
    "One Point Plus অর্ডার ও পেমেন্ট চেকআউট: সারা দেশে ক্যাশ অন ডেলিভারি (৮০ / ১২০ টাকা), SSLCommerz, bKash, Nagad এবং Rocket।",
};

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-10 text-[14px] text-[var(--color-text-muted)]">
          চেকআউট লোড হচ্ছে...
        </div>
      }
    >
      <CheckoutView />
    </Suspense>
  );
}
