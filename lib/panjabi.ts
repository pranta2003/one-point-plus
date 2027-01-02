import type { CartItem, Product } from "@/types";

type PanjabiLike = Pick<Product, "slug" | "category_id" | "category"> | Pick<CartItem, "slug" | "product_id">;

export function isPanjabiProduct(item: PanjabiLike | null | undefined): boolean {
  if (!item) return false;
  if ("category_id" in item && item.category_id === "cat-panjabi") {
    return true;
  }
  if ("category" in item && item.category?.slug === "panjabi") {
    return true;
  }
  if (typeof item.slug === "string" && item.slug.toLowerCase().includes("panjabi")) {
    return true;
  }
  if (
    "product_id" in item &&
    typeof item.product_id === "string" &&
    item.product_id.toLowerCase().includes("panjabi")
  ) {
    return true;
  }
  return false;
}

export function hasPanjabiInCart(items: CartItem[]): boolean {
  return items.some((item) => isPanjabiProduct(item));
}
