import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { PBadge, ProductThumb, Stars, vnd } from "../components/shared";
import InfoBlock from "../components/common/InfoBlock";
import PriceChart from "../components/product/PriceChart";
import ProductDetailActions from "../components/product/ProductDetailActions";
import ProductPrice from "../components/product/ProductPrice";
import { Badge } from "../components/ui";
import type { NavFn, PricePoint, Product, ProductReview } from "../types";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { productDetailOptions, productKeys } from "../lib/queries";

export default function ProductPage({
  nav,
  userId,
  productId,
  onCompare,
}: {
  nav: NavFn;
  userId: string;
  productId: number | null;
  onCompare: (productId: number) => void;
}) {
  const [activeImage, setActiveImage] = useState(0);
  const queryClient = useQueryClient();
  const validProductId = productId ?? 0;
  const productQuery = useQuery({ ...productDetailOptions(validProductId, userId), enabled: productId !== null });
  const historyQuery = useQuery({
    queryKey: productKeys.history(validProductId),
    queryFn: () => api.getPriceHistory(validProductId),
    enabled: productId !== null,
  });
  const reviewsQuery = useQuery({
    queryKey: productKeys.reviews(validProductId),
    queryFn: () => api.getProductReviews(validProductId),
    enabled: productId !== null,
  });
  const matchesQuery = useQuery({
    queryKey: productKeys.matches(validProductId),
    queryFn: () => api.getProductMatches(validProductId),
    enabled: productId !== null,
  });
  const product = productQuery.data ?? null;
  const priceHistory: PricePoint[] = historyQuery.data ?? [];
  const reviews: ProductReview[] = reviewsQuery.data ?? [];
  const matches: Product[] = matchesQuery.data ?? [];

  useEffect(() => {
    if (productId === null) return;
    setActiveImage(0);
    // Ghi nhan hanh vi xem san pham cho goi y ca nhan hoa - best effort.
    api.recordInteraction(userId, productId, "view").catch(() => {});
  }, [productId, userId]);

  if (productQuery.isPending) {
    return (
      <main className="screen">
        <p>Đang tải sản phẩm...</p>
      </main>
    );
  }

  if (productQuery.isError || !product) {
    return (
      <main className="screen">
        <p>Không tìm thấy sản phẩm.</p>
      </main>
    );
  }

  const images = product.images.length > 0 ? product.images : product.imageUrl ? [product.imageUrl] : [];

  return (
    <main className="screen">
      <p className="breadcrumb">
        <button type="button" className="breadcrumb-link" onClick={() => nav("home")}>
          Trang chủ
        </button>
        {" > "}
        {product.category && (
          <>
            <button
              type="button"
              className="breadcrumb-link"
              onClick={() => nav("search", { categoryId: product.categoryId ?? undefined })}
            >
              {product.category}
            </button>
            {" > "}
          </>
        )}
        {product.name}
      </p>

      <section className="detail-top">
        <div className="gallery">
          <ProductThumb imageUrl={images[activeImage] ?? null} platform={product.platform} seed={product.id} size="hero-art" />
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((url, i) => (
                <button key={url} type="button" onClick={() => setActiveImage(i)} aria-label={`Xem ảnh ${i + 1}`}>
                  <img className="product-gallery-thumb" src={url} alt="" loading="lazy" decoding="async" width={80} height={80} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="detail-info">
          <h2>{product.name}</h2>
          <div className="product-detail-badges">
            <Badge>{product.platform}</Badge>
            {product.brand && <Badge>{product.brand}</Badge>}
            {product.discountPercent !== null && product.discountPercent > 0 && <Badge tone="success">Đang giảm giá</Badge>}
          </div>
          {product.rating !== null && (
            <div className="rating">
              <Stars r={product.rating} n={product.soldCount ?? undefined} />
            </div>
          )}
          <ProductPrice price={product.price} originalPrice={product.originalPrice} discountPercent={product.discountPercent} />
          <ProductDetailActions
            productId={product.id}
            productName={product.name}
            productUrl={product.productUrl}
            platform={product.platform}
            userId={userId}
            isWishlisted={product.isWishlisted}
            isWatched={product.isWatched}
            onWishlistToggled={(next) => queryClient.setQueryData<Product>(productKeys.detail(product.id, userId), (previous) => previous ? { ...previous, isWishlisted: next } : previous)}
            onWatchToggled={(next) => queryClient.setQueryData<Product>(productKeys.detail(product.id, userId), (previous) => previous ? { ...previous, isWatched: next } : previous)}
            onCompare={() => onCompare(product.id)}
          />
        </div>
      </section>

      {matches.length > 0 && (
        <>
          <h3>So Sánh Giá</h3>
          <div className="match-list">
            {matches.map((m, i) => (
              <button className="match-row clickable" type="button" key={m.id} onClick={() => nav("product", { productId: m.id })}>
                <ProductThumb imageUrl={m.imageUrl} platform={m.platform} seed={m.id} />
                <div className="match-row-body">
                  <div className="match-row-badges">
                    <PBadge name={m.platform} />
                    {i === 0 && <span className="best-choice">Lựa chọn tốt nhất</span>}
                  </div>
                  <b>{m.name}</b>
                </div>
                <span className="match-row-price">{vnd(m.price)}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {product.description && <InfoBlock title="Mô tả sản phẩm" text={product.description} />}

      <section className="chart-section">
        {historyQuery.isPending ? <div className="chart-card detail-section-loading" role="status">Đang tải lịch sử giá…</div> : <PriceChart points={priceHistory} />}
        <InfoBlock title="Thông tin sản phẩm">
          <div className="product-facts">
            <div>
              <span>Danh mục</span>
              <span>{product.category ?? "Chưa phân loại"}</span>
            </div>
            <div>
              <span>Xuất xứ</span>
              <span>{product.origin ?? "Chưa rõ"}</span>
            </div>
            <div>
              <span>Cửa hàng</span>
              <span>{product.shopName ?? "—"}</span>
            </div>
            <div>
              <span>Cập nhật</span>
              <span>{new Date(product.collectedAt).toLocaleDateString("vi-VN")}</span>
            </div>
          </div>
        </InfoBlock>
      </section>

      {reviews.length > 0 && (
        <section className="table-card">
          <div className="table-head">
            <h3>Đánh giá từ người mua ({reviews.length})</h3>
          </div>
          {reviews.map((r) => (
            <div className="review-item" key={r.id}>
              <div className="review-item-head">
                <b>{r.reviewerName ?? "Người dùng ẩn danh"}</b>
                {r.rating !== null && <Stars r={r.rating} />}
              </div>
              {r.title && <b>{r.title}</b>}
              <p>{r.content}</p>
              {r.reviewedAt && <time>{new Date(r.reviewedAt).toLocaleDateString("vi-VN")}</time>}
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
