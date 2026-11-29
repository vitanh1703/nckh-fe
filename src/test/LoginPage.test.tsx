import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import LoginPage from "../pages/LoginPage";

describe("LoginPage", () => {
  it("renders a full-page login form with labelled fields", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/login"]}>
        <LoginPage nav={() => undefined} onSuccess={() => undefined} />
      </MemoryRouter>,
    );
    expect(html).toContain("auth-page");
    expect(html).toMatch(/<label[^>]+for="[^"]+"[^>]*>Số điện thoại hoặc email/);
    expect(html).toMatch(/<label[^>]+for="[^"]+"[^>]*>Mật khẩu/);
    expect(html).toContain('maxLength="50"');
    expect(html).toContain("Quên mật khẩu?");
  });

  it("opens the request-OTP step when on the reset route", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/reset-password"]}>
        <LoginPage nav={() => undefined} onSuccess={() => undefined} />
      </MemoryRouter>,
    );
    expect(html).toMatch(/<label[^>]+for="[^"]+"[^>]*>Email/);
    expect(html).toContain("mã OTP gồm 6 chữ số");
    expect(html).toContain("Gửi mã OTP");
    expect(html).not.toMatch(/<label[^>]+for="[^"]+"[^>]*>Mật khẩu</);
  });
});
