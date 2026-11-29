import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AlertForm from "../components/product/AlertForm";
import type { Product } from "../types";

const product = {
  id: 1, platform: "Tiki", name: "Sản phẩm", price: 100000, productUrl: "https://example.com",
  rating: null, soldCount: null, shopName: null, category: null, imageUrl: null, categoryId: null,
  originalPrice: null, discountPercent: null, brand: null, description: null, origin: null, images: [],
  collectedAt: "2026-08-13T00:00:00Z", isWishlisted: false, isWatched: true,
} satisfies Product;

describe("AlertForm", () => {
  it("presents watch state as status instead of a fake radio control", () => {
    const html = renderToStaticMarkup(
      <AlertForm product={product} userId="u" preferences={null} nav={() => undefined} onWatchToggled={() => undefined} />,
    );
    expect(html).toContain('role="status"');
    expect(html).not.toContain('type="radio"');
    expect(html).toContain("Đang theo dõi sản phẩm này");
  });
});
