export type DeliveryZone = "inside_dhaka" | "outside_dhaka";

export type OrderStatus =
  | "new"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItemInput {
  product_id: string;
  colour: string;
  size: string;
  qty: number;
}

export interface OrderItem extends OrderItemInput {
  id: string;
  order_id: string;
  product_name_bn?: string;
  product_name_en?: string;
  unit_price_tk: number | null;
}

export interface CreateOrderPayload {
  customer_name: string;
  mobile: string;
  address: string;
  district: string;
  delivery_zone: DeliveryZone;
  items: OrderItemInput[];
  note?: string;
}

export interface Order {
  id: string;
  order_code: string;
  customer_name: string;
  mobile: string;
  address: string;
  district: string;
  delivery_zone: DeliveryZone;
  delivery_charge_tk: number;
  subtotal_tk: number;
  total_tk: number;
  has_inbox_priced_items: boolean;
  payment_method: "cod";
  status: OrderStatus;
  created_at: string;
  items: OrderItem[];
}
