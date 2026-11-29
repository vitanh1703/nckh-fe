import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ProductCard from "../components/product/ProductCard";
import type { Product } from "../types";

const product: Product = {
  id: 1,
  platform: "Tiki",
  name: "Tai nghe chống ồn",
  price: 800000,
  productUrl: "https://example.com",
  rating: 4.8,
  soldCount: 1200,
  shopName: "Official Store",
  category: "Tai nghe",
  imageUrl: null,
  categoryId: 2,
  originalPrice: 1000000,
  discountPercent: 20,
  brand: "Example",
  description: null,
  origin: null,
  images: [],
  collectedAt: "2026-08-13T00:00:00Z",
  isWishlisted: false,
  isWatched: false,
};

describe("ProductCard", () => {
  it("uses one semantic structure for the list variant", () => {
    const html = renderToStaticMarkup(
      <ProductCard
        variant="list"
        product={product}
        userId="test-user"
        onNavigate={() => undefined}
        onWishlistToggled={() => undefined}
        onCompare={() => undefined}
      />,
    );
    expect(html).toContain("product-card--list");
    expect(html).toContain("Tai nghe chống ồn");
    expect(html).toContain("Official Store");
    expect(html).toContain("Đã bán 1.200");
    expect(html).toContain("Xem chi tiết");
    expect(html).toContain("So sánh");
  });
});
