import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Modal from "../components/ui/Modal";

describe("Modal", () => {
  it("renders an accessible labelled dialog only while open", () => {
    const closed = renderToStaticMarkup(<Modal open={false} title="Đăng nhập" onClose={() => undefined}>Nội dung</Modal>);
    const open = renderToStaticMarkup(<Modal open title="Đăng nhập" onClose={() => undefined}>Nội dung</Modal>);
    expect(closed).toBe("");
    expect(open).toContain('role="dialog"');
    expect(open).toContain('aria-modal="true"');
    expect(open).toContain("Đăng nhập");
  });
});
