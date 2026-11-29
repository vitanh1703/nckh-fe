import ProductCard from "./ProductCard";
import type { Product } from "../../types";

interface ProductCollectionProps {
  products: Product[];
  userId: string;
  variant?: "grid" | "compact";
  layout?: "grid" | "carousel";
  deal?: boolean;
  className?: string;
  onNavigate: (productId: number) => void;
  onWishlistToggled: (productId: number, next: boolean) => void;
  onCompare?: (productId: number) => void;
}

export default function ProductCollection({
  products,
  userId,
  variant = "grid",
  layout = "grid",
  deal = false,
  className = "",
  onNavigate,
  onWishlistToggled,
  onCompare,
}: ProductCollectionProps) {
  return (
    <div className={`product-collection product-collection--${layout} ${className}`.trim()}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          userId={userId}
          variant={variant}
          deal={deal}
          onNavigate={() => onNavigate(product.id)}
          onWishlistToggled={(next) => onWishlistToggled(product.id, next)}
          onCompare={onCompare ? () => onCompare(product.id) : undefined}
        />
      ))}
    </div>
  );
}
