import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ProductCollection from "../components/product/ProductCollection";
import type { Product } from "../types";

const base: Product = {
  id: 1, platform: "Tiki", name: "Sản phẩm mẫu", price: 100000, productUrl: "https://example.com",
  rating: 4.5, soldCount: 10, shopName: null, category: null, imageUrl: null, categoryId: null,
  originalPrice: 120000, discountPercent: 16, brand: null, description: null, origin: null, images: [],
  collectedAt: "2026-08-13T00:00:00Z", isWishlisted: false, isWatched: false,
};

describe("ProductCollection", () => {
  it("renders products through the shared card and forwards collection options", () => {
    const html = renderToStaticMarkup(
      <ProductCollection
        products={[base, { ...base, id: 2, name: "Sản phẩm thứ hai" }]}
        userId="u"
        variant="compact"
        deal
        onNavigate={() => undefined}
        onWishlistToggled={() => undefined}
      />,
    );
    expect((html.match(/product-card--compact/g) ?? []).length).toBe(2);
    expect(html).toContain("Giảm 16%");
    expect(html).toContain("Sản phẩm thứ hai");
  });
});
