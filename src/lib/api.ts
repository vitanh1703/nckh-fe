import type { AdminUserSummary, CategoryNode, PageResponse, PlatformCount, PriceAlert, PricePoint, Product, ProductReview, ProductStats, RecentSearch, TrendingSearch, UserPreferences } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

export interface AuthResponse {
  token: string;
  userId: string;
  email: string;
  // null voi tai khoan cu/dang nhap Google chua co SDT
  phone?: string | null;
  role: string;
}

function postJson(body: unknown, init: RequestInit = {}): RequestInit {
  return {
    ...init,
    method: "POST",
    headers: { "Content-Type": "application/json", ...(init.headers as Record<string, string> | undefined) },
    body: JSON.stringify(body),
  };
}

export interface AccountInfo {
  userId: string;
  email: string;
  phone?: string | null;
  role: string;
}

export interface AuthConfig {
  // null khi backend chua cau hinh GOOGLE_CLIENT_ID -> an nut dang nhap Google
  googleClientId: string | null;
}

export interface ChatResponse {
  answer: string;
  sources: Product[];
}

export interface ProductSearchParams {
  q?: string;
  platform?: string[];
  category?: string;
  categoryId?: number;
  brand?: string;
  maxPrice?: number;
  minRating?: number;
  sort?: string;
  page?: number;
  size?: number;
  userId?: string;
}

// Phat khi request CO gui token ma backend tra 401 (token het han/bi xoa: dang xuat
// noi khac, dat lai mat khau...). App.tsx nghe su kien nay de dang xuat + bao nguoi
// dung - dung su kien thay vi import store de tranh vong import api.ts <-> auth.ts.
// Request khong gui token (vd dang nhap sai mat khau cung tra 401) thi khong tinh.
export const SESSION_EXPIRED_EVENT = "cost:session-expired";

function bearerToken(init?: RequestInit): string | null {
  const headers = init?.headers as Record<string, string> | undefined;
  const value = headers?.Authorization ?? headers?.authorization;
  return value?.startsWith("Bearer ") ? value.slice("Bearer ".length) : null;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, init);
  if (!res.ok) {
    const sentToken = bearerToken(init);
    if (res.status === 401 && sentToken && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT, { detail: { token: sentToken } }));
    }
    // Backend tra loi ro rang qua field "message" (vd "Email da duoc su dung") -
    // uu tien hien thi dung noi dung do thay vi ma loi HTTP chung chung.
    const body = await res.text();
    let message = `API Error: ${res.status}`;
    try {
      const parsed = JSON.parse(body);
      if (parsed?.message) message = parsed.message;
    } catch {
      // body khong phai JSON - giu message mac dinh
    }
    throw new Error(message);
  }
  // Vai endpoint (vd markAlertSeen) tra 200 voi body rong - res.json() se throw
  // SyntaxError tren body rong nen phai tu parse thu cong.
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

// Du lieu ca nhan cua tai khoan that ("user:<id>") chi doc/ghi duoc khi kem token cua
// chinh tai khoan do (backend kiem tra o SessionAuthService.requireOwner). Doc thang
// localStorage thay vi import tu auth.ts de tranh vong import auth.ts <-> api.ts.
function userAuth(init: RequestInit = {}): RequestInit {
  let token: string | undefined;
  try {
    token = (JSON.parse(localStorage.getItem("authUser") ?? "null") as { token?: string } | null)?.token;
  } catch {
    token = undefined;
  }
  if (!token) return init;
  return { ...init, headers: { ...(init.headers as Record<string, string> | undefined), Authorization: `Bearer ${token}` } };
}

type CacheEntry = { expiresAt: number; value: unknown };
const readCache = new Map<string, CacheEntry>();
const pendingReads = new Map<string, Promise<unknown>>();

