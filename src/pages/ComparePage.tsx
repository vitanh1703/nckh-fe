import { useEffect, useState } from "react";
import { api } from "../lib/api";
import InfoCard from "../components/common/InfoCard";
import { ProductThumb } from "../components/shared";
import { CompareTable } from "../components/product/ProductTables";
import ProductPrice from "../components/product/ProductPrice";
import { EmptyHint } from "../components/common/Controls";
import { Button, IconButton } from "../components/ui";
import type { NavFn, Product } from "../types";

export default function ComparePage({
  nav,
  userId,
  compareIds,
  onRemove,
  onClear,
}: {
  nav: NavFn;
  userId: string;
  compareIds: number[];
  onRemove: (productId: number) => void;
  onClear: () => void;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (compareIds.length === 0) {
      setProducts([]);
      return;
    }
    setLoading(true);
    Promise.all(compareIds.map((id) => api.getProduct(id, userId).catch(() => null)))
      .then((list) => setProducts(list.filter((p): p is Product => p !== null)))
      .finally(() => setLoading(false));
  }, [compareIds, userId]);

  return (
    <main className="screen">
      <section className="page-intro">
        <h2>So sánh sản phẩm</h2>
      </section>

      {compareIds.length === 0 ? (
        <EmptyHint
          title="Chưa có sản phẩm nào để so sánh"
          text="Tìm sản phẩm và bấm nút So sánh để thêm vào danh sách này."
          action="Tìm sản phẩm"
          onAction={() => nav("search")}
        />
      ) : (
        <>
          <div className="compare-picker">
            {products.map((p) => (
              <div className="compare-tile" key={p.id}>
                <ProductThumb imageUrl={p.imageUrl} platform={p.platform} seed={p.id} />
                <b>{p.name}</b>
                <small>{p.brand ?? p.platform}</small>
                <ProductPrice price={p.price} originalPrice={p.originalPrice} discountPercent={p.discountPercent} compact />
                <IconButton label={`Xóa ${p.name} khỏi so sánh`} onClick={() => onRemove(p.id)}>
                  ×
                </IconButton>
              </div>
            ))}
            {compareIds.length < 4 && (
              <button className="compare-tile add" type="button" onClick={() => nav("search")}>
                ⊕
                <b>Thêm sản phẩm</b>
                <small>Tối đa 4</small>
              </button>
            )}
          </div>

          <div className="compare-controls">
            <span>{products.length} sản phẩm đang so sánh</span>
            <Button variant="secondary" size="sm" onClick={onClear}>
              Đặt lại so sánh
            </Button>
          </div>

          {loading ? <div className="search-status" role="status">Đang tải dữ liệu so sánh…</div> : <CompareTable products={products} />}
        </>
      )}

      <div className="tip-grid">
        <InfoCard icon="▤" title="Ưu tiên giá tốt nhất" text="Ô được tô xanh là lựa chọn tốt nhất trong nhóm đang so sánh." />
      </div>
    </main>
  );
}
