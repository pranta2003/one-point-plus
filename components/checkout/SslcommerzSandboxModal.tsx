"use client";

import React, { useState } from "react";
import { Modal } from "@heroui/react";
import { CreditCard, Landmark, Lock, Smartphone, X } from "lucide-react";
import type { SslcommerzInitResponse } from "@/types";
import { useStore } from "@/context/StoreProvider";
import { formatPriceTk } from "@/lib/format";

interface SslcommerzSandboxModalProps {
  session: SslcommerzInitResponse | null;
  onSuccess: (tranId: string) => void;
  onCancel: () => void;
}

type GatewayTab = "cards" | "mobile" | "netbanking";

export function SslcommerzSandboxModal({
  session,
  onSuccess,
  onCancel,
}: SslcommerzSandboxModalProps) {
  const { locale } = useStore();
  const [tab, setTab] = useState<GatewayTab>("cards");
  const [processing, setProcessing] = useState(false);

  if (!session) return null;

  const handlePaySuccess = () => {
    setProcessing(true);
    window.setTimeout(() => {
      setProcessing(false);
      onSuccess(session.tran_id);
    }, 350);
  };

  return (
    <Modal
      isOpen={Boolean(session)}
      onOpenChange={(open) => {
        if (!open && !processing) onCancel();
      }}
    >
      <Modal.Backdrop isDismissable={!processing}>
        <Modal.Container size="md" placement="center" className="p-3 sm:p-4">
          <Modal.Dialog className="w-full max-w-[460px] p-0 rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] overflow-hidden">
            <Modal.Header className="w-full flex items-center justify-between px-5 py-4 bg-[var(--color-pine)] text-[var(--color-primary-contrast)]">
              <div className="space-y-0.5">
                <Modal.Heading className="text-[16px] font-bold font-brand">
                  SSLCommerz Sandbox Gateway
                </Modal.Heading>
                <p className="text-[12px] text-[var(--color-primary-contrast)]/80 tabular-nums">
                  {session.store_name} · Trx: {session.tran_id}
                </p>
              </div>
              <button
                type="button"
                onClick={onCancel}
                disabled={processing}
                aria-label="Cancel payment"
                className="h-9 w-9 inline-flex items-center justify-center rounded-[2px] border border-[var(--color-primary-contrast)]/30 text-[var(--color-primary-contrast)] hover:bg-[var(--color-primary-contrast)]/10"
              >
                <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </Modal.Header>

            <Modal.Body className="p-5 space-y-5">
              <div className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-3.5 flex items-center justify-between">
                <span className="text-[13px] text-[var(--color-text-muted)]">
                  {locale === "bn" ? "পরিশোধযোগ্য পরিমাণ" : "Payable Total"}
                </span>
                <span className="text-[20px] font-bold text-[var(--color-pine)] tabular-nums">
                  {formatPriceTk(session.amount_tk, locale)}
                </span>
              </div>

              {/* Selectable Gateway Channel Tabs */}
              <div
                role="tablist"
                aria-label="SSLCommerz payment channels"
                className="grid grid-cols-3 gap-2"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "cards"}
                  onClick={() => setTab("cards")}
                  className={`h-11 px-2 border rounded-[2px] inline-flex items-center justify-center gap-1.5 text-[12px] font-semibold transition-[background-color,border-color,color] duration-150 ease-out ${
                    tab === "cards"
                      ? "bg-[var(--color-pine)] text-[var(--color-primary-contrast)] border-[var(--color-pine)]"
                      : "bg-[var(--color-bg)] text-[var(--color-text)] border-[var(--color-border)]"
                  }`}
                >
                  <CreditCard
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>Cards</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "mobile"}
                  onClick={() => setTab("mobile")}
                  className={`h-11 px-2 border rounded-[2px] inline-flex items-center justify-center gap-1.5 text-[12px] font-semibold transition-[background-color,border-color,color] duration-150 ease-out ${
                    tab === "mobile"
                      ? "bg-[var(--color-pine)] text-[var(--color-primary-contrast)] border-[var(--color-pine)]"
                      : "bg-[var(--color-bg)] text-[var(--color-text)] border-[var(--color-border)]"
                  }`}
                >
                  <Smartphone
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>Mobile</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "netbanking"}
                  onClick={() => setTab("netbanking")}
                  className={`h-11 px-2 border rounded-[2px] inline-flex items-center justify-center gap-1.5 text-[12px] font-semibold transition-[background-color,border-color,color] duration-150 ease-out ${
                    tab === "netbanking"
                      ? "bg-[var(--color-pine)] text-[var(--color-primary-contrast)] border-[var(--color-pine)]"
                      : "bg-[var(--color-bg)] text-[var(--color-text)] border-[var(--color-border)]"
                  }`}
                >
                  <Landmark
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>Net Bank</span>
                </button>
              </div>

              <div className="border border-[var(--color-border)] p-4 text-[13px] text-[var(--color-text-muted)] space-y-1.5">
                {tab === "cards" && (
                  <>
                    <p className="font-semibold text-[var(--color-text)]">
                      Visa / Mastercard / Amex (Sandbox)
                    </p>
                    <p>
                      {locale === "bn"
                        ? "ব্যাকএন্ড লাইভ না থাকায় এটি স্যান্ডবক্স সিমুলেশন মোড।"
                        : "Frontend sandbox mode: simulate an instant SSLCommerz card approval."}
                    </p>
                  </>
                )}
                {tab === "mobile" && (
                  <>
                    <p className="font-semibold text-[var(--color-text)]">
                      bKash / Nagad / Rocket / Upay
                    </p>
                    <p>
                      {locale === "bn"
                        ? "মোবাইল ওয়ালেট স্যান্ডবক্স পেমেন্ট সম্পন্ন করতে নিচে ক্লিক করুন।"
                        : "Confirm simulated mobile banking authorization via SSLCommerz."}
                    </p>
                  </>
                )}
                {tab === "netbanking" && (
                  <>
                    <p className="font-semibold text-[var(--color-text)]">
                      Citytouch / BRAC / DBBL / IBBL Net Banking
                    </p>
                    <p>
                      {locale === "bn"
                        ? "ইন্টারনেট ব্যাংকিং স্যান্ডবক্স অনুমোদন নিশ্চিত করুন।"
                        : "Confirm simulated net banking payment."}
                    </p>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 text-[12px] text-[var(--color-text-muted)]">
                <Lock className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>SSLCommerz 256-bit Encrypted Sandbox Simulation</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={processing}
                  className="h-11 border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] text-[13px] font-semibold rounded-[2px] hover:border-[var(--color-pine)]"
                >
                  {locale === "bn" ? "বাতিল করুন" : "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={handlePaySuccess}
                  disabled={processing}
                  className="h-11 bg-[var(--color-success)] text-[var(--color-primary-contrast)] text-[13px] font-semibold rounded-[2px] hover:opacity-95"
                >
                  {processing
                    ? locale === "bn"
                      ? "প্রসেসিং..."
                      : "Processing..."
                    : locale === "bn"
                      ? "Pay Now (Success)"
                      : "Pay Now (Success)"}
                </button>
              </div>
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
