import type {
  Admin2FAEnableResponse,
  Admin2FASetupResponse,
  Admin2FAVerifyResponse,
  AdminAuditEntry,
  AdminCartSession,
  AdminChatLog,
  AdminConsentLog,
  AdminCustomer,
  AdminCustomerDetailResponse,
  AdminLoginResponse,
  AdminOrder,
  AdminOrderDetailResponse,
  AdminOverviewResponse,
  AdminProduct,
  AdminProductVariant,
  AdminSecurityConfigResponse,
  AdminStoreSettings,
  AdminSubscriber,
  AdminSupportMessage,
  AdminTeamMember,
  AdminUser,
  PaginatedResponse,
} from "@/types/admin";
import type { Category } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "";
const ADMIN_TOKEN_KEY = "opp_admin_jwt_v1";

export class AdminApiError extends Error {
  status: number;
  code: string;
  retryAfterSeconds?: number;

  constructor(
    message: string,
    status: number,
    code = "API_ERROR",
    retryAfterSeconds?: number
  ) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

type UnauthorizedListener = () => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

export function onAdminUnauthorized(listener: UnauthorizedListener): () => void {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
  } catch {
    // ignore storage restriction
  }
}

export function clearAdminToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // ignore storage restriction
  }
}

async function adminFetch<T>(
  path: string,
  init?: RequestInit & { skipAuth?: boolean; timeoutMs?: number }
): Promise<T> {
  if (!API_BASE) {
    throw new AdminApiError(
      "Backend API URL (NEXT_PUBLIC_API_URL) is not configured.",
      503,
      "API_UNCONFIGURED"
    );
  }

  const headers = new Headers(init?.headers);
  if (!(init?.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!init?.skipAuth) {
    const token = getAdminToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const controller = new AbortController();
  const timeoutMs = init?.timeoutMs ?? 12000;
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
  } catch (err) {
    clearTimeout(timeoutId);
    const msg =
      err instanceof Error && err.name === "AbortError"
        ? "Request timed out. Please try again."
        : err instanceof Error
          ? err.message
          : "Network request failed";
    throw new AdminApiError(msg, 0, "NETWORK_ERROR");
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    let code = "API_ERROR";
    let retryAfterSeconds: number | undefined;
    const retryHeader = res.headers.get("Retry-After");
    if (retryHeader) {
      const parsedHeader = Number(retryHeader);
      if (Number.isFinite(parsedHeader) && parsedHeader > 0) {
        retryAfterSeconds = parsedHeader;
      }
    }
    try {
      const payload = (await res.json()) as {
        error?: string | { code?: string; message?: string };
        message?: string;
        retryAfterSeconds?: number;
      };
      if (typeof payload?.error === "string") {
        message = payload.error;
      } else if (payload?.error && typeof payload.error === "object") {
        message = payload.error.message || payload.message || message;
        code = payload.error.code || code;
      } else if (payload?.message) {
        message = payload.message;
      }
      if (
        typeof payload?.retryAfterSeconds === "number" &&
        payload.retryAfterSeconds > 0
      ) {
        retryAfterSeconds = payload.retryAfterSeconds;
      }
    } catch {
      // ignore json parse error
    }

    if (res.status === 429 && code === "API_ERROR") {
      code = "RATE_LIMIT_EXCEEDED";
    }

    if (res.status === 401 && !init?.skipAuth) {
      clearAdminToken();
      unauthorizedListeners.forEach((fn) => fn());
    }

    throw new AdminApiError(message, res.status, code, retryAfterSeconds);
  }

  return (await res.json()) as T;
}

async function downloadCsv(path: string, filename: string): Promise<void> {
  if (!API_BASE) {
    throw new AdminApiError(
      "Backend API URL (NEXT_PUBLIC_API_URL) is not configured.",
      503,
      "API_UNCONFIGURED"
    );
  }
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
  });

  if (res.status === 401) {
    clearAdminToken();
    unauthorizedListeners.forEach((fn) => fn());
    throw new AdminApiError("Session expired. Please sign in again.", 401, "UNAUTHORIZED");
  }

  if (!res.ok) {
    throw new AdminApiError(`CSV export failed (${res.status})`, res.status);
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function buildQuery(params?: Record<string, string | number | boolean | undefined | null>): string {
  if (!params) return "";
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") {
      sp.set(k, String(v));
    }
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export const adminApi = {
  // Auth & Security
  async getSecurityConfig(): Promise<AdminSecurityConfigResponse> {
    return adminFetch<AdminSecurityConfigResponse>("/admin/auth/security-config", {
      skipAuth: true,
    });
  },

  async login(
    identifier: string,
    password: string,
    turnstileToken?: string
  ): Promise<AdminLoginResponse> {
    const res = await adminFetch<AdminLoginResponse>("/admin/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: identifier,
        username: identifier,
        password,
        ...(turnstileToken ? { turnstileToken } : {}),
      }),
      skipAuth: true,
    });
    if (!res.requiresTwoFactor && res.token) {
      setAdminToken(res.token);
    }
    return res;
  },

  async verifyTwoFactor(
    mfaToken: string,
    code: string
  ): Promise<Admin2FAVerifyResponse> {
    const res = await adminFetch<Admin2FAVerifyResponse>(
      "/admin/auth/verify-2fa",
      {
        method: "POST",
        body: JSON.stringify({ mfaToken, code }),
        skipAuth: true,
      }
    );
    if (res.token) {
      setAdminToken(res.token);
    }
    return res;
  },

  async setupTwoFactor(): Promise<Admin2FASetupResponse> {
    return adminFetch<Admin2FASetupResponse>("/admin/auth/2fa/setup", {
      method: "POST",
      body: JSON.stringify({}),
    });
  },

  async enableTwoFactor(code: string): Promise<Admin2FAEnableResponse> {
    return adminFetch<Admin2FAEnableResponse>("/admin/auth/2fa/enable", {
      method: "POST",
      body: JSON.stringify({ code }),
    });
  },

  async disableTwoFactor(
    password: string,
    code: string
  ): Promise<{ ok: boolean; two_factor_enabled: boolean }> {
    return adminFetch<{ ok: boolean; two_factor_enabled: boolean }>(
      "/admin/auth/2fa/disable",
      {
        method: "POST",
        body: JSON.stringify({ password, code }),
      }
    );
  },

  async getMe(): Promise<{ admin: AdminUser }> {
    return adminFetch<{ admin: AdminUser }>("/admin/auth/me");
  },

  async changePassword(
    current_password: string,
    new_password: string
  ): Promise<{ ok: boolean; message?: string }> {
    return adminFetch<{ ok: boolean; message?: string }>(
      "/admin/auth/change-password",
      {
        method: "POST",
        body: JSON.stringify({ current_password, new_password }),
      }
    );
  },

  logout(): void {
    const token = getAdminToken();
    if (token && API_BASE) {
      fetch(`${API_BASE}/admin/auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        keepalive: true,
      }).catch(() => undefined);
    }
    clearAdminToken();
  },

  // Overview
  async getOverview(): Promise<AdminOverviewResponse> {
    return adminFetch<AdminOverviewResponse>("/admin/overview");
  },

  // Orders
  async getOrders(params?: {
    status?: string;
    payment_status?: string;
    area?: string;
    q?: string;
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<AdminOrder>> {
    return adminFetch<PaginatedResponse<AdminOrder>>(
      `/admin/orders${buildQuery(params)}`
    );
  },

  async getOrderDetail(id: string): Promise<AdminOrderDetailResponse> {
    return adminFetch<AdminOrderDetailResponse>(
      `/admin/orders/${encodeURIComponent(id)}`
    );
  },

  async updateOrder(
    id: string,
    patch: {
      status?: string;
      payment_status?: string;
      payment_method?: string;
      courier_name?: string | null;
      tracking_code?: string | null;
      consignment_id?: string | null;
      courier_status?: string | null;
      parcel_weight_kg?: number;
      pathao_city_id?: number | null;
      pathao_zone_id?: number | null;
      pathao_area_id?: number | null;
      quoted_subtotal?: number | null;
      quote_note?: string | null;
      internal_note?: string | null;
    }
  ): Promise<AdminOrder> {
    return adminFetch<AdminOrder>(`/admin/orders/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  },

  async updateOrderCourier(
    id: string,
    patch: {
      courier_name?: string | null;
      tracking_code?: string | null;
      consignment_id?: string | null;
      courier_status?: string | null;
      parcel_weight_kg?: number;
      pathao_city_id?: number | null;
      pathao_zone_id?: number | null;
      pathao_area_id?: number | null;
    }
  ): Promise<AdminOrder> {
    return adminFetch<AdminOrder>(
      `/admin/orders/${encodeURIComponent(id)}/courier`,
      {
        method: "PATCH",
        body: JSON.stringify(patch),
      }
    );
  },

  downloadOrdersCsv(): Promise<void> {
    return downloadCsv("/admin/export/orders.csv", "one-point-plus-orders.csv");
  },

  // Products & Variants
  async getCategories(): Promise<Category[]> {
    return adminFetch<Category[]>("/categories", { skipAuth: true });
  },

  async getProducts(params?: {
    q?: string;
    category?: string;
    is_active?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<AdminProduct>> {
    return adminFetch<PaginatedResponse<AdminProduct>>(
      `/admin/products${buildQuery(params)}`
    );
  },

  async createProduct(payload: Record<string, unknown>): Promise<AdminProduct> {
    return adminFetch<AdminProduct>("/admin/products", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateProduct(id: string, payload: Record<string, unknown>): Promise<AdminProduct> {
    return adminFetch<AdminProduct>(`/admin/products/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  async deleteProduct(
    id: string
  ): Promise<{ deleted: boolean; soft_deactivated?: boolean; product?: AdminProduct }> {
    return adminFetch<{ deleted: boolean; soft_deactivated?: boolean; product?: AdminProduct }>(
      `/admin/products/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
  },

  async upsertVariant(
    productId: string,
    payload: {
      size: string;
      sku?: string | null;
      stock_qty: number;
      low_stock_threshold: number;
    }
  ): Promise<AdminProductVariant> {
    return adminFetch<AdminProductVariant>(
      `/admin/products/${encodeURIComponent(productId)}/variants`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  async updateVariant(
    variantId: string,
    payload: {
      size?: string;
      sku?: string | null;
      stock_qty?: number;
      low_stock_threshold?: number;
    }
  ): Promise<AdminProductVariant> {
    return adminFetch<AdminProductVariant>(
      `/admin/variants/${encodeURIComponent(variantId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },

  async uploadImage(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append("file", file);
    return adminFetch<{ url: string }>("/admin/uploads", {
      method: "POST",
      body: formData,
    });
  },

  // Customers CRM
  async getCustomers(params?: {
    q?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<AdminCustomer>> {
    return adminFetch<PaginatedResponse<AdminCustomer>>(
      `/admin/customers${buildQuery(params)}`
    );
  },

  async getCustomerDetail(id: string): Promise<AdminCustomerDetailResponse> {
    return adminFetch<AdminCustomerDetailResponse>(
      `/admin/customers/${encodeURIComponent(id)}`
    );
  },

  downloadCustomersCsv(): Promise<void> {
    return downloadCsv("/admin/export/customers.csv", "one-point-plus-customers.csv");
  },

  // Carts
  async getCarts(params?: {
    filter?: "all" | "active" | "abandoned" | "converted";
    q?: string;
    page?: number;
    limit?: number;
  }): Promise<
    PaginatedResponse<AdminCartSession> & {
      summary: {
        active_count: number;
        abandoned_count: number;
        abandoned_value_tk: number;
        converted_count: number;
      };
    }
  > {
    return adminFetch(`/admin/carts${buildQuery(params)}`);
  },

  // Messages
  async getMessages(params?: {
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<AdminSupportMessage> & { open_count: number }> {
    return adminFetch(`/admin/messages${buildQuery(params)}`);
  },

  async replyMessage(
    id: string,
    admin_reply: string,
    status: "open" | "replied" | "closed" = "replied"
  ): Promise<AdminSupportMessage> {
    return adminFetch<AdminSupportMessage>(
      `/admin/messages/${encodeURIComponent(id)}/reply`,
      {
        method: "PATCH",
        body: JSON.stringify({ admin_reply, status }),
      }
    );
  },

  async updateMessageStatus(
    id: string,
    status: "open" | "replied" | "closed"
  ): Promise<AdminSupportMessage> {
    return adminFetch<AdminSupportMessage>(
      `/admin/messages/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }
    );
  },

  // Logs & Growth
  async getChatLogs(params?: {
    blocked_only?: boolean;
    q?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<AdminChatLog> & { blocked_count: number }> {
    return adminFetch(`/admin/chat-logs${buildQuery(params)}`);
  },

  async getSubscribers(params?: {
    page?: number;
    limit?: number;
  }): Promise<
    PaginatedResponse<AdminSubscriber> & {
      summary: { total: number; email: number; whatsapp: number };
    }
  > {
    return adminFetch(`/admin/subscribers${buildQuery(params)}`);
  },

  downloadSubscribersCsv(): Promise<void> {
    return downloadCsv("/admin/export/subscribers.csv", "one-point-plus-subscribers.csv");
  },

  async getConsentLogs(params?: {
    page?: number;
    limit?: number;
  }): Promise<
    PaginatedResponse<AdminConsentLog> & {
      summary: {
        total_consents: number;
        analytics_opted_in: number;
        marketing_opted_in: number;
      };
    }
  > {
    return adminFetch(`/admin/consent-logs${buildQuery(params)}`);
  },

  async getAuditLogs(params?: {
    action?: string;
    entity_type?: string;
    q?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<AdminAuditEntry>> {
    return adminFetch(`/admin/audit-logs${buildQuery(params)}`);
  },

  // Settings
  async getSettings(): Promise<AdminStoreSettings> {
    return adminFetch<AdminStoreSettings>("/admin/settings");
  },

  async updateSettings(
    patch: Partial<{
      delivery_inside_dhaka: number;
      delivery_outside_dhaka: number;
      cod_enabled: boolean;
      announcement_en: string;
      announcement_bn: string;
      support_phone: string | null;
      support_email: string | null;
      default_low_stock: number;
    }>
  ): Promise<AdminStoreSettings> {
    return adminFetch<AdminStoreSettings>("/admin/settings", {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  },

  // Team Management (OWNER-only)
  async getTeam(): Promise<{ items: AdminTeamMember[]; total: number }> {
    return adminFetch<{ items: AdminTeamMember[]; total: number }>("/admin/team");
  },

  async createTeamManager(payload: {
    full_name: string;
    email: string;
    password: string;
  }): Promise<AdminTeamMember> {
    return adminFetch<AdminTeamMember>("/admin/team", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateTeamMemberStatus(
    id: string,
    is_active: boolean
  ): Promise<AdminTeamMember> {
    return adminFetch<AdminTeamMember>(
      `/admin/team/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ is_active }),
      }
    );
  },

  async resetTeamMemberPassword(
    id: string,
    payload: { password: string; disable_2fa?: boolean }
  ): Promise<{ ok: boolean; member: AdminTeamMember }> {
    return adminFetch<{ ok: boolean; member: AdminTeamMember }>(
      `/admin/team/${encodeURIComponent(id)}/reset-password`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  async deleteTeamMember(id: string): Promise<{ deleted: boolean; id: string }> {
    return adminFetch<{ deleted: boolean; id: string }>(
      `/admin/team/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      }
    );
  },
};
