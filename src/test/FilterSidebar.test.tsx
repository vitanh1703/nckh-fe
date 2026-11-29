import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import FilterSidebar from "../components/product/FilterSidebar";

const noop = () => undefined;

describe("FilterSidebar", () => {
  it("keeps at least one platform and exposes a clear rating reset", () => {
    const html = renderToStaticMarkup(
      <FilterSidebar
        availablePlatforms={["Tiki", "Lazada", "CellphoneS"]}
        platforms={["Tiki"]}
        onTogglePlatform={noop}
        categoryTree={[]}
        onSelectCategory={noop}
        maxPrice={50_000_000}
        maxPriceCap={50_000_000}
        onMaxPriceChange={noop}
        minStar={0}
        onMinStarChange={noop}
        sort="id"
        onSortChange={noop}
        resultCount={12}
        onReset={noop}
      />,
    );

    expect(html).toContain("Tất cả đánh giá");
    expect(html).toMatch(/<input type="checkbox"[^>]*disabled=""[^>]*checked=""/);
    expect(html).toContain("12 kết quả phù hợp");
  });
});
