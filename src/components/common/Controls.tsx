export type ViewMode = "grid" | "list";

export function ViewButtons({ mode, onChange }: { mode: ViewMode; onChange: (mode: ViewMode) => void }) {
  return (
    <div className="view-buttons">
      <button type="button" aria-label="Chế độ lưới" className={mode === "grid" ? "active" : ""} onClick={() => onChange("grid")}>
        ▦
      </button>
      <button type="button" aria-label="Chế độ danh sách" className={mode === "list" ? "active" : ""} onClick={() => onChange("list")}>
        ☰
      </button>
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onChange,
  pending = false,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  pending?: boolean;
}) {
  if (totalPages <= 1) return null;

  const windowStart = Math.max(1, Math.min(page - 2, totalPages - 4));
  const windowEnd = Math.min(totalPages, windowStart + 4);
  const pages = Array.from({ length: windowEnd - windowStart + 1 }, (_, i) => windowStart + i);

  return (
    <div className="pagination">
      <button type="button" disabled={pending || page <= 1} onClick={() => onChange(page - 1)}>
        Trước
      </button>
      {pages.map((p) =>
        <button key={p} type="button" disabled={pending || p === page} aria-current={p === page ? "page" : undefined} onClick={() => onChange(p)}>
          {p}
        </button>,
      )}
      <button type="button" disabled={pending || page >= totalPages} onClick={() => onChange(page + 1)}>
        Sau
      </button>
    </div>
  );
}

export function EmptyHint({
  title,
  text,
  action,
  onAction,
}: {
  title: string;
  text: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="empty-hint">
      <b>{title}</b>
      <p>{text}</p>
      {action && (
        <button type="button" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  );
}

export function Tabs({ items, active, onChange }: { items: string[]; active: number; onChange: (index: number) => void }) {
  return (
    <div className="tabs">
      {items.map((item, index) => (
        <button
          key={item}
          type="button"
          className={index === active ? "active" : ""}
          aria-selected={index === active}
          onClick={() => onChange(index)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
