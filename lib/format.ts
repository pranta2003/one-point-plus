import type { DeliveryZone } from "@/types";

const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBanglaDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BANGLA_DIGITS[Number(digit)] ?? digit);
}

export function formatPriceTk(
  priceTk: number | null | undefined,
  locale: "bn" | "en" = "bn"
): string {
  if (priceTk === null || priceTk === undefined) {
    return locale === "bn" ? "ইনবক্সে দাম জানুন" : "Ask Price";
  }
  const formatted = priceTk.toLocaleString("en-US");
  if (locale === "bn") {
    return `৳${toBanglaDigits(formatted)}`;
  }
  return `৳${formatted}`;
}

export function formatShortPriceTk(priceTk: number | null | undefined): string {
  if (priceTk === null || priceTk === undefined) {
    return "ইনবক্সে দাম জানুন";
  }
  return `৳${priceTk}`;
}

export function getDeliveryChargeTk(
  zone: DeliveryZone,
  insideDhakaTk = 80,
  outsideDhakaTk = 120
): number {
  return zone === "inside_dhaka" ? insideDhakaTk : outsideDhakaTk;
}

export function isValidBangladeshiMobile(input: string): boolean {
  const cleaned = input.replace(/[\s-]/g, "");
  return /^(?:\+?88)?01[3-9]\d{8}$/.test(cleaned);
}

export function normalizeBangladeshiMobile(input: string): string {
  const cleaned = input.replace(/[\s-]/g, "");
  if (cleaned.startsWith("+88")) {
    return cleaned.slice(3);
  }
  if (cleaned.startsWith("8801")) {
    return cleaned.slice(2);
  }
  return cleaned;
}

export function formatDateBn(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat("bn-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}
