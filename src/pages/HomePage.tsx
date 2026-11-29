import { useEffect, useState } from "react";
import { api } from "../lib/api";
import CategoryStrip from "../components/product/CategoryStrip";
import ProductCollection from "../components/product/ProductCollection";
import { EmptyHint } from "../components/common/Controls";
import { Button, Chip } from "../components/ui";
import type { CategoryNode, NavFn, Product, ProductStats, TrendingSearch } from "../types";

const HERO_LINE_ONE = "Tìm sản phẩm phù hợp";
const HERO_LINE_TWO_PREFIX = "với mức ";
const HERO_LINE_TWO_HIGHLIGHT = "giá tốt nhất";
const HERO_TITLE = `${HERO_LINE_ONE}${HERO_LINE_TWO_PREFIX}${HERO_LINE_TWO_HIGHLIGHT}`;

const ASSET_ROOT = "/images/ui_assets_muathongminh";
const imageAsset = (fileName: string) => `${ASSET_ROOT}/${fileName}`;

// Noi dung marketing tinh, mo ta tinh nang that cua he thong (khong phai du lieu san pham) -
// giu nguyen theo thiet ke goc.
const featureCards = [
  { title: "Giá từ nhiều sàn TMĐT", tone: "blue", icon: "▣", image: imageAsset("feature-price-stores.png") },
  { title: "Lịch sử giá minh bạch", tone: "green", icon: "⌁", image: imageAsset("feature-price-history.png") },
  { title: "Đánh giá khách quan", tone: "purple", icon: "☆", image: imageAsset("feature-objective-reviews.png") },
  { title: "Tiết kiệm thời gian", tone: "orange", icon: "◷", image: imageAsset("feature-save-time.png") },
];

const steps = [
  { title: "Tìm kiếm sản phẩm", image: imageAsset("step-search-products.png") },
  { title: "Xem và so sánh", image: imageAsset("step-compare-products.png") },
  { title: "Chọn nơi bán tốt nhất", image: imageAsset("step-best-seller.png") },
];

const FALLBACK_TAGS = ["Tai nghe Bluetooth", "iPhone", "Macbook", "Hút bụi cầm tay", "Loa Bluetooth"];

function getTypedTitleParts(typedCount: number) {
  const lineOneCount = Math.min(typedCount, HERO_LINE_ONE.length);
  const lineTwoProgress = Math.max(typedCount - HERO_LINE_ONE.length, 0);
  const lineTwoPrefixCount = Math.min(lineTwoProgress, HERO_LINE_TWO_PREFIX.length);
  const lineTwoHighlightCount = Math.min(Math.max(lineTwoProgress - HERO_LINE_TWO_PREFIX.length, 0), HERO_LINE_TWO_HIGHLIGHT.length);
  return {
    lineOne: HERO_LINE_ONE.slice(0, lineOneCount),
    lineTwoPrefix: HERO_LINE_TWO_PREFIX.slice(0, lineTwoPrefixCount),
    lineTwoHighlight: HERO_LINE_TWO_HIGHLIGHT.slice(0, lineTwoHighlightCount),
  };
}

function HomeSectionTitle({ title, accent, className = "" }: { title: string; accent?: boolean; className?: string }) {
  return (
    <div className={`home-section-title ${accent ? "with-accent" : ""} ${className}`}>
      <h2>{title}</h2>
    </div>
  );
}

