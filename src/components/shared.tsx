import { useEffect, useState } from "react";
import { api } from "../lib/api";
import ProductArt, { type ArtColor } from "./common/ProductArt";

export const vnd = (n: number): string => new Intl.NumberFormat("vi-VN").format(n) + "đ";

export function PBadge({ name }: { name: string }) {
  return <span className="chip">{name}</span>;
}

const ART_COLORS: ArtColor[] = ["blue", "silver", "gray", "dark", "violet", "navy", "cream", "rose", "mint"];

function artColorFor(seed: number): ArtColor {
  return ART_COLORS[Math.abs(seed) % ART_COLORS.length];
}

export function ProductThumb({
  imageUrl,
  platform,
  seed,
  size,
  priority = false,
}: {
  imageUrl: string | null;
  platform: string;
  seed: number;
  size?: "large" | "hero-art";
  priority?: boolean;
}) {
  // Anh san pham lay tu CDN cua Tiki/Lazada - co the het han/bi chan hotlink,
  // nen luon can fallback ve khoi hinh trang tri (nhu khi chua co anh that) khi
  // load loi, thay vi de trinh duyet hien icon anh vo.
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [imageUrl]);

  if (!imageUrl || failed) {
    return <ProductArt color={artColorFor(seed)} large={size === "large"} hero={size === "hero-art"} />;
  }

  return (
    <div className={`product-art product-thumb ${size ?? ""} ${loaded ? "is-loaded" : "is-loading"}`.trim()}>
      <img
        {...(size === "hero-art" || priority ? { fetchpriority: "high" } : {})}
        src={imageUrl}
        alt={`Sản phẩm trên ${platform}`}
        width={640}
        height={640}
        loading={size === "hero-art" || priority ? "eager" : "lazy"}
        decoding="async"
        onLoad={(event) => {
          const image = event.currentTarget;
          void image.decode().catch(() => undefined).finally(() => setLoaded(true));
        }}
        onError={() => setFailed(true)}
      />
    </div>
  );
}

export function Stars({ r, n }: { r: number; n?: number }) {
  const rounded = Math.round(r);
  return (
    <div className="stars-row">
      <span className="glyphs">
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={i <= rounded ? "" : "dim"}>
            ★
          </span>
        ))}
      </span>
      <span className="count">
        {r}
        {n ? ` · ${n.toLocaleString("vi-VN")}` : ""}
      </span>
    </div>
  );
}

export function WishlistHeartButton({
  productId,
  isWishlisted,
  userId,
  onToggled,
  className,
  showLabel = false,
}: {
  productId: number;
  isWishlisted: boolean;
  userId: string;
  onToggled: (next: boolean) => void;
  className?: string;
  showLabel?: boolean;
}) {
  const [pending, setPending] = useState(false);

  // Khong doi icon "lac quan" truoc - goi API xong moi cap nhat theo ket qua
  // thuc, tranh phai sua sai UI khi request loi.
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (pending) return;
    setPending(true);
    api
      .toggleWishlist(userId, productId)
      .then((res) => {
        onToggled(res.isWishlisted);
        // Wishlist la tin hieu "thich" ro rang cho goi y - chi ghi khi BAT, khong
        // ghi khi go (khong co event "unlike").
        if (res.isWishlisted) {
          api.recordInteraction(userId, productId, "like").catch(() => {});
        }
      })
      .finally(() => setPending(false));
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title={isWishlisted ? "Bỏ yêu thích" : "Lưu yêu thích"}
      aria-label={isWishlisted ? "Bỏ yêu thích" : "Lưu yêu thích"}
      className={className ?? `product-card-wish ${isWishlisted ? "active" : ""}`.trim()}
    >
      <span aria-hidden="true">{isWishlisted ? "♥" : "♡"}</span>
      {showLabel && <span>{isWishlisted ? "Bỏ yêu thích" : "Lưu yêu thích"}</span>}
    </button>
  );
}

export function WatchPriceButton({
  productId,
  isWatched,
  userId,
  onToggled,
  className,
}: {
  productId: number;
  isWatched: boolean;
  userId: string;
  onToggled: (next: boolean) => void;
  className?: string;
}) {
  const [pending, setPending] = useState(false);

  const handleClick = () => {
    if (pending) return;
    setPending(true);
    api
      .toggleWatch(userId, productId)
      .then((res) => {
        onToggled(res.isWatched);
        // Theo doi gia la tin hieu "muon mua" manh hon "like" - chi ghi khi BAT.
        if (res.isWatched) {
          api.recordInteraction(userId, productId, "price_watch").catch(() => {});
        }
      })
      .finally(() => setPending(false));
  };

  return (
    <button type="button" onClick={handleClick} className={className ?? (isWatched ? "primary-btn" : "")}>
      <span aria-hidden="true">♧</span> {isWatched ? "Đang theo dõi giá" : "Theo dõi giá"}
    </button>
  );
}
