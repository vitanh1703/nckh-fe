import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ProductPrice from "../components/product/ProductPrice";

describe("ProductPrice", () => {
  it("shows current price, valid original price and accessible discount", () => {
    const html = renderToStaticMarkup(<ProductPrice price={800000} originalPrice={1000000} discountPercent={20} />);
    expect(html).toContain("800.000đ");
    expect(html).toContain("1.000.000đ");
    expect(html).toContain("Giảm 20%");
  });

  it("hides invalid original price and zero discount", () => {
    const html = renderToStaticMarkup(<ProductPrice price={1000000} originalPrice={900000} discountPercent={0} />);
    expect(html).not.toContain("900.000đ");
    expect(html).not.toContain("Giảm");
  });
});
