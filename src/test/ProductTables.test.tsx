import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CompareTable } from "../components/product/ProductTables";
import type { Product } from "../types";

function product(id: number, price: number): Product {
  return {
    id, platform: id === 1 ? "Tiki" : "Lazada", name: `Sản phẩm ${id}`, price,
    productUrl: "https://example.com", rating: 4.5, soldCount: 100, shopName: null,
    category: null, imageUrl: null, categoryId: null, originalPrice: null,
    discountPercent: 10, brand: null, description: null, origin: null, images: [],
    collectedAt: "2026-08-13T00:00:00Z", isWishlisted: false, isWatched: false,
  };
}

describe("CompareTable", () => {
  it("uses accessible table semantics and marks every tied best value", () => {
    const html = renderToStaticMarkup(<CompareTable products={[product(1, 900000), product(2, 900000)]} />);
    expect(html).toContain("So sánh chi tiết sản phẩm");
    expect(html).toContain('scope="col"');
    expect(html).toContain('scope="row"');
    expect((html.match(/data-best="true"/g) ?? []).length).toBeGreaterThanOrEqual(4);
  });
});
