import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Header from "../components/layout/Header";

describe("Header", () => {
  it("provides an accessible mobile navigation toggle", () => {
    const html = renderToStaticMarkup(
      <Header
        active="home" nav={() => undefined} authUser={null} onLoginClick={() => undefined}
        onLogout={() => undefined} unseenCount={0} alerts={[]} showAlerts={false} onToggleAlerts={() => undefined}
      />,
    );
    expect(html).toContain('aria-label="Mở menu"');
    expect(html).toContain('aria-controls="primary-navigation"');
    expect(html).toContain('aria-expanded="false"');
    expect(html.indexOf("So sánh sản phẩm")).toBeLessThan(html.indexOf("Đăng nhập"));
  });
});