function cachedRequest<T>(path: string, ttlMs: number): Promise<T> {
  const cached = readCache.get(path);
  if (cached && cached.expiresAt > Date.now()) return Promise.resolve(cached.value as T);

  const pending = pendingReads.get(path);
  if (pending) return pending as Promise<T>;

  const next = request<T>(path)
    .then((value) => {
      readCache.set(path, { value, expiresAt: Date.now() + ttlMs });
      return value;
    })
    .finally(() => pendingReads.delete(path));
  pendingReads.set(path, next);
  return next;
}

function productPath(id: number, userId?: string): string {
  return `/products/${id}${userId ? `?userId=${encodeURIComponent(userId)}` : ""}`;
}

function buildQuery(params: ProductSearchParams): string {
  const usp = new URLSearchParams();
  if (params.q) usp.set("q", params.q);
  if (params.platform && params.platform.length > 0) {
    params.platform.forEach((p) => usp.append("platform", p));
  }
  if (params.category) usp.set("category", params.category);
  if (params.categoryId !== undefined) usp.set("categoryId", String(params.categoryId));
  if (params.brand) usp.set("brand", params.brand);
  if (params.maxPrice !== undefined) usp.set("maxPrice", String(params.maxPrice));
  if (params.minRating !== undefined) usp.set("minRating", String(params.minRating));
  if (params.sort) usp.set("sort", params.sort);
  if (params.page !== undefined) usp.set("page", String(params.page));
  if (params.size !== undefined) usp.set("size", String(params.size));
  if (params.userId) usp.set("userId", params.userId);
  return usp.toString();
}

