import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProductThumb } from "../components/shared";

describe("ProductThumb", () => {
  it("defers list images and decodes them asynchronously", () => {
    const html = renderToStaticMarkup(
      <ProductThumb imageUrl="https://cdn.example.com/product.jpg" platform="Tiki" seed={1} />,
    );

    expect(html).toContain('loading="lazy"');
    expect(html).toContain('decoding="async"');
    expect(html).toContain('width="640"');
    expect(html).toContain('height="640"');
  });

  it("prioritizes the main product image", () => {
    const html = renderToStaticMarkup(
      <ProductThumb imageUrl="https://cdn.example.com/product.jpg" platform="Tiki" seed={1} size="hero-art" />,
    );

    expect(html).toContain('loading="eager"');
    expect(html).toContain('fetchpriority="high"');
  });
});
