import type { AdminOrder } from "@/types/admin";

export const LAST_SEEN_ORDER_KEY = "opp_admin_last_seen_order_at";
export const ALERTS_ENABLED_KEY = "opp_admin_alerts_enabled_v1";

export function getLastSeenOrderAt(): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LAST_SEEN_ORDER_KEY);
    if (!raw) return null;
    const asNumber = Number(raw);
    if (Number.isFinite(asNumber) && asNumber > 0) return asNumber;
    const parsed = Date.parse(raw);
    return Number.isNaN(parsed) ? null : parsed;
  } catch {
    return null;
  }
}

export function setLastSeenOrderAt(value: string | number): void {
  if (typeof window === "undefined") return;
  try {
    const iso =
      typeof value === "number"
        ? new Date(value).toISOString()
        : new Date(value).toISOString();
    window.localStorage.setItem(LAST_SEEN_ORDER_KEY, iso);
  } catch {
    // ignore storage quota errors
  }
}

export function getAlertsEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(ALERTS_ENABLED_KEY) === "true";
  } catch {
    return false;
  }
}

export function setAlertsEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ALERTS_ENABLED_KEY, enabled ? "true" : "false");
  } catch {
    // ignore storage errors
  }
}

export function playOrderAlertChime(): void {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, startOffset: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + startOffset);

      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.08, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + startOffset + duration
      );

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    playTone(880, 0, 0.18);
    playTone(1174.66, 0.16, 0.28);

    window.setTimeout(() => {
      ctx.close().catch(() => undefined);
    }, 650);
  } catch {
    // ignore Web Audio restrictions
  }
}

export function sendBrowserOrderNotification(
  order: AdminOrder,
  locale: "bn" | "en"
): void {
  if (typeof window === "undefined") return;
  if (!("Notification" in window) || Notification.permission !== "granted") {
    return;
  }
  try {
    const title =
      locale === "bn"
        ? `নতুন অর্ডার: ${order.order_code}`
        : `New Order: ${order.order_code}`;
    const body =
      locale === "bn"
        ? `${order.customer_name} — ৳${order.total_tk.toLocaleString()} (${order.district})`
        : `${order.customer_name} — ৳${order.total_tk.toLocaleString()} (${order.district})`;

    new Notification(title, {
      body,
      tag: `opp-order-${order.order_code}`,
    });
  } catch {
    // ignore Notification API restrictions
  }
}

export function formatAdminVariant(
  colour?: string | null,
  size?: string | null
): string {
  const cleanColour = (colour || "").trim();
  const cleanSize = (size || "").trim();
  const hasRealColour =
    cleanColour.length > 0 && cleanColour.toLowerCase() !== "default";
  if (hasRealColour && cleanSize) {
    return `${cleanColour} · ${cleanSize}`;
  }
  return cleanSize || cleanColour || "—";
}

export function formatOrderForPathao(order: AdminOrder): string {
  const itemsText =
    order.items && order.items.length > 0
      ? order.items
          .map((item) => {
            const name =
              item.product_name_en ||
              item.product?.name_en ||
              item.product_name_bn ||
              item.product?.name_bn ||
              item.product_id;
            const variant = formatAdminVariant(item.colour, item.size);
            return `${name} (${variant}) x${item.qty}`;
          })
          .join(", ")
      : "—";

  const codAmount =
    order.payment_status === "paid"
      ? "৳0 (Prepaid)"
      : `৳${order.total_tk.toLocaleString("en-US")}`;

  return [
    `Order ID: ${order.order_code}`,
    `Name: ${order.customer_name}`,
    `Phone: ${order.mobile}`,
    `Address: ${order.address}`,
    `District: ${order.district}`,
    `COD Amount: ${codAmount}`,
    `Items: ${itemsText}`,
  ].join(" | ");
}