export const api = {
  getProducts: (params: ProductSearchParams = {}, signal?: AbortSignal): Promise<PageResponse<Product>> =>
    request(`/products?${buildQuery(params)}`, userAuth({ signal })),
  getProduct: (id: number, userId?: string): Promise<Product> => request(productPath(id, userId), userAuth()),
  getCategories: (page = 0, size = 40): Promise<PageResponse<string>> =>
    request(`/products/categories?page=${page}&size=${size}`),
  getBrands: (): Promise<string[]> => request(`/products/brands`),
  getPlatforms: (): Promise<PlatformCount[]> => cachedRequest(`/products/platforms`, 5 * 60_000),
  getAuthConfig: (): Promise<AuthConfig> => cachedRequest(`/auth/config`, 5 * 60_000),
  getMe: (token: string): Promise<AccountInfo> =>
    request(`/auth/me`, { headers: { Authorization: `Bearer ${token}` } }),
  updatePhone: (token: string, phone: string): Promise<AccountInfo> =>
    request(`/auth/phone`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ phone }),
    }),
  getCategoryTree: (platform: string): Promise<CategoryNode[]> =>
    cachedRequest(`/categories/tree?platform=${encodeURIComponent(platform)}`, 5 * 60_000),
  getTrending: (limit = 8): Promise<Product[]> => request(`/products/trending?limit=${limit}`),
  toggleWishlist: (userId: string, productId: number): Promise<{ isWishlisted: boolean }> =>
    request<{ isWishlisted: boolean }>(`/wishlist`, userAuth({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, productId }),
    })),
  getWishlist: (userId: string): Promise<Product[]> => request(`/wishlist/${encodeURIComponent(userId)}`, userAuth()),
  getPriceHistory: (productId: number): Promise<PricePoint[]> => request(`/products/${productId}/price-history`),
  getProductReviews: (productId: number): Promise<ProductReview[]> => request(`/products/${productId}/reviews`),
  getProductMatches: (productId: number): Promise<Product[]> => request(`/products/${productId}/matches`),
  getProductStats: (): Promise<ProductStats> => cachedRequest(`/products/stats`, 60_000),
  toggleWatch: (userId: string, productId: number): Promise<{ isWatched: boolean }> =>
    request<{ isWatched: boolean }>(`/watches`, userAuth({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, productId }),
    })),
  getWatches: (userId: string): Promise<Product[]> => request(`/watches/${encodeURIComponent(userId)}`, userAuth()),
  getAlerts: (userId: string, opts: { unseenOnly?: boolean } = {}): Promise<PriceAlert[]> =>
    request(`/alerts/${encodeURIComponent(userId)}?unseenOnly=${opts.unseenOnly ? "true" : "false"}`, userAuth()),
  markAlertSeen: (id: number): Promise<void> =>
    request(`/alerts/${id}/seen`, userAuth({ method: "POST" })),
  recordInteraction: (userId: string, productId: number, eventType: "view" | "like" | "price_watch" | "purchase_intent"): Promise<void> =>
    request(`/interactions`, userAuth({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, productId, eventType }),
    })),
  trackClickOut: (userId: string, productId: number, platform: string): Promise<void> =>
    request(`/events/click-out`, userAuth({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, productId, platform }),
    })),
  getRecommendations: (userId: string, limit = 8, preferredCategories: string[] = []): Promise<Product[]> => {
    const usp = new URLSearchParams({ limit: String(limit) });
    preferredCategories.forEach((c) => usp.append("preferredCategories", c));
    return request(`/recommendations/${encodeURIComponent(userId)}?${usp.toString()}`, userAuth());
  },
  getPreferences: (userId: string): Promise<UserPreferences> =>
    request(`/preferences/${encodeURIComponent(userId)}`, userAuth()),
  savePreferences: (userId: string, prefs: Omit<UserPreferences, "userId" | "updatedAt">): Promise<UserPreferences> =>
    request(`/preferences/${encodeURIComponent(userId)}`, userAuth({
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prefs),
    })),
  register: (email: string, phone: string, password: string): Promise<AuthResponse> =>
    request(`/auth/register`, postJson({ email, phone, password })),
  // identifier: so dien thoai hoac email
  login: (identifier: string, password: string): Promise<AuthResponse> =>
    request(`/auth/login`, postJson({ identifier, password })),
  logout: (token: string): Promise<void> =>
    request(`/auth/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }),
  loginWithGoogle: (idToken: string): Promise<AuthResponse> =>
    request(`/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    }),
  forgotPassword: (phone: string, email: string): Promise<{ message: string }> =>
    request(`/auth/forgot-password`, postJson({ phone, email })),
  verifyOtp: (phone: string, email: string, otp: string): Promise<{ resetToken: string; message: string }> =>
    request(`/auth/verify-otp`, postJson({ phone, email, otp })),
  resetPassword: (resetToken: string, newPassword: string, confirmPassword: string): Promise<{ message: string }> =>
    request(`/auth/reset-password`, postJson({ resetToken, newPassword, confirmPassword })),
  changePassword: (
    token: string,
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
  ): Promise<{ message: string }> =>
    request(
      `/auth/change-password`,
      postJson({ currentPassword, newPassword, confirmPassword }, { headers: { Authorization: `Bearer ${token}` } }),
    ),
  linkAnonymous: (token: string, anonymousId: string): Promise<void> =>
    request(`/auth/link-anonymous`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ anonymousId }),
    }),
  chat: (userId: string, message: string): Promise<ChatResponse> =>
    request(`/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, message }),
    }),
  getRecentSearches: (userId: string, limit = 8): Promise<RecentSearch[]> =>
    request(`/search-history/${encodeURIComponent(userId)}?limit=${limit}`, userAuth()),
  getTrendingSearches: (limit = 8): Promise<TrendingSearch[]> =>
    request(`/search-history/trending?limit=${limit}`),
  clearSearchHistory: (userId: string, keyword?: string): Promise<void> =>
    request(`/search-history/${encodeURIComponent(userId)}${keyword ? `?keyword=${encodeURIComponent(keyword)}` : ""}`, userAuth({
      method: "DELETE",
    })),
  getAdminUsers: (token: string, page = 0, size = 20): Promise<PageResponse<AdminUserSummary>> =>
    request(`/admin/users?page=${page}&size=${size}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
  lockUser: (token: string, id: number): Promise<AdminUserSummary> =>
    request(`/admin/users/${id}/lock`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }),
  unlockUser: (token: string, id: number): Promise<AdminUserSummary> =>
    request(`/admin/users/${id}/unlock`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }),
};
