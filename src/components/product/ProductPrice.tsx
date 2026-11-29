import Badge from "../ui/Badge";
import { vnd } from "../shared";

interface ProductPriceProps {
  price: number;
  originalPrice: number | null;
  discountPercent: number | null;
  compact?: boolean;
}

export default function ProductPrice({ price, originalPrice, discountPercent, compact = false }: ProductPriceProps) {
  const hasOriginalPrice = originalPrice !== null && originalPrice > price;
  const hasDiscount = discountPercent !== null && discountPercent > 0;

  return (
    <div className={`product-price ${compact ? "product-price--compact" : ""}`.trim()}>
      <strong>{vnd(price)}</strong>
      {hasOriginalPrice && <del>{vnd(originalPrice)}</del>}
      {hasDiscount && <Badge tone="success">Giảm {discountPercent}%</Badge>}
    </div>
  );
}
