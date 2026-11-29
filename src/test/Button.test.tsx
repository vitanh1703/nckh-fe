import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Button from "../components/ui/Button";

describe("Button", () => {
  it("applies semantic variants without relying on its parent", () => {
    const html = renderToStaticMarkup(<Button variant="secondary">So sánh</Button>);
    expect(html).toContain('class="ui-button ui-button--secondary ui-button--md"');
    expect(html).toContain("So sánh");
  });

  it("exposes and blocks interaction while loading", () => {
    const html = renderToStaticMarkup(
      <Button loading>
        Lưu thay đổi
      </Button>,
    );
    expect(html).toContain("disabled");
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('aria-label="Lưu thay đổi"');
  });
});
