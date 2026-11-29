// Ten san (Tiki, Lazada, CellphoneS, FPT Shop, ...) - danh sach dong tu GET /products/platforms.
export type Platform = string;

export const PAGE_IDS = [
  "home",
  "search",
  "product",
  "compare",
  "deals",
  "history",
  "wishlist",
  "settings",
  "about",
  "admin",
  "login",
  "reset-password",
  "change-password",
  "account",
  "terms",
  "privacy",
] as const;

export type PageId = (typeof PAGE_IDS)[number];

export interface NavParams {
  productId?: number;
  query?: string;
  categoryId?: number;
}

export type NavFn = (page: PageId, params?: NavParams) => void;

export interface Product {
  id: number;
  platform: Platform;
  name: string;
  price: number;
  productUrl: string;
  rating: number | null;
  soldCount: number | null;
  shopName: string | null;
  category: string | null;
  imageUrl: string | null;
  categoryId: number | null;
  originalPrice: number | null;
  discountPercent: number | null;
  brand: string | null;
  description: string | null;
  origin: string | null;
  images: string[];
  collectedAt: string;
  isWishlisted: boolean;
  isWatched: boolean;
}

export interface CategoryNode {
  id: number;
  name: string;
  children: CategoryNode[];
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
}

export interface PricePoint {
  id: number;
  productId: number;
  price: number;
  recordedAt: string;
}

export interface PriceAlert {
  id: number;
  userId: string;
  productId: number;
  productName: string | null;
  oldPrice: number;
  newPrice: number;
  triggeredAt: string;
  seen: boolean;
}

export interface ProductReview {
  id: number;
  productId: number;
  reviewerName: string | null;
  rating: number | null;
  title: string | null;
  content: string;
  reviewedAt: string | null;
}

export interface PlatformCount {
  platform: string;
  productCount: number;
}

export interface ProductStats {
  totalProducts: number;
  totalSold: number;
}

export interface UserPreferences {
  userId: string;
  preferredPlatforms: string[];
  preferredCategories: string[];
  minDiscountAlertPct: number;
  updatedAt: string;
}

export interface RecentSearch {
  keyword: string;
  lastSearchedAt: string;
}

export interface TrendingSearch {
  keyword: string;
  searchCount: number;
}

export interface AdminUserSummary {
  id: number;
  email: string;
  role: string;
  locked: boolean;
  createdAt: string;
}
