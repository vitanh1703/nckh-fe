import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import PriceAlertCard from "../components/product/PriceAlertCard";

describe("PriceAlertCard", () => {
  it("communicates the price decrease with semantic positive status", () => {
    const html = renderToStaticMarkup(
      <PriceAlertCard productName="Điện thoại" oldPrice={12000000} newPrice={10000000} triggeredAt="2026-08-13T00:00:00Z" />,
    );
    expect(html).toContain('role="status"');
    expect(html).toContain("12.000.000đ");
    expect(html).toContain("10.000.000đ");
    expect(html).toContain("Giảm 16,7%");
  });
});
