import { useEffect, useState } from "react";
import { api } from "../lib/api";
import ProductCollection from "../components/product/ProductCollection";
import { EmptyHint } from "../components/common/Controls";
import type { NavFn, Product } from "../types";

export default function WishlistPage({ nav, userId }: { nav: NavFn; userId: string }) {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .getWishlist(userId)
      .then(setItems)
      .catch(() => setError("Không tải được danh sách yêu thích."))
      .finally(() => setLoading(false));
  }, [userId]);

  const handleToggle = (productId: number, next: boolean) => {
    if (!next) setItems((prev) => prev.filter((p) => p.id !== productId));
  };

  return (
    <main className="screen">
      <section className="page-intro">
        <h2>Sản phẩm yêu thích</h2>
      </section>

      {loading && <div className="search-status" role="status">Đang tải sản phẩm yêu thích…</div>}
      {error && <div className="search-status search-status--error" role="alert">{error}</div>}

      {!loading && !error && items.length === 0 && (
        <EmptyHint
          title="Chưa có sản phẩm yêu thích"
          text="Bấm vào biểu tượng trái tim trên sản phẩm để lưu lại tại đây."
          action="Tìm sản phẩm"
          onAction={() => nav("search")}
        />
      )}

      {!loading && !error && items.length > 0 && (
        <ProductCollection
          products={items}
          userId={userId}
          onNavigate={(id) => nav("product", { productId: id })}
          onWishlistToggled={handleToggle}
        />
      )}
    </main>
  );
}
