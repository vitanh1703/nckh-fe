import { vnd } from "../shared";
import Badge from "../ui/Badge";

interface PriceAlertCardProps {
  productName: string;
  oldPrice: number;
  newPrice: number;
  triggeredAt: string;
}

export default function PriceAlertCard({ productName, oldPrice, newPrice, triggeredAt }: PriceAlertCardProps) {
  const decrease = oldPrice > 0 ? Math.max(0, ((oldPrice - newPrice) / oldPrice) * 100) : 0;
  return (
    <article className="price-alert-summary" role="status">
      <div className="price-alert-summary__head">
        <Badge tone="success">Giảm {decrease.toLocaleString("vi-VN", { maximumFractionDigits: 1 })}%</Badge>
        <time dateTime={triggeredAt}>{new Date(triggeredAt).toLocaleDateString("vi-VN")}</time>
      </div>
      <h3>{productName}</h3>
      <div className="price-alert-summary__price"><del>{vnd(oldPrice)}</del><strong>{vnd(newPrice)}</strong></div>
    </article>
  );
}
