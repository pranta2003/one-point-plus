import { formatPriceTk } from "./format";

export const DEFAULT_FACEBOOK_PAGE_ID = "1571746892679063";
export const DEFAULT_FACEBOOK_PAGE_URL =
  "https://www.facebook.com/profile.php?id=1571746892679063";
export const DEFAULT_MESSENGER_URL = "https://m.me/1571746892679063";

export interface InboxOrderContext {
  productNameBn: string;
  productNameEn: string;
  priceTk: number | null;
  colour?: string;
  size?: string;
  qty?: number;
  orderCode?: string;
}

export function buildFacebookInboxMessage(ctx: InboxOrderContext): string {
  const lines = [
    "আসসালামু আলাইকুম, One Point Plus।",
    `পণ্য: ${ctx.productNameBn} (${ctx.productNameEn})`,
    `দাম: ${formatPriceTk(ctx.priceTk, "bn")}`,
  ];

  if (ctx.colour) {
    lines.push(`রঙ: ${ctx.colour}`);
  }
  if (ctx.size) {
    lines.push(`সাইজ: ${ctx.size}`);
  }
  if (ctx.qty && ctx.qty > 0) {
    lines.push(`পরিমাণ: ${ctx.qty}`);
  }
  if (ctx.orderCode) {
    lines.push(`অর্ডার কোড: ${ctx.orderCode}`);
  }

  lines.push("আমি অর্ডার / দাম সম্পর্কে জানতে চাই।");
  return lines.join("\n");
}

export function getFacebookPageUrl(customUrl?: string | null): string {
  return customUrl && customUrl.trim().length > 0
    ? customUrl
    : DEFAULT_FACEBOOK_PAGE_URL;
}

export function getMessengerInboxUrl(pageId = DEFAULT_FACEBOOK_PAGE_ID): string {
  return `https://m.me/${pageId}`;
}
