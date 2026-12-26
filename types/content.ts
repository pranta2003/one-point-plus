import type { FabricType } from "./catalog";

export type PostType = "selling" | "review" | "marketing";

export interface Post {
  id: string;
  slug: string;
  title_bn: string;
  title_en?: string;
  body_bn: string;
  type: PostType;
  fabric_tag?: FabricType | null;
  season_tag?: string | null;
  cover_image_url: string | null;
  published_at: string;
}

export interface CreatePostPayload {
  slug: string;
  title_bn: string;
  title_en?: string;
  body_bn: string;
  type: PostType;
  fabric_tag?: FabricType | null;
  season_tag?: string | null;
  cover_image_url: string | null;
  published_at: string;
}

export interface SiteSettings {
  brand_name: "One Point Plus";
  facebook_page_id: string;
  facebook_page_url: string;
  delivery_inside_dhaka_tk: number;
  delivery_outside_dhaka_tk: number;
  cod_enabled?: boolean;
  announcement_bar_bn: string;
  announcement_en?: string;
  announcement_bn?: string;
  active_season: "winter" | "summer" | "all";
  contact_phone: string | null;
  support_phone?: string | null;
  support_email?: string | null;
  whatsapp_number: string | null;
  shop_address: string | null;
}
