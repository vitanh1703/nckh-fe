import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Footer from "../components/layout/Footer";

describe("Footer", () => {
  it("uses labelled navigation groups and a distinct legal row", () => {
    const html = renderToStaticMarkup(<Footer nav={() => undefined} />);
    expect(html).toContain('aria-label="Khám phá"');
    expect(html).toContain('aria-label="Hỗ trợ"');
    expect(html).toContain("footer-bottom");
    expect(html).toContain("© 2026 Cost");
  });
});
