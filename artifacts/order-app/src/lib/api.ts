const BASE = `${import.meta.env.BASE_URL}api`.replace(/\/+/g, "/");

const TOKEN_KEY = "admin_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(
  path: string,
  init?: RequestInit & { auth?: boolean },
): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (init?.auth) {
    const token = getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data?.error) message = data.error;
    } catch {
      /* ignore */
    }
    const e = new Error(message) as Error & { status?: number };
    e.status = res.status;
    throw e;
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const ORDER_STATUSES = ["Pending", "Confirmed", "Delivered"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  inStock: boolean;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  name: string;
  email: string;
  phone: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  total: number;
  address: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderInput {
  name: string;
  email: string;
  phone?: string;
  productId: string;
  quantity: number;
  address: string;
}

export interface ProductInput {
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  inStock?: boolean;
  featured?: boolean;
}

export const api = {
  // products (public reads)
  listProducts: (params: { category?: string; q?: string; featured?: boolean } = {}) => {
    const qs = new URLSearchParams();
    if (params.category) qs.set("category", params.category);
    if (params.q) qs.set("q", params.q);
    if (params.featured) qs.set("featured", "true");
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<{ products: Product[] }>(`/products${suffix}`);
  },
  getProduct: (id: string) => request<Product>(`/products/${id}`),
  categories: () => request<{ categories: string[] }>("/products/meta/categories"),

  // products (admin)
  createProduct: (input: ProductInput) =>
    request<Product>("/products", {
      method: "POST",
      body: JSON.stringify(input),
      auth: true,
    }),
  updateProduct: (id: string, input: Partial<ProductInput>) =>
    request<Product>(`/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
      auth: true,
    }),
  deleteProduct: (id: string) =>
    request<{ success: true }>(`/products/${id}`, { method: "DELETE", auth: true }),

  // orders
  createOrder: (input: CreateOrderInput) =>
    request<Order>("/orders", { method: "POST", body: JSON.stringify(input) }),
  listOrders: (params: { status?: string; q?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.status) qs.set("status", params.status);
    if (params.q) qs.set("q", params.q);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<{ orders: Order[] }>(`/orders${suffix}`, { auth: true });
  },
  updateStatus: (id: string, status: OrderStatus) =>
    request<Order>(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
      auth: true,
    }),
  stats: () =>
    request<{ Pending: number; Confirmed: number; Delivered: number; total: number }>(
      "/orders/stats",
      { auth: true },
    ),

  // auth
  login: (username: string, password: string) =>
    request<{ token: string; username: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
};
