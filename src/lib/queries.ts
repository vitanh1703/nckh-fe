import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { api, type ProductSearchParams } from "./api";

export const productKeys = {
  all: ["products"] as const,
  search: (params: ProductSearchParams) => [...productKeys.all, "search", params] as const,
  detail: (id: number, userId: string) => [...productKeys.all, "detail", id, userId] as const,
  history: (id: number) => [...productKeys.all, "history", id] as const,
  reviews: (id: number) => [...productKeys.all, "reviews", id] as const,
  matches: (id: number) => [...productKeys.all, "matches", id] as const,
};

export const productSearchOptions = (params: ProductSearchParams) => queryOptions({
  queryKey: productKeys.search(params),
  queryFn: ({ signal }) => api.getProducts(params, signal),
  placeholderData: keepPreviousData,
});

export const productDetailOptions = (id: number, userId: string) => queryOptions({
  queryKey: productKeys.detail(id, userId),
  queryFn: () => api.getProduct(id, userId),
  staleTime: 60_000,
});
