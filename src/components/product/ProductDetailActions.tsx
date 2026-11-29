import { api } from "../../lib/api";
import Button from "../ui/Button";
import { WatchPriceButton, WishlistHeartButton } from "../shared";
import type { Platform } from "../../types";

interface ProductDetailActionsProps {
  productId: number;
  productName: string;
  productUrl: string;
  platform: Platform;
  userId: string;
  isWishlisted: boolean;
  isWatched: boolean;
  onWishlistToggled: (next: boolean) => void;
  onWatchToggled: (next: boolean) => void;
  onCompare: () => void;
}

export default function ProductDetailActions({
  productId,
  productName,
  productUrl,
  platform,
  userId,
  isWishlisted,
  isWatched,
  onWishlistToggled,
  onWatchToggled,
  onCompare,
}: ProductDetailActionsProps) {
  return (
    <div className="product-detail-actions" aria-label={`Hành động cho ${productName}`}>
      <a
        className="ui-button ui-button--primary ui-button--lg product-detail-actions__buy"
        href={productUrl}
        target="_blank"
        rel="noreferrer"
        onClick={() => {
          api.recordInteraction(userId, productId, "purchase_intent").catch(() => {});
          api.trackClickOut(userId, productId, platform).catch(() => {});
        }}
      >
        Mua tại {platform} <span aria-hidden="true">↗</span>
      </a>
      <WishlistHeartButton
        productId={productId}
        isWishlisted={isWishlisted}
        userId={userId}
        onToggled={onWishlistToggled}
        className="ui-button ui-button--secondary ui-button--md"
        showLabel
      />
      <WatchPriceButton
        productId={productId}
        isWatched={isWatched}
        userId={userId}
        onToggled={onWatchToggled}
        className="ui-button ui-button--secondary ui-button--md"
      />
      <Button variant="secondary" onClick={onCompare}>Thêm vào so sánh</Button>
    </div>
  );
}
