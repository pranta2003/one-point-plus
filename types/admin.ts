export interface AdminUser {
  id: string | null;
  username: string;
  display_name: string;
  role: string;
  is_active?: boolean;
  two_factor_enabled?: boolean;
  backup_codes_remaining?: number;
  last_login_at?: string | null;
  last_login_ip?: string | null;
  created_at?: string;
}

export interface AdminTeamMember {
  id: string;
  full_name: string;
  display_name: string;
  email: string;
  username: string;
  role: string;
  is_active: boolean;
  two_factor_enabled: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface AdminSecurityConfigResponse {
  turnstileEnabled: boolean;
}

export interface AdminLoginResponse {
  token?: string;
  admin?: AdminUser;
  requiresTwoFactor?: boolean;
  mfaToken?: string;
}

export interface Admin2FAVerifyResponse {
  token: string;
  admin: AdminUser;
  usedBackupCode?: boolean;
  remainingBackupCodesCount?: number;
}

export interface Admin2FASetupResponse {
  issuer: string;
  account: string;
  otpauthUrl: string;
  qrCodeDataUrl: string;
  manualEntryKey: string;
  two_factor_enabled: boolean;
}

export interface Admin2FAEnableResponse {
  ok: boolean;
  two_factor_enabled: boolean;
  backupCodes: string[];
}

export interface AdminOverviewResponse {
  kpis?: {
    total_orders: number;
    pending_orders: number;
    total_revenue_tk: number;
    cod_due_tk: number;
    total_customers: number;
    low_stock_count: number;
  };
  total_orders?: number;
  pending_orders?: number;
  total_revenue_tk?: number;
  cod_due_tk?: number;
  revenue: {
    today_tk: number;
    last_7d_tk: number;
    last_30d_tk: number;
    total_tk?: number;
    delivered_tk: number;
    pending_cod_collectible_tk: number;
  };
  order_counts_by_status: Record<string, number>;
  recent_orders?: AdminOrder[];
  carts: {
    active_count: number;
    abandoned_count: number;
    abandoned_value_tk: number;
  };
  total_customers: number;
  unread_open_messages: number;
  low_stock_count: number;
  low_stock_variants: Array<{
    id: string;
    product_id: string;
    product_name_en: string;
    product_name_bn: string;
    slug: string;
    size: string;
    sku: string | null;
    stock_qty: number;
    low_stock_threshold: number;
  }>;
  guardrail_blocked_chat_count: number;
  top_products: Array<{
    product_id: string;
    name_en: string;
    name_bn: string;
    qty_sold: number;
    revenue_tk: number;
  }>;
  daily_revenue_14d: Array<{
    date: string;
    revenue: number;
    orders: number;
  }>;
}

export type AdminOrderStatus =
  | "new"
  | "pending"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";

export type AdminPaymentStatus =
  | "unpaid"
  | "pending"
  | "paid"
  | "partial"
  | "refunded"
  | "failed"
  | "cancelled"
  | "verification_pending";

export type AdminPaymentMethod =
  | "cod"
  | "sslcommerz"
  | "bkash"
  | "nagad"
  | "rocket"
  | "bank";

export interface AdminOrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name_bn?: string | null;
  product_name_en?: string | null;
  colour: string;
  size: string;
  qty: number;
  unit_price_tk: number | null;
  product?: {
    id: string;
    slug: string;
    name_en: string;
    name_bn: string;
  };
}

export interface AdminOrder {
  id: string;
  order_code: string;
  customer_name: string;
  mobile: string;
  address: string;
  district: string;
  delivery_zone: "inside_dhaka" | "outside_dhaka";
  delivery_charge_tk: number;
  subtotal_tk: number;
  total_tk: number;
  has_inbox_priced_items: boolean;
  payment_method: AdminPaymentMethod;
  payment_status: AdminPaymentStatus;
  tran_id?: string | null;
  mfs_sender_number?: string | null;
  mfs_trx_id?: string | null;
  courier_name?: string | null;
  tracking_code?: string | null;
  pathao_city_id?: number | null;
  pathao_zone_id?: number | null;
  pathao_area_id?: number | null;
  consignment_id?: string | null;
  courier_status?: string | null;
  parcel_weight_kg?: number;
  quoted_subtotal?: number | null;
  quote_note?: string | null;
  internal_note?: string | null;
  note?: string | null;
  status: AdminOrderStatus;
  status_updated_at?: string | null;
  created_at: string;
  items: AdminOrderItem[];
}

