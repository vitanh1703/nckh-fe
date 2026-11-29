import { ProductThumb, WishlistHeartButton } from "../shared";
import type { Product } from "../../types";
import ProductActions from "./ProductActions";
import ProductMeta from "./ProductMeta";
import ProductPrice from "./ProductPrice";
import { loadProductPage } from "../../lib/pageLoaders";
import { queryClient } from "../../lib/queryClient";
import { productDetailOptions } from "../../lib/queries";

const preloadedImages = new Set<string>();

export default function ProductCard({
  product,
  userId,
  onNavigate,
  onWishlistToggled,
  onCompare,
  variant = "grid",
  priority = false,
}: {
  product: Product;
  userId: string;
  onNavigate: () => void;
  onWishlistToggled: (next: boolean) => void;
  onCompare?: () => void;
  deal?: boolean;
  variant?: "grid" | "list" | "compact";
  priority?: boolean;
}) {
  const detailed = variant === "list";
  const preloadDetail = () => {
    void loadProductPage();
    void queryClient.prefetchQuery(productDetailOptions(product.id, userId));
    if (product.imageUrl && !preloadedImages.has(product.imageUrl)) {
      preloadedImages.add(product.imageUrl);
      const image = new Image();
      image.decoding = "async";
      image.src = product.imageUrl;
    }
  };

  return (
    <article
      className={`product-card product-card--${variant}`}
      onClick={onNavigate}
      onPointerEnter={preloadDetail}
      onPointerDown={preloadDetail}
      onFocus={preloadDetail}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onNavigate();
        }
      }}
      role="link"
      tabIndex={0}
      aria-label={`Xem ${product.name}`}
    >
      <div className="product-card-art">
        <ProductThumb imageUrl={product.imageUrl} platform={product.platform} seed={product.id} size={detailed ? "large" : undefined} priority={priority} />
        <WishlistHeartButton
          productId={product.id}
          isWishlisted={product.isWishlisted}
          userId={userId}
          onToggled={onWishlistToggled}
        />
      </div>
      <div className="product-card__content">
        <ProductMeta product={product} detailed={detailed} />
        <h3>{product.name}</h3>
        <ProductPrice
          price={product.price}
          originalPrice={product.originalPrice}
          discountPercent={product.discountPercent}
          compact={variant === "compact"}
        />
      </div>
      {onCompare && <ProductActions onNavigate={onNavigate} onCompare={onCompare} />}
    </article>
  );
}
