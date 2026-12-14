import React, { Suspense } from "react";
import type { Metadata } from "next";
import { OrderConfirmationView } from "@/components/checkout/OrderConfirmationView";

interface ConfirmationPageProps {
  params: Promise<{ code: string }>;
}

export const metadata: Metadata = {
  title: "অর্ডার কনফার্মেশন (Order Confirmation)",
  description: "One Point Plus অর্ডার রসিদ ও পেমেন্ট তথ্য।",
};

async function ConfirmationContent({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <OrderConfirmationView orderCode={decodeURIComponent(code)} />;
}

export default function OrderConfirmationPage({
  params,
}: ConfirmationPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[820px] px-4 py-12 text-[14px] text-[var(--color-text-muted)]">
          অর্ডার রসিদ লোড হচ্ছে...
        </div>
      }
    >
      <ConfirmationContent params={params} />
    </Suspense>
  );
}