export interface AdminAuditEntry {
  id: string;
  admin_user_id?: string | null;
  admin_username: string;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  summary: string;
  before_json?: Record<string, unknown> | null;
  after_json?: Record<string, unknown> | null;
  ip_address?: string | null;
  created_at: string;
}

export interface AdminOrderDetailResponse {
  order: AdminOrder;
  customer: {
    id: string;
    full_name: string;
    email?: string | null;
    mobile?: string | null;
    address?: string | null;
    district?: string | null;
    created_at: string;
  } | null;
  audit_timeline: AdminAuditEntry[];
}

export interface AdminProductVariant {
  id: string;
  product_id: string;
  size: string;
  sku: string | null;
  stock_qty: number;
  low_stock_threshold: number;
}

export interface AdminProduct {
  id: string;
  slug: string;
  name_bn: string;
  name_en: string;
  category_id: string;
  category?: {
    id: string;
    slug: string;
    name_bn: string;
    name_en: string;
  };
  fabric: string;
  price_tk: number | null;
  original_price_tk?: number | null;
  discount_percent?: number | null;
  description_bn: string;
  description_en?: string | null;
  is_featured: boolean;
  is_winter?: boolean;
  is_winter_focus?: boolean;
  is_active: boolean;
  created_at: string;
  images: Array<{
    id: string;
    product_id: string;
    url: string;
    alt_text: string;
    sort_order: number;
  }>;
  variants: Array<{
    id: string;
    product_id: string;
    colour: string;
    colour_hex?: string | null;
    size: string;
    stock: number | null;
  }>;
  product_variants?: AdminProductVariant[];
}

export interface AdminCustomer {
  id: string;
  full_name: string;
  email?: string | null;
  mobile?: string | null;
  phone?: string | null;
  address?: string | null;
  district?: string | null;
  auth_provider: string;
  created_at: string;
  updated_at: string;
  order_count: number;
  total_spent_tk?: number;
  lifetime_spent_tk: number;
  last_order_at?: string | null;
  missing_fields?: string[];
  has_active_cart: boolean;
  active_cart_subtotal: number;
}

export interface AdminCustomerDetailResponse {
  customer: AdminCustomer;
  orders: AdminOrder[];
  active_cart: AdminCartSession | null;
  support_messages: AdminSupportMessage[];
}

export interface AdminCartItemSnapshot {
  product_id: string;
  slug: string;
  name_en: string;
  name_bn: string;
  size: string | null;
  colour: string | null;
  qty: number;
  unit_price_tk: number | null;
}

export interface AdminCartSession {
  id: string;
  session_id: string;
  user_id?: string | null;
  customer_name?: string | null;
  customer_contact?: string | null;
  items_json: AdminCartItemSnapshot[];
  item_count: number;
  subtotal: number;
  converted_order_id?: string | null;
  last_active_at: string;
  created_at: string;
  user?: {
    id: string;
    full_name: string;
    email?: string | null;
    mobile?: string | null;
  } | null;
}

export interface AdminSupportMessage {
  id: string;
  user_id?: string | null;
  sender_name: string;
  sender_contact: string;
  subject: string;
  message: string;
  admin_reply?: string | null;
  status: "open" | "replied" | "closed";
  created_at: string;
  updated_at?: string;
  user?: {
    id: string;
    full_name: string;
    email?: string | null;
    mobile?: string | null;
  } | null;
}

export interface AdminChatLog {
  id: string;
  session_id: string;
  role: string;
  content: string;
  blocked_by_guardrail: boolean;
  created_at: string;
}

export interface AdminSubscriber {
  id: string;
  contact: string;
  channel: string;
  source: string;
  created_at: string;
}

export interface AdminConsentLog {
  id: string;
  session_id?: string | null;
  analytics: boolean;
  marketing: boolean;
  created_at: string;
}

export interface AdminStoreSettings {
  id: string;
  delivery_inside_dhaka: number;
  delivery_outside_dhaka: number;
  cod_enabled: boolean;
  announcement_en: string;
  announcement_bn: string;
  support_phone: string | null;
  support_email: string | null;
  default_low_stock: number;
  updated_at?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}
