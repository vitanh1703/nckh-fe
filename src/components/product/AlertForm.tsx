import { WatchPriceButton } from "../shared";
import type { NavFn, Product, UserPreferences } from "../../types";
import Button from "../ui/Button";

export default function AlertForm({
  product,
  userId,
  preferences,
  nav,
  onWatchToggled,
}: {
  product: Product;
  userId: string;
  preferences: UserPreferences | null;
  nav: NavFn;
  onWatchToggled: (next: boolean) => void;
}) {
  return (
    <aside className="alert-form price-alert-card">
      <h3>Theo dõi & cảnh báo giá</h3>

      <div className={`alert-option ${product.isWatched ? "primary" : ""}`} role="status">
        <span className="alert-option__indicator" aria-hidden="true">{product.isWatched ? "✓" : "—"}</span>
        <span>{product.isWatched ? "Đang theo dõi sản phẩm này" : "Chưa theo dõi sản phẩm này"}</span>
      </div>

      <p className="alert-note">
        <span aria-hidden="true">ⓘ</span>
        Hệ thống sẽ tự động báo khi giá giảm ít nhất <b>{preferences ? preferences.minDiscountAlertPct : 0}%</b> so với
        giá lúc bạn bắt đầu theo dõi.{" "}
        <Button variant="link" onClick={() => nav("settings")}>
          Đổi ngưỡng ở Cài đặt
        </Button>
      </p>

      <WatchPriceButton
        productId={product.id}
        isWatched={product.isWatched}
        userId={userId}
        onToggled={onWatchToggled}
        className="ui-button ui-button--primary ui-button--md ui-button--full"
      />
    </aside>
  );
}
