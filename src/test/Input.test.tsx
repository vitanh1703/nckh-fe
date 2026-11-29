import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Input from "../components/ui/Input";

describe("Input", () => {
  it("connects its label, hint and error to the field", () => {
    const html = renderToStaticMarkup(<Input label="Từ khóa" hint="Nhập tên sản phẩm" error="Không hợp lệ" />);
    expect(html).toContain('aria-invalid="true"');
    expect(html).toMatch(/aria-describedby="[^"]+-hint [^"]+-error"/);
    expect(html).toContain("Nhập tên sản phẩm");
    expect(html).toContain("Không hợp lệ");
  });
});
