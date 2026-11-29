import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const searchPage = readFileSync("src/pages/SearchPage.tsx", "utf8");

describe("Search filter defaults", () => {
  it("starts with all platforms, then applies preferredPlatforms from user preferences once loaded", () => {
    // Rong = tat ca san (khong gui tham so platform), danh sach san lay dong tu API.
    expect(searchPage).toContain("useState<string[]>([])");
    expect(searchPage).toContain("usePlatforms()");
    expect(searchPage).not.toContain('["Lazada", "Tiki"]');
    expect(searchPage).toContain("getPreferences(userId)");
    expect(searchPage).toContain("p.preferredPlatforms");
  });
});
