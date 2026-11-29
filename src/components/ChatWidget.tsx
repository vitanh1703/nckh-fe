import { useState } from "react";
import { api } from "../lib/api";
import { PBadge, ProductThumb, vnd } from "./shared";
import type { NavFn, Product } from "../types";
import { IconButton } from "./ui";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  sources?: Product[];
}

// Gemini tra loi kem markdown (**dam**) nhung o day chi hien thi text thuan -
// tach theo cap ** va in dam thay vi hien nguyen dau ** cho nguoi dung thay.
function renderMarkdownLite(content: string) {
  return content
    .split(/(\*\*[^*]+\*\*)/g)
    .map((part, i) => (part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part));
}

export default function ChatWidget({ nav, userId }: { nav: NavFn; userId: string }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);
    try {
      const res = await api.chat(userId, text);
      setMessages((prev) => [...prev, { role: "assistant", content: res.answer, sources: res.sources }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Có lỗi khi kết nối trợ lý ảo, vui lòng thử lại." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <IconButton
        className="chat-toggle"
        label={open ? "Đóng trợ lý ảo" : "Mở trợ lý ảo"}
        aria-controls="chat-assistant-panel"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "×" : "◈"}
      </IconButton>

      {open && (
        <section id="chat-assistant-panel" className="chat-panel" role="dialog" aria-label="Trợ lý ảo Cost">
          <div className="chat-panel-head">
            <b>◈</b>
            <span>Trợ lý ảo Cost</span>
          </div>

          <div className="chat-messages" role="log" aria-live="polite" aria-relevant="additions">
            {messages.length === 0 && (
              <p className="chat-empty">Hỏi mình về sản phẩm bạn cần tìm, ví dụ &ldquo;tai nghe chống ồn dưới 5 triệu&rdquo;.</p>
            )}
            {messages.map((m, i) => (
              <div className={`chat-row ${m.role}`} key={i}>
                <div className="chat-bubble">{renderMarkdownLite(m.content)}</div>
                {m.sources && m.sources.length > 0 && (
                  <>
                    {m.sources.map((p) => (
                      <button
                        key={p.id}
                        className="chat-source"
                        type="button"
                        onClick={() => {
                          nav("product", { productId: p.id });
                          setOpen(false);
                        }}
                      >
                        <ProductThumb imageUrl={p.imageUrl} platform={p.platform} seed={p.id} />
                        <span className="chat-source-name">{p.name}</span>
                        <span className="chat-source-price">{vnd(p.price)}</span>
                        <PBadge name={p.platform} />
                      </button>
                    ))}
                  </>
                )}
              </div>
            ))}
            {loading && (
              <div className="chat-row assistant">
                <div className="chat-bubble chat-loading">Đang trả lời...</div>
              </div>
            )}
          </div>

          <form className="chat-input-row" onSubmit={(event) => { event.preventDefault(); send(); }}>
            <label className="sr-only" htmlFor="chat-assistant-input">Câu hỏi cho trợ lý</label>
            <input
              id="chat-assistant-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Nhập câu hỏi..."
            />
            <button className="chat-send" type="submit" aria-label="Gửi câu hỏi" disabled={loading || !input.trim()}>
              ➤
            </button>
          </form>
        </section>
      )}
    </>
  );
}
