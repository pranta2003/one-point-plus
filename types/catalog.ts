export type FabricType =
  | "Cotton"
  | "Pique"
  | "Linen"
  | "Silk"
  | "Wool"
  | "Fleece"
  | "Blend";

export interface Category {
  id: string;
  slug: string;
  name_bn: string;
  name_en: string;
  sort_order: number;
  is_active: boolean;
  thumbnail_url?: string | null;
  parent_slug?: string | null;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_text: string;
  sort_order: number;
  cropPosition?: "object-top" | "object-center" | "object-bottom";
  zoomScale?: number;
}

export interface Variant {
  id: string;
  product_id: string;
  colour: string;
  colour_hex?: string | null;
  size: string;
  stock: number | null;
}

export interface Product {
  id: string;
  slug: string;
  name_bn: string;
  name_en: string;
  category_id: string;
  category?: Category;
  fabric: FabricType;
  price_tk: number | null;
  discount_percent?: number;
  original_price_tk?: number;
  description_bn: string;
  description_en?: string | null;
  is_featured: boolean;
  is_winter_focus: boolean;
  is_active: boolean;
  created_at: string;
  images: ProductImage[];
  variants: Variant[];
}

export interface ProductListResponse {
  items: Product[];
  total: number;
}

export interface CreateProductPayload {
  slug: string;
  name_bn: string;
  name_en: string;
  category_id: string;
  fabric: FabricType;
  price_tk: number | null;
  description_bn: string;
  description_en?: string | null;
  is_featured: boolean;
  is_winter_focus: boolean;
  is_active: boolean;
  images: Array<{ url: string; alt_text: string; sort_order: number }>;
  variants: Array<{
    colour: string;
    colour_hex?: string | null;
    size: string;
    stock: number | null;
  }>;
}
