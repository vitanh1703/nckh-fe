import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import InfoCard from "../components/common/InfoCard";
import InfoBlock from "../components/common/InfoBlock";
import SectionTitle from "../components/common/SectionTitle";
import CategoryStrip from "../components/product/CategoryStrip";
import ProductCollection from "../components/product/ProductCollection";
import { vnd } from "../components/shared";
import { EmptyHint } from "../components/common/Controls";
import { Button, Chip } from "../components/ui";
import { usePlatforms } from "../lib/platforms";
import type { CategoryNode, NavFn, Product, ProductStats } from "../types";


export default function DealsPage({
  nav,
  userId,
  onCompare,
}: {
  nav: NavFn;
  userId: string;
  onCompare: (productId: number) => void;
}) {
  const availablePlatforms = usePlatforms();
  const [platform, setPlatform] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState<number | undefined>(undefined);
  const [categories, setCategories] = useState<CategoryNode[]>([]);
  const [stats, setStats] = useState<ProductStats | null>(null);
  const [pool, setPool] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(20);

  useEffect(() => {
    api.getCategoryTree("Tiki").then((tree) => setCategories(tree.slice(0, 6))).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    api.getProductStats().then(setStats).catch(() => setStats(null));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setVisibleCount(20);
    api
      .getProducts({ platform: platform ? [platform] : undefined, categoryId, size: 100, userId }, controller.signal)
      .then((res) => setPool(res.content))
      .catch((requestError: unknown) => {
        if (!(requestError instanceof DOMException && requestError.name === "AbortError")) setPool([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [platform, categoryId, userId]);

  // Backend chua co tham so sort theo % giam gia - tinh va sap xep ngay tren
  // tap du lieu that da tai ve, khong tao ra du lieu moi.
  const deals = useMemo(
    () =>
      [...pool]
        .filter((p) => p.discountPercent !== null && p.discountPercent > 0)
        .sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0)),
    [pool],
  );

  const topDeal = deals[0];
  const topRated = useMemo(
    () => [...deals].filter((p) => p.rating !== null).sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))[0],
    [deals],
  );

  const flashDeals = deals.slice(0, 10);
  const visibleDeals = deals.slice(0, visibleCount);

  const setWishlisted = (id: number, next: boolean) => setPool((prev) => prev.map((p) => (p.id === id ? { ...p, isWishlisted: next } : p)));

  return (
    <main className="screen">
      <section className="page-intro">
        <h2>Giá tốt hôm nay</h2>
      </section>

      <div className="metric-grid">
        <InfoCard icon="⌁" title={`${deals.length} deal đang giảm giá`} />
        <InfoCard icon="⌁" title={`${availablePlatforms.length} sàn TMĐT`} />
        <InfoCard icon="▣" title={stats ? `${stats.totalProducts.toLocaleString("vi-VN")} sản phẩm` : "Đang tải..."} />
      </div>

      {categories.length > 0 && (
        <CategoryStrip categories={categories} activeId={categoryId} onSelect={(c) => setCategoryId(c?.id)} compact />
      )}

      <div className="deal-filter">
        <div className="chips">
          <Chip selected={platform === null} onClick={() => setPlatform(null)}>
            Tất cả
          </Chip>
          {availablePlatforms.map((p) => (
            <Chip key={p} selected={platform === p} onClick={() => setPlatform(p)}>
              {p}
            </Chip>
          ))}
        </div>
      </div>

      {loading && <div className="search-status" role="status">Đang tải deal…</div>}

      {!loading && flashDeals.length > 0 && (
        <section>
          <SectionTitle title="Flash Deals - Giảm sâu nhất" />
          <ProductCollection
            products={flashDeals}
            userId={userId}
            layout="carousel"
            variant="compact"
            deal
            onNavigate={(id) => nav("product", { productId: id })}
            onWishlistToggled={setWishlisted}
          />
        </section>
      )}

      <SectionTitle title="Tất cả deal hôm nay" />
      {!loading && deals.length === 0 ? (
        <EmptyHint title="Chưa có deal nào" text="Thử chọn sàn hoặc danh mục khác." />
      ) : (
        <ProductCollection
          products={visibleDeals}
          userId={userId}
          deal
          onNavigate={(id) => nav("product", { productId: id })}
          onWishlistToggled={setWishlisted}
          onCompare={onCompare}
        />
      )}
      {visibleCount < deals.length && (
        <Button onClick={() => setVisibleCount((v) => v + 20)}>
          Tải thêm sản phẩm
        </Button>
      )}

      <div className="lower-grid three">
        <InfoBlock title="Giảm sâu nhất" text={topDeal ? `${topDeal.name} — giảm ${topDeal.discountPercent}%, còn ${vnd(topDeal.price)}` : "Chưa có dữ liệu."} />
        <InfoBlock title="Đánh giá cao nhất trong deal" text={topRated ? `${topRated.name} — ${topRated.rating} ★` : "Chưa có dữ liệu."} />
        <InfoBlock title="Tổng số deal đang giảm giá" text={`${deals.length} sản phẩm đang giảm giá trong tập dữ liệu hiện tại.`} />
      </div>
    </main>
  );
}
