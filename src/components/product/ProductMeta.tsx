import Badge from "../ui/Badge";
import { Stars } from "../shared";
import type { Product } from "../../types";

export default function ProductMeta({ product, detailed = false }: { product: Product; detailed?: boolean }) {
  return (
    <div className="product-meta">
      <div className="product-meta__source">
        <Badge tone="neutral">{product.platform}</Badge>
        {product.shopName && <span>{product.shopName}</span>}
        {detailed && product.soldCount !== null && product.soldCount > 0 && (
          <span>Đã bán {product.soldCount.toLocaleString("vi-VN")}</span>
        )}
      </div>
      {product.rating !== null && <Stars r={product.rating} n={!detailed ? product.soldCount ?? undefined : undefined} />}
    </div>
  );
}
