import { memo, useEffect, useRef, useState } from "react";
import type { CategoryNode } from "../../types";
import { Button } from "../ui";

function FilterSidebar({
  availablePlatforms,
  platforms,
  onTogglePlatform,
  categoryTree,
  categoryId,
  onSelectCategory,
  hideCategory,
  brands,
  brand,
  onSelectBrand,
  maxPrice,
  maxPriceCap,
  onMaxPriceChange,
  minStar,
  onMinStarChange,
  sort,
  onSortChange,
  resultCount,
  onReset,
}: {
  availablePlatforms: string[];
  // San dang chon; rong = tat ca san.
  platforms: string[];
  onTogglePlatform: (p: string) => void;
  categoryTree: CategoryNode[];
  categoryId?: number;
  onSelectCategory: (id?: number) => void;
  hideCategory?: boolean;
  brands?: string[];
  brand?: string;
  onSelectBrand?: (b?: string) => void;
  maxPrice: number;
  maxPriceCap: number;
  onMaxPriceChange: (v: number) => void;
  minStar: number;
  onMinStarChange: (v: number) => void;
  sort: string;
  onSortChange: (v: string) => void;
  resultCount: number;
  onReset: () => void;
}) {
  const [draftMaxPrice, setDraftMaxPrice] = useState(maxPrice);
  const [brandQuery, setBrandQuery] = useState("");
  const [expandedCategoryIds, setExpandedCategoryIds] = useState<Set<number>>(new Set());
  const priceTimerRef = useRef<number | undefined>(undefined);
  const priceChangeRef = useRef(onMaxPriceChange);
  const activeFilterCount =
    (platforms.length > 0 && platforms.length !== availablePlatforms.length ? 1 : 0) +
    (categoryId !== undefined ? 1 : 0) +
    (brand !== undefined ? 1 : 0) +
    (maxPrice < maxPriceCap ? 1 : 0) +
    (minStar > 0 ? 1 : 0);
  const canReset = activeFilterCount > 0 || sort !== "id";

  useEffect(() => setDraftMaxPrice(maxPrice), [maxPrice]);
  useEffect(() => { priceChangeRef.current = onMaxPriceChange; }, [onMaxPriceChange]);

  useEffect(() => {
    if (draftMaxPrice === maxPrice) return undefined;
    priceTimerRef.current = window.setTimeout(() => priceChangeRef.current(draftMaxPrice), 250);
    return () => window.clearTimeout(priceTimerRef.current);
  }, [draftMaxPrice, maxPrice]);

  const commitPrice = () => {
    window.clearTimeout(priceTimerRef.current);
    if (draftMaxPrice !== maxPrice) priceChangeRef.current(draftMaxPrice);
  };

  const toggleCategoryExpanded = (id: number) => {
    setExpandedCategoryIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <aside className="filters">
      <div className="filter-heading">
        <h3>Bộ lọc</h3>
        {activeFilterCount > 0 && <span aria-label={`${activeFilterCount} bộ lọc đang áp dụng`}>{activeFilterCount}</span>}
      </div>

      <div className="filter-group">
        <b>Sàn thương mại điện tử</b>
        {availablePlatforms.map((p) => (
          <label key={p}>
            <input
              type="checkbox"
              checked={platforms.length === 0 || platforms.includes(p)}
              disabled={platforms.length === 1 && platforms.includes(p)}
              onChange={() => onTogglePlatform(p)}
            /> {p}
          </label>
        ))}
      </div>

      {!hideCategory && categoryTree.length > 0 && (
        <div className="filter-group">
          <b>Danh mục</b>
          <button type="button" className={`cat-link ${categoryId === undefined ? "active" : ""}`} onClick={() => onSelectCategory(undefined)}>
            Tất cả
          </button>
          {categoryTree.map((root) => {
            const hasChildren = root.children.length > 0;
            const isActiveHere = categoryId === root.id || root.children.some((child) => child.id === categoryId);
            const isExpanded = expandedCategoryIds.has(root.id) || isActiveHere;
            return (
              <div key={root.id}>
                <div className="cat-row">
                  <button
                    type="button"
                    className={`cat-link ${categoryId === root.id ? "active" : ""}`}
                    onClick={() => onSelectCategory(categoryId === root.id ? undefined : root.id)}
                  >
                    {root.name}
                  </button>
                  {hasChildren && (
                    <button
                      type="button"
                      className="cat-toggle"
                      aria-expanded={isExpanded}
                      aria-label={isExpanded ? `Thu gọn ${root.name}` : `Xem thêm ${root.name}`}
                      onClick={() => toggleCategoryExpanded(root.id)}
                    >
                      {isExpanded ? "▾" : "▸"}
                    </button>
                  )}
                </div>
                {isExpanded &&
                  root.children.map((child) => (
                    <button
                      key={child.id}
                      type="button"
                      className={`cat-link child ${categoryId === child.id ? "active" : ""}`}
                      onClick={() => onSelectCategory(categoryId === child.id ? undefined : child.id)}
                    >
                      {child.name}
                    </button>
                  ))}
              </div>
            );
          })}
        </div>
      )}

      {brands && brands.length > 0 && onSelectBrand && (
        <div className="filter-group">
          <b>Thương hiệu</b>
          {brands.length > 8 && (
            <input
              type="text"
              className="filter-brand-search"
              value={brandQuery}
              onChange={(e) => setBrandQuery(e.target.value)}
              placeholder="Tìm thương hiệu…"
              aria-label="Tìm thương hiệu"
            />
          )}
          <div className="filter-brand-list">
            <label>
              <input type="radio" name="brand" checked={brand === undefined} onChange={() => onSelectBrand(undefined)} /> Tất cả
            </label>
            {brands
              .filter((b) => b.toLowerCase().includes(brandQuery.trim().toLowerCase()))
              .map((b) => (
                <label key={b}>
                  <input type="radio" name="brand" checked={brand === b} onChange={() => onSelectBrand(b)} /> {b}
                </label>
              ))}
          </div>
        </div>
      )}

      <div className="filter-group">
        <b>Khoảng giá</b>
        <input
          type="range"
          min={0}
          max={maxPriceCap}
          step={1000000}
          value={draftMaxPrice}
          onChange={(e) => setDraftMaxPrice(Number(e.target.value))}
          onPointerUp={commitPrice}
          onKeyUp={commitPrice}
        />
        <div className="filter-price-value">
          <span>0đ</span>
          <span>{draftMaxPrice >= maxPriceCap ? "Không giới hạn" : `${(draftMaxPrice / 1000000).toFixed(1)} triệu`}</span>
        </div>
      </div>

      <div className="filter-group">
        <b>Đánh giá</b>
        <label>
          <input name="min-rating" type="radio" checked={minStar === 0} onChange={() => onMinStarChange(0)} /> Tất cả đánh giá
        </label>
        {[5, 4, 3].map((s) => (
          <label key={s}>
            <input name="min-rating" type="radio" checked={minStar === s} onChange={() => onMinStarChange(s)} /> Từ {s} sao
          </label>
        ))}
      </div>

      <div className="filter-group">
        <label className="filter-sort" htmlFor="product-sort">
          <b>Sắp xếp</b>
          <select id="product-sort" value={sort} onChange={(event) => onSortChange(event.target.value)}>
            <option value="id">Liên quan nhất</option>
            <option value="price-asc">Giá tăng dần</option>
            <option value="price-desc">Giá giảm dần</option>
            <option value="rating">Đánh giá cao</option>
          </select>
        </label>
      </div>

      <p className="filter-result-count">{resultCount.toLocaleString("vi-VN")} kết quả phù hợp</p>
      <Button variant="secondary" fullWidth disabled={!canReset} onClick={onReset}>
        Đặt lại bộ lọc
      </Button>
    </aside>
  );
}

export default memo(FilterSidebar);
