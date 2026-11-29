import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ChatWidget from "../components/ChatWidget";

describe("ChatWidget", () => {
  it("exposes the assistant toggle state and controlled panel id", () => {
    const html = renderToStaticMarkup(<ChatWidget nav={() => undefined} userId="u" />);
    expect(html).toContain('aria-label="Mở trợ lý ảo"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-controls="chat-assistant-panel"');
  });
});
