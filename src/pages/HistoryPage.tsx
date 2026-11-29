import { useEffect, useState } from "react";
import { api } from "../lib/api";
import InfoCard from "../components/common/InfoCard";
import SectionTitle from "../components/common/SectionTitle";
import { EmptyHint } from "../components/common/Controls";
import { ProductThumb } from "../components/shared";
import PriceChart from "../components/product/PriceChart";
import AlertForm from "../components/product/AlertForm";
import ProductPrice from "../components/product/ProductPrice";
import PriceAlertCard from "../components/product/PriceAlertCard";
import { Button } from "../components/ui";
import type { NavFn, PriceAlert, PricePoint, Product, UserPreferences } from "../types";

export default function HistoryPage({ nav, userId }: { nav: NavFn; userId: string }) {
  const [watched, setWatched] = useState<Product[]>([]);
  const [loadingWatched, setLoadingWatched] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [priceHistory, setPriceHistory] = useState<PricePoint[]>([]);
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);

  useEffect(() => {
    setLoadingWatched(true);
    api
      .getWatches(userId)
      .then((list) => {
        setWatched(list);
        setSelectedId((prev) => prev ?? (list.length > 0 ? list[0].id : null));
      })
      .catch(() => setWatched([]))
      .finally(() => setLoadingWatched(false));
  }, [userId]);

  useEffect(() => {
    api.getAlerts(userId).then(setAlerts).catch(() => setAlerts([]));
  }, [userId]);

  useEffect(() => {
    api.getPreferences(userId).then(setPreferences).catch(() => setPreferences(null));
  }, [userId]);

  useEffect(() => {
    if (selectedId === null) {
      setSelectedProduct(null);
      setPriceHistory([]);
      return;
    }
    Promise.all([api.getProduct(selectedId, userId), api.getPriceHistory(selectedId)]).then(([p, h]) => {
      setSelectedProduct(p);
      setPriceHistory(h);
    });
  }, [selectedId, userId]);

  const unseenCount = alerts.filter((a) => !a.seen).length;

  const handleWatchToggled = (next: boolean) => {
    if (!next && selectedProduct) {
      const remaining = watched.filter((p) => p.id !== selectedProduct.id);
      setWatched(remaining);
      setSelectedId(remaining.length > 0 ? remaining[0].id : null);
    }
    setSelectedProduct((prev) => (prev ? { ...prev, isWatched: next } : prev));
  };

  return (
    <main className="screen">
      <section className="page-intro row">
        <div>
          <h2>Lịch sử giá & Theo dõi</h2>
        </div>
        <Button onClick={() => nav("search")}>
          Tìm sản phẩm để theo dõi +
        </Button>
      </section>

      <div className="metric-grid">
        <InfoCard icon="⌁" title={`${watched.length} sản phẩm đang theo dõi`} text="Danh sách chi tiết ở bên dưới." />
        <InfoCard icon="⌁" title={`${unseenCount} cảnh báo chưa xem`} text="Xem thêm ở biểu tượng chuông trên thanh điều hướng." />
        <InfoCard icon="⌁" title={`${alerts.length} cảnh báo đã ghi nhận`} text="Tổng số lần hệ thống phát hiện giá giảm." />
        <InfoCard icon="⌁" title={`${preferences ? preferences.minDiscountAlertPct : 0}% ngưỡng cảnh báo`} text="Có thể đổi ở trang Cài đặt." />
      </div>

      {loadingWatched && <div className="search-status" role="status">Đang tải danh sách theo dõi…</div>}

      {!loadingWatched && watched.length === 0 ? (
        <EmptyHint
          title="Bạn chưa theo dõi sản phẩm nào"
          text="Mở một sản phẩm và bấm Theo dõi giá để thêm vào đây."
          action="Khám phá sản phẩm"
          onAction={() => nav("search")}
        />
      ) : (
        <>
          <section className="table-card">
            <div className="table-head">
              <h3>Danh sách theo dõi ({watched.length})</h3>
            </div>
            <table>
              <caption className="sr-only">Các sản phẩm đang theo dõi giá</caption>
              <thead className="sr-only">
                <tr><th scope="col">Ảnh</th><th scope="col">Sản phẩm</th><th scope="col">Giá</th><th scope="col">Đánh giá</th><th scope="col">Thao tác</th></tr>
              </thead>
              <tbody>
                {watched.map((p) => (
                  <tr key={p.id} className={selectedId === p.id ? "is-selected" : ""}>
                    <td>
                      <ProductThumb imageUrl={p.imageUrl} platform={p.platform} seed={p.id} />
                    </td>
                    <td>
                      <button className="watch-product-select" type="button" aria-current={selectedId === p.id ? "true" : undefined} onClick={() => setSelectedId(p.id)}>
                        <b>{p.name}</b>
                        <small>{p.platform}</small>
                      </button>
                    </td>
                    <td><ProductPrice price={p.price} originalPrice={p.originalPrice} discountPercent={p.discountPercent} compact /></td>
                    <td>{p.rating !== null ? `${p.rating} ★` : "Chưa có đánh giá"}</td>
                    <td>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          nav("product", { productId: p.id });
                        }}
                      >
                        Xem chi tiết
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {selectedProduct && (
            <section className="history-detail price-history-layout">
              <aside className="history-product-card">
                <ProductThumb imageUrl={selectedProduct.imageUrl} platform={selectedProduct.platform} seed={selectedProduct.id} size="large" />
                <h3>{selectedProduct.name}</h3>
                <ProductPrice price={selectedProduct.price} originalPrice={selectedProduct.originalPrice} discountPercent={selectedProduct.discountPercent} />
                {selectedProduct.shopName && (
                  <>
                    <hr />
                    <span className="history-store-label">Bán tại</span>
                    <div className="history-store-row">
                      <span>{selectedProduct.shopName}</span>
                    </div>
                  </>
                )}
                <Button fullWidth onClick={() => nav("product", { productId: selectedProduct.id })}>
                  Xem trang sản phẩm
                </Button>
              </aside>

              <PriceChart points={priceHistory} />
              <AlertForm product={selectedProduct} userId={userId} preferences={preferences} nav={nav} onWatchToggled={handleWatchToggled} />
            </section>
          )}
        </>
      )}

      {alerts.length > 0 && (
        <section>
          <SectionTitle title="Thông báo gần đây" />
          <div className="carousel notifications">
            {alerts.slice(0, 5).map((a) => (
              <PriceAlertCard
                key={a.id}
                productName={a.productName ?? `Sản phẩm #${a.productId}`}
                oldPrice={a.oldPrice}
                newPrice={a.newPrice}
                triggeredAt={a.triggeredAt}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
