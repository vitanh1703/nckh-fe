import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const tokens = readFileSync("src/styles/tokens.css", "utf8");
const ui = readFileSync("src/styles/ui.css", "utf8");

describe("design contracts", () => {
  it("keeps the neutral-first semantic color tokens", () => {
    expect(tokens).toContain("--color-bg: var(--color-neutral-50)");
    expect(tokens).toContain("--color-action: var(--color-blue-700)");
    expect(tokens).toContain("--color-success: var(--color-green-700)");
    expect(tokens).toContain("--color-danger: var(--color-red-600)");
  });

  it("keeps explicit responsive collection and mobile navigation contracts", () => {
    expect(ui).toContain(".product-collection--grid");
    expect(ui).toContain(".header-menu-toggle");
    expect(ui).toContain("@media (max-width: 980px)");
    expect(ui).toContain("@media (max-width: 760px)");
  });

  it("uses one restrained interaction contract for modern controls", () => {
    expect(tokens).toContain("--focus-ring: 0 0 0 2px");
    expect(ui).toContain(".ui-button:active:not(:disabled)");
    expect(ui).toContain(".searchbar input:focus-visible");
    expect(ui).toContain("box-shadow: none");
  });
});
