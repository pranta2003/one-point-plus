export interface CartItem {
  key: string;
  product_id: string;
  slug: string;
  name_bn: string;
  name_en: string;
  price_tk: number | null;
  colour: string;
  size: string;
  qty: number;
  image_url: string;
}
