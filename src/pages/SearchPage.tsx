import { useEffect, useState } from "react";
import { api } from "../lib/api";
import FilterSidebar from "../components/product/FilterSidebar";
import { usePlatforms } from "../lib/platforms";
import ProductCard from "../components/product/ProductCard";
import { EmptyHint, Pagination, ViewButtons } from "../components/common/Controls";
import type { ViewMode } from "../components/common/Controls";
import type { CategoryNode, NavFn, Product, RecentSearch } from "../types";
import { Button } from "../components/ui";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { productKeys, productSearchOptions } from "../lib/queries";
import type { PageResponse } from "../types";

const MAX_PRICE_CAP = 50000000;
const PAGE_SIZE = 20;

function findCategoryName(tree: CategoryNode[], id?: number): string | undefined {
  if (id === undefined) return undefined;
  for (const root of tree) {
    if (root.id === id) return root.name;
    const child = root.children.find((c) => c.id === id);
    if (child) return child.name;
  }
  return undefined;
}

export default function SearchPage({
  nav,
  userId,
  initialQuery,
  initialCategoryId,
  onCompare,
}: {
  nav: NavFn;
  userId: string;
  initialQuery?: string;
  initialCategoryId?: number;
  onCompare: (productId: number) => void;
}) {
  const [keywordInput, setKeywordInput] = useState(initialQuery ?? "");
  const [query, setQuery] = useState(initialQuery ?? "");
  const availablePlatforms = usePlatforms();
  // San dang chon; rong = tat ca (khong gui tham so platform) - truoc day gui cung
  // ["Lazada","Tiki"] nen san moi them o scraper khong bao gio hien trong ket qua.
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [categoryId, setCategoryId] = useState<number | undefined>(initialCategoryId);
  const [categoryTree, setCategoryTree] = useState<CategoryNode[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [brand, setBrand] = useState<string | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE_CAP);
  const [minStar, setMinStar] = useState(0);
  const [sort, setSort] = useState("id");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
  const [inputFocused, setInputFocused] = useState(false);
  const queryClient = useQueryClient();

  const toggle = (p: string) =>
    setPlatforms((prev) => {
      const current = prev.length === 0 ? availablePlatforms : prev;
      const next = current.includes(p) ? current.filter((x) => x !== p) : [...current, p];
      return next.length === availablePlatforms.length ? [] : next;
    });

  const submitSearch = (keyword?: string) => {
    const next = (keyword ?? keywordInput).trim();
    setKeywordInput(next);
    setQuery(next);
    setPage(1);
  };

  const loadRecentSearches = () => api.getRecentSearches(userId).then(setRecentSearches).catch(() => setRecentSearches([]));
  const removeRecentSearch = (keyword: string) => api.clearSearchHistory(userId, keyword).then(loadRecentSearches).catch(() => {});
  const clearRecentSearches = () => api.clearSearchHistory(userId).then(loadRecentSearches).catch(() => {});

  useEffect(() => {
    loadRecentSearches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    // nav() luon truyen lai toan bo params - dong bo lai state khi dieu huong
    // toi trang nay voi query/categoryId moi trong khi trang van dang mounted
    // (vd bam vao mot danh muc khac tu Header/Footer/CategoryStrip).
    setKeywordInput(initialQuery ?? "");
    setQuery(initialQuery ?? "");
    setCategoryId(initialCategoryId);
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery, initialCategoryId]);

  useEffect(() => {
    api.getCategoryTree("Tiki").then(setCategoryTree).catch(() => setCategoryTree([]));
  }, []);

  useEffect(() => {
    api.getBrands().then(setBrands).catch(() => setBrands([]));
  }, []);

  useEffect(() => {
    api
      .getPreferences(userId)
      .then((p) => {
        if (p.preferredPlatforms && p.preferredPlatforms.length > 0) setPlatforms(p.preferredPlatforms);
      })
      .catch(() => {});
  }, [userId]);

  const searchParams = {
    q: query || undefined,
    platform: platforms.length > 0 ? platforms : undefined,
    categoryId,
    brand,
    maxPrice: maxPrice < MAX_PRICE_CAP ? maxPrice : undefined,
    minRating: minStar > 0 ? minStar : undefined,
    sort,
    page: page - 1,
    size: PAGE_SIZE,
    userId,
  };
  const productsQuery = useQuery(productSearchOptions(searchParams));
  const results = productsQuery.data?.content ?? [];
  const total = productsQuery.data?.totalElements ?? 0;
  const loading = productsQuery.isFetching;
  const error = productsQuery.isError ? "Không tải được kết quả tìm kiếm." : null;

  useEffect(() => {
    if (productsQuery.isSuccess && query.trim()) loadRecentSearches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productsQuery.dataUpdatedAt, query]);

  const resetFilters = () => {
    setPlatforms([]);
    setCategoryId(undefined);
    setBrand(undefined);
    setMaxPrice(MAX_PRICE_CAP);
    setMinStar(0);
    setSort("id");
    setPage(1);
  };

  const setWishlisted = (id: number, next: boolean) => {
    queryClient.setQueryData<PageResponse<Product>>(productKeys.search(searchParams), (previous) => previous ? {
      ...previous,
      content: previous.content.map((product) => product.id === id ? { ...product, isWishlisted: next } : product),
    } : previous);
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <main className="screen">
      <div className="recent-search-wrap">
        <div className="searchbar wide">
          <span>⌕</span>
          <input
            aria-label="Từ khóa tìm kiếm"
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitSearch()}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setTimeout(() => setInputFocused(false), 150)}
          />
          <Button onClick={() => submitSearch()}>
            Tìm kiếm
          </Button>
        </div>

        {inputFocused && keywordInput.trim() === "" && recentSearches.length > 0 && (
          <div className="recent-panel">
            <div className="recent-panel-head">
              <span>Tìm kiếm gần đây</span>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={clearRecentSearches}>
                Xóa tất cả
              </button>
            </div>
            {recentSearches.map((r) => (
              <div className="recent-item" key={r.keyword}>
                <button className="pick" type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => submitSearch(r.keyword)}>
                  {r.keyword}
                </button>
                <button className="remove" type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => removeRecentSearch(r.keyword)}>
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="result-toolbar">
        <div className="search-page-title">
          <b>
            {query
              ? `Kết quả tìm kiếm cho "${query}"`
              : findCategoryName(categoryTree, categoryId) ?? "Tất cả sản phẩm"}
          </b>
          <span>{total.toLocaleString("vi-VN")} kết quả tìm thấy</span>
        </div>
        <ViewButtons mode={viewMode} onChange={setViewMode} />
      </div>

      <div className="layout-two">
        <FilterSidebar
          availablePlatforms={availablePlatforms}
          platforms={platforms}
          onTogglePlatform={toggle}
          categoryTree={categoryTree}
          categoryId={categoryId}
          onSelectCategory={(id) => {
            setCategoryId(id);
            setPage(1);
          }}
          brands={brands}
          brand={brand}
          onSelectBrand={(b) => {
            setBrand(b);
            setPage(1);
          }}
          maxPrice={maxPrice}
          maxPriceCap={MAX_PRICE_CAP}
          onMaxPriceChange={(v) => {
            setMaxPrice(v);
            setPage(1);
          }}
          minStar={minStar}
          onMinStarChange={(v) => {
            setMinStar(v);
            setPage(1);
          }}
          sort={sort}
          onSortChange={(v) => {
            setSort(v);
            setPage(1);
          }}
          resultCount={total}
          onReset={resetFilters}
        />

        <section className={viewMode === "grid" ? "product-grid" : "result-list"} aria-busy={loading}>
          {loading && <div className="search-status" role="status">Đang tìm kiếm sản phẩm…</div>}
          {error && <div className="search-status search-status--error" role="alert">{error}</div>}
          {!loading && !error && results.length === 0 && (
            <EmptyHint
              title="Không tìm thấy sản phẩm phù hợp"
              text="Thử điều chỉnh bộ lọc hoặc từ khóa tìm kiếm."
              action="Đặt lại bộ lọc"
              onAction={resetFilters}
            />
          )}
          {!error &&
            results.map((p, index) =>
              viewMode === "grid" ? (
                <ProductCard
                  key={p.id}
                  product={p}
                  priority={index < 3}
                  userId={userId}
                  onNavigate={() => nav("product", { productId: p.id })}
                  onWishlistToggled={(next) => setWishlisted(p.id, next)}
                  onCompare={() => onCompare(p.id)}
                />
              ) : (
                <ProductCard
                  key={p.id}
                  variant="list"
                  product={p}
                  priority={index < 3}
                  userId={userId}
                  onNavigate={() => nav("product", { productId: p.id })}
                  onWishlistToggled={(next) => setWishlisted(p.id, next)}
                  onCompare={() => onCompare(p.id)}
                />
              ),
            )}
        </section>
      </div>

      {!error && results.length > 0 && <Pagination page={page} totalPages={totalPages} pending={loading} onChange={setPage} />}
    </main>
  );
}
