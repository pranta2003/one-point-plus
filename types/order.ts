export type DeliveryZone = "inside_dhaka" | "outside_dhaka";

export type PaymentMethod =
  | "cod"
  | "sslcommerz"
  | "bkash"
  | "nagad"
  | "rocket"
  | "bank";

export type PaymentStatus =
  | "unpaid"
  | "pending"
  | "paid"
  | "partial"
  | "refunded"
  | "verification_pending"
  | "failed"
  | "cancelled";

export type OrderStatus =
  | "new"
  | "pending"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";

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
  payment_method: PaymentMethod;
  mfs_sender_number?: string | null;
  mfs_trx_id?: string | null;
  tran_id?: string | null;
  items: OrderItemInput[];
  note?: string;
  cart_session_id?: string | null;
}

export interface SslcommerzInitPayload {
  order_code?: string;
  customer_name: string;
  mobile: string;
  address: string;
  district: string;
  delivery_zone: DeliveryZone;
  amount_tk: number;
}

export interface SslcommerzInitResponse {
  mode: "remote" | "sandbox";
  gateway_url?: string;
  tran_id: string;
  store_name: "One Point Plus";
  amount_tk: number;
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
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  tran_id?: string | null;
  mfs_sender_number?: string | null;
  mfs_trx_id?: string | null;
  status: OrderStatus;
  created_at: string;
  items: OrderItem[];
}
