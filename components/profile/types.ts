import type { Order } from "@/types";
import type { UserProfile } from "@/lib/api";

export type ProfileTabId =
  | "overview"
  | "info"
  | "orders"
  | "wishlist"
  | "messages"
  | "security";

export interface ProfileSharedProps {
  user: UserProfile;
  locale: "bn" | "en";
  orders: Order[];
  ordersLoading: boolean;
  onNavigateTab: (tab: ProfileTabId) => void;
}

export function getInitials(name?: string | null): string {
  if (!name) return "OP";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "OP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