export default function HomePage({ nav, userId }: { nav: NavFn; userId: string }) {
  const [q, setQ] = useState("");
  const [typedCount, setTypedCount] = useState(0);

  const [categories, setCategories] = useState<CategoryNode[]>([]);
  const [hotDeals, setHotDeals] = useState<Product[]>([]);
  const [trending, setTrending] = useState<Product[]>([]);
  const [recommended, setRecommended] = useState<Product[]>([]);
  const [stats, setStats] = useState<ProductStats | null>(null);
  const [trendingSearches, setTrendingSearches] = useState<TrendingSearch[]>([]);

  const tags = trendingSearches.length > 0 ? trendingSearches.map((t) => t.keyword) : FALLBACK_TAGS;
  const titleParts = getTypedTitleParts(typedCount);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      setTypedCount(HERO_TITLE.length);
      return undefined;
    }
    setTypedCount(0);
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTypedCount(index);
      if (index >= HERO_TITLE.length) window.clearInterval(timer);
    }, 40);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    api.getCategoryTree("Tiki").then((tree) => setCategories(tree.slice(0, 6))).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    api.getProducts({ sort: "rating", size: 10, userId }).then((res) => setHotDeals(res.content)).catch(() => setHotDeals([]));
  }, [userId]);

  useEffect(() => {
    api.getTrending(8).then(setTrending).catch(() => setTrending([]));
  }, []);

  useEffect(() => {
    api
      .getPreferences(userId)
      .catch(() => null)
      .then((prefs) => api.getRecommendations(userId, 8, prefs?.preferredCategories ?? []))
      .then(setRecommended)
      .catch(() => setRecommended([]));
  }, [userId]);

  useEffect(() => {
    api.getProductStats().then(setStats).catch(() => setStats(null));
  }, []);

  useEffect(() => {
    api.getTrendingSearches(5).then(setTrendingSearches).catch(() => setTrendingSearches([]));
  }, []);

  const goSearch = (query?: string) => nav("search", { query });

  const setWishlisted = (list: React.Dispatch<React.SetStateAction<Product[]>>, id: number, next: boolean) =>
    list((prev) => prev.map((p) => (p.id === id ? { ...p, isWishlisted: next } : p)));

  return (
    <main className="screen home-screen">
      <section className="hero hero-with-image" style={{ "--hero-photo": 'url("/images/home-hero-bg.png")' } as React.CSSProperties}>
        <div className="hero-copy">
          <h2 className="hero-heading" aria-label={`${HERO_LINE_ONE} ${HERO_LINE_TWO_PREFIX}${HERO_LINE_TWO_HIGHLIGHT}`}>
            <span className="hero-line">
              {titleParts.lineOne}
              {typedCount <= HERO_LINE_ONE.length && <span className="hero-caret" aria-hidden="true" />}
            </span>
            <span className="hero-line">
              <span>{titleParts.lineTwoPrefix}</span>
              <strong className="hero-highlight">{titleParts.lineTwoHighlight}</strong>
              {typedCount > HERO_LINE_ONE.length && <span className="hero-caret" aria-hidden="true" />}
            </span>
          </h2>
          <div className="searchbar hero-searchbar">
            <span className="searchbar-icon" aria-hidden="true">⌕</span>
            <input
              aria-label="Từ khóa tìm kiếm"
              placeholder="Tìm sản phẩm, thương hiệu hoặc model..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && goSearch(q)}
            />
            <button type="button" onClick={() => goSearch(q)}>
              Tìm sản phẩm
            </button>
          </div>
          <div className="hero-suggestions">
            <span className="hero-suggestions-label">Tìm kiếm phổ biến</span>
            <div className="chips hero-chips">
              {tags.map((t) => (
                <Chip key={t} onClick={() => goSearch(t)}>
                  {t}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="home-content" aria-label="Tổng quan tính năng">
        {categories.length > 0 && <CategoryStrip categories={categories} onSelect={(c) => nav("search", { categoryId: c?.id })} />}

        <HomeSectionTitle title="Mọi dữ liệu bạn cần để đưa ra lựa chọn" accent />
        <div className="home-feature-grid">
          {featureCards.map((card) => (
            <article className={`home-feature-card ${card.tone}`} key={card.title}>
              <span className="home-feature-icon" aria-hidden="true">{card.icon}</span>
              <h3>{card.title}</h3>
              <img src={card.image} alt="" aria-hidden="true" loading="lazy" decoding="async" width={320} height={180} />
            </article>
          ))}
        </div>

        <HomeSectionTitle title="So sánh sản phẩm chỉ với 3 bước" className="home-steps-title" />
        <div className="home-steps">
          {steps.map((step, index) => (
            <article className="home-step-card" key={step.title}>
              <div className="home-step-copy">
                <span>{index + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                </div>
              </div>
              <img src={step.image} alt="" aria-hidden="true" loading="lazy" decoding="async" width={320} height={180} />
              {index < steps.length - 1 && <i className="home-step-arrow" aria-hidden="true">›</i>}
            </article>
          ))}
        </div>

        {trending.length > 0 && (
          <>
            <HomeSectionTitle title="Sản phẩm đang hot" className="home-steps-title" />
            <ProductCollection
              products={trending}
              userId={userId}
              onNavigate={(id) => nav("product", { productId: id })}
              onWishlistToggled={(id, next) => setWishlisted(setTrending, id, next)}
            />
          </>
        )}

        <section className="home-deals" aria-label="Giá tốt hôm nay">
          <div className="home-deals-head">
            <div>
              <h2>Giá tốt hôm nay</h2>
              {stats && (
                <p>
                  <b>{stats.totalProducts.toLocaleString("vi-VN")}</b> sản phẩm ·{" "}
                  <b>{stats.totalSold.toLocaleString("vi-VN")}</b> đã bán
                </p>
              )}
            </div>
            <Button variant="secondary" onClick={() => goSearch()}>
              Xem tất cả
            </Button>
          </div>
          <ProductCollection
            products={hotDeals}
            userId={userId}
            layout="carousel"
            variant="compact"
            deal
            onNavigate={(id) => nav("product", { productId: id })}
            onWishlistToggled={(id, next) => setWishlisted(setHotDeals, id, next)}
          />
        </section>

        <HomeSectionTitle title="Gợi ý cho bạn" className="home-steps-title" />
        {recommended.length === 0 ? (
          <EmptyHint title="Chưa có gợi ý" text="Xem và lưu yêu thích một vài sản phẩm để nhận gợi ý phù hợp hơn." />
        ) : (
          <ProductCollection
            products={recommended}
            userId={userId}
            onNavigate={(id) => nav("product", { productId: id })}
            onWishlistToggled={(id, next) => setWishlisted(setRecommended, id, next)}
          />
        )}
      </section>
    </main>
  );
}
