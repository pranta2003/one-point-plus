import type {
  Category,
  CreateOrderPayload,
  CreatePostPayload,
  CreateProductPayload,
  FabricType,
  Order,
  OrderStatus,
  Post,
  PostType,
  Product,
  ProductListResponse,
  SiteSettings,
  SslcommerzInitPayload,
  SslcommerzInitResponse,
} from "@/types";
import { getDeliveryChargeTk, normalizeBangladeshiMobile } from "./format";
import {
  SEED_CATEGORIES,
  SEED_ORDERS,
  SEED_POSTS,
  SEED_PRODUCTS,
  SEED_SETTINGS,
} from "./mock-data";

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "";

const STORAGE_KEYS = {
  products: "opp_mock_products_v1",
  orders: "opp_mock_orders_v1",
  posts: "opp_mock_posts_v1",
  settings: "opp_mock_settings_v1",
} as const;

export interface UserProfile {
  id: string;
  full_name: string;
  mobile: string;
  email?: string;
  address?: string;
  district?: string;
  avatar_url?: string | null;
  provider?: "google" | "local" | string;
  is_admin?: boolean;
  created_at: string;
}

export interface CustomerMessage {
  id: string;
  sender_name: string;
  sender_contact: string;
  subject: string;
  message: string;
  reply?: string | null;
  status: "pending" | "replied" | "closed";
  created_at: string;
  replied_at?: string | null;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface ProductQuery {
  category?: string;
  fabric?: FabricType | string;
  q?: string;
  featured?: boolean;
  winter?: boolean;
  priced_only?: boolean;
  sort?: "newest" | "price_asc" | "price_desc";
  include_inactive?: boolean;
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function readLocalStore<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalStore<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

async function requestJson<T>(
  path: string,
  init?: RequestInit & { adminKey?: string; timeoutMs?: number }
): Promise<T> {
  if (!API_BASE) {
    throw new Error("API_BASE_UNSET");
  }
  const headers = new Headers(init?.headers);
  if (!(init?.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (init?.adminKey) {
    headers.set("x-admin-key", init.adminKey);
  }

  const controller = new AbortController();
  const timeoutMs = init?.timeoutMs ?? 4500;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
  } catch (err: any) {
    clearTimeout(timeoutId);
    throw new Error(err?.name === "AbortError" ? "Request timeout" : (err?.message || "Network request failed"));
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const payload = (await res.json()) as {
        error?: string | { message?: string };
        message?: string;
      };
      if (typeof payload?.error === "string") {
        message = payload.error;
      } else {
        message = payload?.error?.message || payload?.message || message;
      }
    } catch {
      // Ignore parse failure
    }
    const err = new Error(message) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return (await res.json()) as T;
}

function getLocalProducts(): Product[] {
  return readLocalStore<Product[]>(STORAGE_KEYS.products, SEED_PRODUCTS);
}

function getLocalOrders(): Order[] {
  return readLocalStore<Order[]>(STORAGE_KEYS.orders, SEED_ORDERS);
}

function getLocalPosts(): Post[] {
  return readLocalStore<Post[]>(STORAGE_KEYS.posts, SEED_POSTS);
}

function getLocalSettings(): SiteSettings {
  return readLocalStore<SiteSettings>(STORAGE_KEYS.settings, SEED_SETTINGS);
}

function filterMockProducts(products: Product[], query?: ProductQuery): Product[] {
  let list = products.filter((p) => (query?.include_inactive ? true : p.is_active));

  if (query?.category && query.category !== "all") {
    list = list.filter((p) => {
      const cat = p.category || SEED_CATEGORIES.find((c) => c.id === p.category_id);
      return cat?.slug === query.category;
    });
  }

  if (query?.fabric && query.fabric !== "all") {
    list = list.filter(
      (p) => p.fabric.toLowerCase() === query.fabric?.toLowerCase()
    );
  }

  if (query?.featured) {
    list = list.filter((p) => p.is_featured);
  }

  if (query?.winter) {
    list = list.filter((p) => p.is_winter_focus);
  }

  if (query?.priced_only) {
    list = list.filter((p) => p.price_tk !== null);
  }

  if (query?.q && query.q.trim().length > 0) {
    const needle = query.q.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name_en.toLowerCase().includes(needle) ||
        p.name_bn.toLowerCase().includes(needle) ||
        p.fabric.toLowerCase().includes(needle) ||
        p.description_bn.toLowerCase().includes(needle)
    );
  }

  if (query?.sort === "price_asc") {
    list = [...list].sort((a, b) => (a.price_tk ?? 999999) - (b.price_tk ?? 999999));
  } else if (query?.sort === "price_desc") {
    list = [...list].sort((a, b) => (b.price_tk ?? -1) - (a.price_tk ?? -1));
  } else {
    list = [...list].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  return list;
}

export const api = {
  isRemoteEnabled(): boolean {
    return Boolean(API_BASE);
  },

  async getSettings(): Promise<SiteSettings> {
    try {
      return await requestJson<SiteSettings>("/settings");
    } catch {
      return getLocalSettings();
    }
  },

  async getPublicSettings(): Promise<{
    delivery_inside_dhaka: number;
    delivery_outside_dhaka: number;
    cod_enabled: boolean;
    announcement_en: string;
    announcement_bn: string;
    support_phone: string | null;
    support_email: string | null;
  } | null> {
    try {
      return await requestJson("/settings/public");
    } catch {
      return null;
    }
  },

  async syncCart(
    payload: {
      session_id: string;
      items: Array<{
        product_id: string;
        size?: string | null;
        colour?: string | null;
        qty: number;
      }>;
      customer_name?: string | null;
      customer_contact?: string | null;
    },
    token?: string | null
  ): Promise<void> {
    if (!API_BASE) return;
    try {
      await requestJson("/cart/sync", {
        method: "POST",
        body: JSON.stringify(payload),
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch {
      // Silent background sync: never interrupt storefront UI if offline
    }
  },

  async clearSyncedCart(sessionId: string, convertedOrderId?: string): Promise<void> {
    if (!API_BASE || !sessionId) return;
    try {
      const qs = convertedOrderId
        ? `?converted_order_id=${encodeURIComponent(convertedOrderId)}`
        : "";
      await requestJson(`/cart/sync/${encodeURIComponent(sessionId)}${qs}`, {
        method: "DELETE",
      });
    } catch {
      // Silent cleanup
    }
  },

  async updateSettings(
    patch: Partial<SiteSettings>,
    adminKey?: string
  ): Promise<SiteSettings> {
    try {
      return await requestJson<SiteSettings>("/admin/settings", {
        method: "PATCH",
        body: JSON.stringify(patch),
        adminKey,
      });
    } catch {
      const updated = { ...getLocalSettings(), ...patch };
      writeLocalStore(STORAGE_KEYS.settings, updated);
      return updated;
    }
  },

  async getCategories(): Promise<Category[]> {
    try {
      return await requestJson<Category[]>("/categories");
    } catch {
      return [...SEED_CATEGORIES].sort((a, b) => a.sort_order - b.sort_order);
    }
  },

  async getProducts(query?: ProductQuery): Promise<ProductListResponse> {
    try {
      const params = new URLSearchParams();
      if (query?.category) params.set("category", query.category);
      if (query?.fabric) params.set("fabric", query.fabric);
      if (query?.q) params.set("q", query.q);
      if (query?.featured) params.set("featured", "true");
      if (query?.winter) params.set("winter", "true");
      if (query?.priced_only) params.set("priced_only", "true");
      if (query?.sort) params.set("sort", query.sort);
      const qs = params.toString();
      return await requestJson<ProductListResponse>(`/products${qs ? `?${qs}` : ""}`);
    } catch {
      const filtered = filterMockProducts(getLocalProducts(), query);
      return { items: filtered, total: filtered.length };
    }
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    try {
      return await requestJson<Product>(`/products/${encodeURIComponent(slug)}`);
    } catch {
      const found = getLocalProducts().find((p) => p.slug === slug);
      return found ?? null;
    }
  },

  async createProduct(
    payload: CreateProductPayload,
    adminKey?: string
  ): Promise<Product> {
    try {
      return await requestJson<Product>("/admin/products", {
        method: "POST",
        body: JSON.stringify(payload),
        adminKey,
      });
    } catch {
      const id = `prod-${Date.now()}`;
      const category = SEED_CATEGORIES.find((c) => c.id === payload.category_id);
      const newProduct: Product = {
        id,
        slug: payload.slug,
        name_bn: payload.name_bn,
        name_en: payload.name_en,
        category_id: payload.category_id,
        category,
        fabric: payload.fabric,
        price_tk: payload.price_tk,
        description_bn: payload.description_bn,
        is_featured: payload.is_featured,
        is_winter_focus: payload.is_winter_focus,
        is_active: payload.is_active,
        created_at: new Date().toISOString(),
        images: payload.images.map((img, i) => ({
          id: `${id}-img-${i + 1}`,
          product_id: id,
          url: img.url,
          alt_text: img.alt_text,
          sort_order: img.sort_order,
        })),
        variants: payload.variants.map((v, i) => ({
          id: `${id}-var-${i + 1}`,
          product_id: id,
          colour: v.colour,
          colour_hex: v.colour_hex ?? null,
          size: v.size,
          stock: v.stock,
        })),
      };
      const updated = [newProduct, ...getLocalProducts()];
      writeLocalStore(STORAGE_KEYS.products, updated);
      return newProduct;
    }
  },

  async updateProduct(
    id: string,
    patch: Partial<CreateProductPayload>,
    adminKey?: string
  ): Promise<Product> {
    try {
      return await requestJson<Product>(`/admin/products/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
        adminKey,
      });
    } catch {
      const list = getLocalProducts();
      const idx = list.findIndex((p) => p.id === id);
      if (idx === -1) throw new Error("Product not found");
      const current = list[idx];
      const next: Product = {
        ...current,
        ...patch,
        category: patch.category_id
          ? SEED_CATEGORIES.find((c) => c.id === patch.category_id)
          : current.category,
        images: patch.images
          ? patch.images.map((img, i) => ({
              id: `${id}-img-${i + 1}`,
              product_id: id,
              url: img.url,
              alt_text: img.alt_text,
              sort_order: img.sort_order,
            }))
          : current.images,
        variants: patch.variants
          ? patch.variants.map((v, i) => ({
              id: `${id}-var-${i + 1}`,
              product_id: id,
              colour: v.colour,
              colour_hex: v.colour_hex ?? null,
              size: v.size,
              stock: v.stock,
            }))
          : current.variants,
      };
      const updated = [...list];
      updated[idx] = next;
      writeLocalStore(STORAGE_KEYS.products, updated);
      return next;
    }
  },

  async deleteProduct(id: string, adminKey?: string): Promise<void> {
    try {
      await requestJson<{ deleted: boolean }>(
        `/admin/products/${encodeURIComponent(id)}`,
        { method: "DELETE", adminKey }
      );
    } catch {
      const updated = getLocalProducts().filter((p) => p.id !== id);
      writeLocalStore(STORAGE_KEYS.products, updated);
    }
  },

  async getPosts(filter?: { type?: PostType; fabric?: string }): Promise<Post[]> {
    try {
      const params = new URLSearchParams();
      if (filter?.type) params.set("type", filter.type);
      if (filter?.fabric) params.set("fabric", filter.fabric);
      const qs = params.toString();
      return await requestJson<Post[]>(`/posts${qs ? `?${qs}` : ""}`);
    } catch {
      let list = getLocalPosts();
      if (filter?.type) {
        list = list.filter((p) => p.type === filter.type);
      }
      if (filter?.fabric && filter.fabric !== "all") {
        list = list.filter(
          (p) => p.fabric_tag?.toLowerCase() === filter.fabric?.toLowerCase()
        );
      }
      return [...list].sort(
        (a, b) =>
          new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
      );
    }
  },

  async getPostBySlug(slug: string): Promise<Post | null> {
    try {
      return await requestJson<Post>(`/posts/${encodeURIComponent(slug)}`);
    } catch {
      return getLocalPosts().find((p) => p.slug === slug) ?? null;
    }
  },

  async createPost(payload: CreatePostPayload, adminKey?: string): Promise<Post> {
    try {
      return await requestJson<Post>("/admin/posts", {
        method: "POST",
        body: JSON.stringify(payload),
        adminKey,
      });
    } catch {
      const newPost: Post = {
        id: `post-${Date.now()}`,
        ...payload,
      };
      const updated = [newPost, ...getLocalPosts()];
      writeLocalStore(STORAGE_KEYS.posts, updated);
      return newPost;
    }
  },

  async updatePost(
    id: string,
    patch: Partial<CreatePostPayload>,
    adminKey?: string
  ): Promise<Post> {
    try {
      return await requestJson<Post>(`/admin/posts/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
        adminKey,
      });
    } catch {
      const list = getLocalPosts();
      const idx = list.findIndex((p) => p.id === id);
      if (idx === -1) throw new Error("Post not found");
      const next: Post = {
        ...list[idx],
        ...patch,
      };
      const updated = [...list];
      updated[idx] = next;
      writeLocalStore(STORAGE_KEYS.posts, updated);
      return next;
    }
  },

  async deletePost(id: string, adminKey?: string): Promise<void> {
    try {
      await requestJson<{ deleted: boolean }>(
        `/admin/posts/${encodeURIComponent(id)}`,
        { method: "DELETE", adminKey }
      );
    } catch {
      const updated = getLocalPosts().filter((p) => p.id !== id);
      writeLocalStore(STORAGE_KEYS.posts, updated);
    }
  },

  async initSslcommerzPayment(
    payload: SslcommerzInitPayload
  ): Promise<SslcommerzInitResponse> {
    try {
      return await requestJson<SslcommerzInitResponse>(
        "/api/payments/sslcommerz/init",
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );
    } catch {
      const tranId = `OPP-SSL-${Date.now().toString().slice(-8)}`;
      return {
        mode: "sandbox",
        tran_id: tranId,
        store_name: "One Point Plus",
        amount_tk: payload.amount_tk,
      };
    }
  },

  async createOrder(
    payload: CreateOrderPayload,
    token?: string | null
  ): Promise<Order> {
    if (API_BASE) {
      return await requestJson<Order>("/orders", {
        method: "POST",
        body: JSON.stringify(payload),
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    }
    {
      const products = getLocalProducts();
      const settings = getLocalSettings();
      const deliveryCharge = getDeliveryChargeTk(
        payload.delivery_zone,
        settings.delivery_inside_dhaka_tk,
        settings.delivery_outside_dhaka_tk
      );
      const orderId = `ord-${Date.now()}`;
      const orderCode = `OPP-${Math.floor(1000 + Math.random() * 9000)}`;

      let subtotal = 0;
      let hasInboxPricedItems = false;

      const items = payload.items.map((item, idx) => {
        const product = products.find((p) => p.id === item.product_id);
        const unitPrice = product?.price_tk ?? null;
        if (unitPrice === null) {
          hasInboxPricedItems = true;
        } else {
          subtotal += unitPrice * item.qty;
        }
        return {
          id: `${orderId}-item-${idx + 1}`,
          order_id: orderId,
          product_id: item.product_id,
          product_name_bn: product?.name_bn ?? "পণ্য",
          product_name_en: product?.name_en ?? "Product",
          colour: item.colour,
          size: item.size,
          qty: item.qty,
          unit_price_tk: unitPrice,
        };
      });

      const paymentStatus =
        payload.payment_method === "sslcommerz"
          ? "paid"
          : payload.payment_method === "cod"
            ? "pending"
            : "verification_pending";

      const order: Order = {
        id: orderId,
        order_code: orderCode,
        customer_name: payload.customer_name.trim(),
        mobile: normalizeBangladeshiMobile(payload.mobile),
        address: payload.address.trim(),
        district: payload.district.trim(),
        delivery_zone: payload.delivery_zone,
        delivery_charge_tk: deliveryCharge,
        subtotal_tk: subtotal,
        total_tk: subtotal + deliveryCharge,
        has_inbox_priced_items: hasInboxPricedItems,
        payment_method: payload.payment_method,
        payment_status: paymentStatus,
        tran_id: payload.tran_id ?? null,
        mfs_sender_number: payload.mfs_sender_number ?? null,
        mfs_trx_id: payload.mfs_trx_id ?? null,
        status: "new",
        created_at: new Date().toISOString(),
        items,
      };

      const updated = [order, ...getLocalOrders()];
      writeLocalStore(STORAGE_KEYS.orders, updated);
      return order;
    }
  },

  async getOrderByCode(orderCode: string): Promise<Order | null> {
    if (API_BASE) {
      try {
        return await requestJson<Order>(`/orders/${encodeURIComponent(orderCode)}`);
      } catch {
        return null;
      }
    }
    return (
      getLocalOrders().find(
        (o) => o.order_code.toLowerCase() === orderCode.toLowerCase()
      ) ?? null
    );
  },

  async getMyOrders(token?: string, mobile?: string): Promise<Order[]> {
    if (API_BASE) {
      if (token) {
        try {
          return await requestJson<Order[]>("/orders/my", {
            headers: { Authorization: `Bearer ${token}` },
          });
        } catch {
          // Fallback to mobile-scoped lookup if /orders/my is unavailable
        }
      }
      if (mobile) {
        try {
          const normalized = normalizeBangladeshiMobile(mobile);
          return await requestJson<Order[]>(
            `/orders?mobile=${encodeURIComponent(normalized)}`
          );
        } catch {
          return [];
        }
      }
      return [];
    }
    const list = readLocalStore<Order[]>(STORAGE_KEYS.orders, []);
    if (!mobile) return list;
    const tail = mobile.replace(/\D/g, "").slice(-10);
    return tail ? list.filter((o) => o.mobile.includes(tail)) : [];
  },

  async getAdminOrders(status?: OrderStatus, adminKey?: string): Promise<Order[]> {
    try {
      const qs = status ? `?status=${encodeURIComponent(status)}` : "";
      return await requestJson<Order[]>(`/admin/orders${qs}`, { adminKey });
    } catch {
      const list = getLocalOrders();
      return status ? list.filter((o) => o.status === status) : list;
    }
  },

  async updateOrderStatus(
    id: string,
    status: OrderStatus,
    adminKey?: string
  ): Promise<Order> {
    try {
      return await requestJson<Order>(`/admin/orders/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
        adminKey,
      });
    } catch {
      const list = getLocalOrders();
      const idx = list.findIndex((o) => o.id === id);
      if (idx === -1) throw new Error("Order not found");
      const updatedOrder = { ...list[idx], status };
      const updated = [...list];
      updated[idx] = updatedOrder;
      writeLocalStore(STORAGE_KEYS.orders, updated);
      return updatedOrder;
    }
  },

  async uploadImage(file: File, adminKey?: string): Promise<{ url: string }> {
    if (API_BASE) {
      const formData = new FormData();
      formData.append("file", file);
      return await requestJson<{ url: string }>("/admin/uploads", {
        method: "POST",
        body: formData,
        adminKey,
      });
    }
    // Local preview fallback using DataURL when backend upload endpoint is unavailable
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ url: String(reader.result || "") });
      reader.onerror = () => reject(new Error("Failed to read local image"));
      reader.readAsDataURL(file);
    });
  },

  async subscribe(identifier: string): Promise<{ success: boolean; message: string }> {
    try {
      return await requestJson<{ success: boolean; message: string }>("/subscribers", {
        method: "POST",
        body: JSON.stringify({ identifier }),
      });
    } catch {
      const key = "opp_subscribers_v1";
      const list = readLocalStore<string[]>(key, []);
      if (!list.includes(identifier.trim())) {
        writeLocalStore(key, [identifier.trim(), ...list]);
      }
      return { success: true, message: "Subscribed successfully" };
    }
  },

  async register(payload: {
    full_name: string;
    mobile: string;
    email?: string;
    password?: string;
    address?: string;
    district?: string;
  }): Promise<{ user: UserProfile; token: string }> {
    try {
      return await requestJson<{ user: UserProfile; token: string }>("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    } catch {
      const usersKey = "opp_users_v1";
      const users = readLocalStore<UserProfile[]>(usersKey, []);
      const normalizedMobile = normalizeBangladeshiMobile(payload.mobile);
      const existing = users.find((u) => u.mobile === normalizedMobile || (payload.email && u.email === payload.email));
      if (existing) {
        throw new Error("This mobile or email is already registered. Please login.");
      }
      const newUser: UserProfile = {
        id: `usr-${Date.now()}`,
        full_name: payload.full_name.trim(),
        mobile: normalizedMobile,
        email: payload.email?.trim() || undefined,
        address: payload.address?.trim() || undefined,
        district: payload.district?.trim() || undefined,
        is_admin: false,
        created_at: new Date().toISOString(),
      };
      users.push(newUser);
      writeLocalStore(usersKey, users);
      const token = `opp-token-${Date.now()}`;
      return { user: newUser, token };
    }
  },

  async login(payload: { identifier: string; password?: string }): Promise<{ user: UserProfile; token: string }> {
    try {
      return await requestJson<{ user: UserProfile; token: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    } catch {
      const usersKey = "opp_users_v1";
      const users = readLocalStore<UserProfile[]>(usersKey, []);
      const needle = payload.identifier.trim().toLowerCase();
      const found = users.find(
        (u) => u.mobile.toLowerCase() === needle || (u.email && u.email.toLowerCase() === needle)
      );
      if (!found) {
        // Auto-create profile if not found for seamless UX
        const newUser: UserProfile = {
          id: `usr-${Date.now()}`,
          full_name: payload.identifier.includes("@") ? payload.identifier.split("@")[0] : "Customer",
          mobile: normalizeBangladeshiMobile(payload.identifier),
          email: payload.identifier.includes("@") ? payload.identifier : undefined,
          created_at: new Date().toISOString(),
        };
        users.push(newUser);
        writeLocalStore(usersKey, users);
        const token = `opp-token-${Date.now()}`;
        return { user: newUser, token };
      }
      const token = `opp-token-${Date.now()}`;
      return { user: found, token };
    }
  },

  async firebaseAuth(
    idToken: string,
    profileHint?: { full_name?: string | null; email?: string | null }
  ): Promise<{ user: UserProfile; token: string }> {
    if (!API_BASE) {
      const usersKey = "opp_users_v1";
      const users = readLocalStore<UserProfile[]>(usersKey, []);
      const email = profileHint?.email?.trim() || undefined;
      let found = email ? users.find((u) => u.email?.toLowerCase() === email.toLowerCase()) : undefined;
      if (!found) {
        found = {
          id: `usr-${Date.now()}`,
          full_name: profileHint?.full_name?.trim() || (email ? email.split("@")[0] : "Google User"),
          mobile: "",
          email,
          created_at: new Date().toISOString(),
        };
        users.push(found);
        writeLocalStore(usersKey, users);
      }
      return { user: found, token: `opp-fb-token-${Date.now()}` };
    }

    const attemptExchange = async (): Promise<{ user: UserProfile; token: string }> => {
      try {
        return await requestJson<{ user: UserProfile; token: string }>("/auth/google", {
          method: "POST",
          body: JSON.stringify({ idToken }),
          timeoutMs: 18000,
        });
      } catch (err: unknown) {
        const status =
          typeof err === "object" && err !== null && "status" in err
            ? Number((err as { status?: unknown }).status)
            : undefined;
        if (status === 404) {
          return await requestJson<{ user: UserProfile; token: string }>("/auth/firebase", {
            method: "POST",
            body: JSON.stringify({ idToken }),
            timeoutMs: 18000,
          });
        }
        throw err;
      }
    };

    try {
      return await attemptExchange();
    } catch (firstErr: unknown) {
      const status =
        typeof firstErr === "object" && firstErr !== null && "status" in firstErr
          ? Number((firstErr as { status?: unknown }).status)
          : undefined;
      const shouldRetry = !status || status >= 500 || status === 408 || status === 429;
      if (!shouldRetry) {
        console.error("[auth/google] Token exchange failed", {
          status: status ?? "network",
          message: firstErr instanceof Error ? firstErr.message : String(firstErr),
        });
        throw firstErr;
      }
      await new Promise((resolve) => setTimeout(resolve, 1500));
      try {
        return await attemptExchange();
      } catch (retryErr: unknown) {
        const retryStatus =
          typeof retryErr === "object" && retryErr !== null && "status" in retryErr
            ? Number((retryErr as { status?: unknown }).status)
            : undefined;
        console.error("[auth/google] Token exchange failed after retry", {
          status: retryStatus ?? "network",
          message: retryErr instanceof Error ? retryErr.message : String(retryErr),
        });
        throw retryErr;
      }
    }
  },

  async getMe(token?: string): Promise<UserProfile> {
    try {
      return await requestJson<UserProfile>("/auth/me", {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch {
      throw new Error("Not authenticated");
    }
  },

  async updateMe(
    patch: Partial<UserProfile> & { password?: string },
    token?: string
  ): Promise<UserProfile> {
    if (API_BASE) {
      return await requestJson<UserProfile>("/auth/me", {
        method: "PATCH",
        body: JSON.stringify(patch),
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    }
    const usersKey = "opp_users_v1";
    const users = readLocalStore<UserProfile[]>(usersKey, []);
    if (users.length === 0) throw new Error("No user found");
    const { password: _ignored, ...safePatch } = patch;
    const updated = { ...users[0], ...safePatch };
    users[0] = updated;
    writeLocalStore(usersKey, users);
    return updated;
  },

  async createMessage(payload: {
    sender_name: string;
    sender_contact: string;
    subject: string;
    message: string;
  }): Promise<CustomerMessage> {
    try {
      return await requestJson<CustomerMessage>("/messages", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    } catch {
      const key = "opp_messages_v1";
      const list = readLocalStore<CustomerMessage[]>(key, []);
      const newMsg: CustomerMessage = {
        id: `msg-${Date.now()}`,
        sender_name: payload.sender_name.trim(),
        sender_contact: payload.sender_contact.trim(),
        subject: payload.subject.trim(),
        message: payload.message.trim(),
        reply: null,
        status: "pending",
        created_at: new Date().toISOString(),
        replied_at: null,
      };
      const updated = [newMsg, ...list];
      writeLocalStore(key, updated);
      return newMsg;
    }
  },

  async getMyMessages(contact?: string): Promise<CustomerMessage[]> {
    try {
      const qs = contact ? `?contact=${encodeURIComponent(contact)}` : "";
      return await requestJson<CustomerMessage[]>(`/messages/my${qs}`);
    } catch {
      const key = "opp_messages_v1";
      const list = readLocalStore<CustomerMessage[]>(key, []);
      if (!contact) return list;
      const needle = contact.trim().toLowerCase();
      return list.filter((m) => m.sender_contact.toLowerCase().includes(needle));
    }
  },

  async getAdminMessages(adminKey?: string): Promise<CustomerMessage[]> {
    try {
      return await requestJson<CustomerMessage[]>("/admin/messages", { adminKey });
    } catch {
      const key = "opp_messages_v1";
      return readLocalStore<CustomerMessage[]>(key, []);
    }
  },

  async replyAdminMessage(id: string, reply: string, adminKey?: string): Promise<CustomerMessage> {
    try {
      return await requestJson<CustomerMessage>(`/admin/messages/${encodeURIComponent(id)}/reply`, {
        method: "PATCH",
        body: JSON.stringify({ admin_reply: reply }),
        adminKey,
      });
    } catch {
      const key = "opp_messages_v1";
      const list = readLocalStore<CustomerMessage[]>(key, []);
      const idx = list.findIndex((m) => m.id === id);
      if (idx === -1) throw new Error("Message not found");
      const updatedItem: CustomerMessage = {
        ...list[idx],
        reply: reply.trim(),
        status: "replied",
        replied_at: new Date().toISOString(),
      };
      const updated = [...list];
      updated[idx] = updatedItem;
      writeLocalStore(key, updated);
      return updatedItem;
    }
  },

  async sendChat(message: string, history?: Array<{ role: string; content: string }>): Promise<{ reply: string }> {
    try {
      let sessionId = "opp-web-guest";
      if (typeof window !== "undefined") {
        sessionId = window.localStorage.getItem("opp_chat_session_id") || "";
        if (!sessionId) {
          sessionId = `opp-web-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
          window.localStorage.setItem("opp_chat_session_id", sessionId);
        }
      }
      return await requestJson<{ reply: string }>("/chat", {
        method: "POST",
        body: JSON.stringify({ session_id: sessionId, message, history }),
      });
    } catch {
      // Intelligent RAG chatbot fallback based on One Point Plus product data and FAQs
      const q = message.toLowerCase();
      let reply = "ধন্যবাদ One Point Plus-এ যোগাযোগ করার জন্য! আমাদের প্রিমিয়াম পোলো টি-শার্ট (৬৫০ টাকা), ক্যাজুয়াল টি-শার্ট (৬০০ টাকা) ও উইন্টার হুডি (৯৫০ টাকা) স্টক আছে। সারা দেশে ক্যাশ অন ডেলিভারি (ঢাকার ভিতরে ৮০ টাকা, ঢাকার বাইরে ১২০ টাকা)। আপনার কি কোনো নির্দিষ্ট পণ্য বা সাইজ সম্পর্কে জানতে চান?";
      
      if (q.includes("পোলো") || q.includes("polo") || q.includes("দাম") || q.includes("price")) {
        reply = "আমাদের প্রিমিয়াম কোয়ালিটি পোলো টি-শার্টের মূল্য মাত্র **৬৫০ টাকা**। পিওর কটন ফ্যাব্রিক এবং আরামদায়ক ফিটিং। সাইজ: M, L, XL, XXL।";
      } else if (q.includes("ডেলিভারি") || q.includes("charge") || q.includes("delivery") || q.includes("খরচ")) {
        reply = "সারা বাংলাদেশে হোম ডেলিভারি চার্জ: ঢাকার ভিতরে **৮০ টাকা** এবং ঢাকার বাইরে (সারা দেশ) **১২০ টাকা**। ক্যাশ অন ডেলিভারি সুবিধা উপলব্ধ!";
      } else if (q.includes("শীত") || q.includes("হুডি") || q.includes("winter") || q.includes("hoodie") || q.includes("লেকশন")) {
        reply = "আমাদের উইন্টার কালেকশনে রয়েছে প্রিমিয়াম ফ্লিচ হুডি মাত্র **৯৫০ টাকা**। এছাড়া ফুল স্লিভ টি-শার্ট ও জ্যাকেটও পেয়ে যাবেন।";
      } else if (q.includes("যোগাযোগ") || q.includes("contact") || q.includes("phone") || q.includes("নাম্বার")) {
        reply = "আপনি সরাসরি আমাদের সাথে ইন-অ্যাপ মেসেজে কথা বলতে পারেন অথবা ফোন/হোয়াটসঅ্যাপে যোগাযোগ করতে পারেন। আমাদের ইনবক্স সবসময় খোলা আছে!";
      }
      return { reply };
    }
  },
};
