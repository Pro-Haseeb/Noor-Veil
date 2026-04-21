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
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export interface Order {
  id: string;
  name: string;
  email: string;
  product: string;
  quantity: number;
  address: string;
  status: "Pending" | "Processing" | "Completed";
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderInput {
  name: string;
  email: string;
  product: string;
  quantity: number;
  address: string;
}

export const api = {
  createOrder: (input: CreateOrderInput) =>
    request<Order>("/orders", { method: "POST", body: JSON.stringify(input) }),

  login: (username: string, password: string) =>
    request<{ token: string; username: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  listOrders: (params: { status?: string; q?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.status) qs.set("status", params.status);
    if (params.q) qs.set("q", params.q);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<{ orders: Order[] }>(`/orders${suffix}`, { auth: true });
  },

  updateStatus: (id: string, status: Order["status"]) =>
    request<Order>(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
      auth: true,
    }),

  stats: () =>
    request<{ Pending: number; Processing: number; Completed: number; total: number }>(
      "/orders/stats",
      { auth: true },
    ),
};
