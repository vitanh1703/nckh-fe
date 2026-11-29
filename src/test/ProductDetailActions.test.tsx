import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ProductDetailActions from "../components/product/ProductDetailActions";

describe("ProductDetailActions", () => {
  it("renders a clear primary purchase link and secondary actions", () => {
    const html = renderToStaticMarkup(
      <ProductDetailActions
        productId={7}
        productName="Điện thoại mẫu"
        productUrl="https://example.com/product"
        platform="Tiki"
        userId="test-user"
        isWishlisted={false}
        isWatched={false}
        onWishlistToggled={() => undefined}
        onWatchToggled={() => undefined}
        onCompare={() => undefined}
      />,
    );
    expect(html).toContain('href="https://example.com/product"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain("Mua tại Tiki");
    expect(html).toContain("Lưu yêu thích");
    expect(html).toContain("Theo dõi giá");
    expect(html).toContain("Thêm vào so sánh");
  });
});
