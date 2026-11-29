import type { ReactNode } from "react";
import type { CategoryNode } from "../../types";

// Icon net SVG tu ve (khong dung thu vien icon) thay cho emoji nhieu mau: cung 1 khung
// 24x24, net 1.7, mau theo currentColor (= --primary cua .category-strip i) de khop tong
// xanh trung tinh cua giao dien; rong/cao 1em nen co theo font-size san co, khong can CSS.
type IconKey =
  | "phone" | "laptop" | "headphones" | "dressShoe" | "sneaker" | "dress" | "shirt" | "handbag"
  | "backpack" | "beauty" | "toy" | "home" | "book" | "snowflake" | "plug" | "car" | "watch"
  | "camera" | "ball" | "cart" | "grid";

const PATHS: Record<IconKey, ReactNode> = {
  phone: <><rect x="7" y="2.5" width="10" height="19" rx="2.2" /><path d="M11 18h2" /></>,
  laptop: <><rect x="4" y="5" width="16" height="11" rx="1.6" /><path d="M2 19.5h20" /></>,
  headphones: <><path d="M4 15v-3a8 8 0 0 1 16 0v3" /><rect x="3" y="14" width="4" height="6.5" rx="1.5" /><rect x="17" y="14" width="4" height="6.5" rx="1.5" /></>,
  dressShoe: <><path d="M3 17v-6.5l4.5 1.6c2.4.8 4.6.8 6.8.2l3.2 1.1c2 .7 3.5 2 3.5 3.6z" /><path d="M3 17h18" /></>,
  sneaker: <><path d="M3 17v-6l3-2.2 2.6 2.7h3.2l6.6 2.4c1.6.6 2.6 1.6 2.6 3.1z" /><path d="M3 17h18M10 12.6l1.4-1.4M13 13.6l1.4-1.4" /></>,
  dress: <><path d="M9.5 3h5l-1.2 4.2L18 20H6l4.7-12.8z" /><path d="M10.7 7.2h2.6" /></>,
  shirt: <path d="M8.5 4 4 7l2 4.2 2-1V20h8v-9.8l2 1L20 7l-4.5-3c-.6 1.5-1.9 2.4-3.5 2.4S9.1 5.5 8.5 4z" />,
  handbag: <><path d="M5 9h14l-1.2 11H6.2z" /><path d="M9 9V7a3 3 0 0 1 6 0v2" /></>,
  backpack: <><rect x="5" y="7" width="14" height="14" rx="3.2" /><path d="M9 7V5.5a3 3 0 0 1 6 0V7M9 14h6v3.5H9z" /></>,
  beauty: <><path d="M11 3l1.6 4.4L17 9l-4.4 1.6L11 15l-1.6-4.4L5 9l4.4-1.6z" /><path d="M18 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" /></>,
  toy: <><rect x="8" y="3.5" width="8" height="8" rx="1.3" /><rect x="3.5" y="12.5" width="8" height="8" rx="1.3" /><rect x="12.5" y="12.5" width="8" height="8" rx="1.3" /></>,
  home: <><path d="M3 11.2 12 4l9 7.2" /><path d="M5.5 9.5V20h13V9.5M10 20v-5.5h4V20" /></>,
  book: <><path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5z" /><path d="M5 20.5A2.5 2.5 0 0 1 7.5 18H19v3H7.5" /></>,
  snowflake: <path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.2 4.3 12 6l2.8-1.7M9.2 19.7 12 18l2.8 1.7" />,
  plug: <><path d="M9 3v5M15 3v5" /><path d="M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0z" /><path d="M12 17v4" /></>,
  car: <><path d="M3 16.5V12l2.3-5h13.4L21 12v4.5z" /><circle cx="7.5" cy="17" r="2" /><circle cx="16.5" cy="17" r="2" /></>,
  watch: <><circle cx="12" cy="12" r="5.2" /><path d="M9.2 7.6 9.8 3h4.4l.6 4.6M9.2 16.4l.6 4.6h4.4l.6-4.6M12 10v2.2l1.5 1.2" /></>,
  camera: <><path d="M4 8.5h3.2l1.8-3h6l1.8 3H20V19H4z" /><circle cx="12" cy="13.2" r="3.4" /></>,
  ball: <><circle cx="12" cy="12" r="9" /><path d="m12 7.5 4 2.9-1.5 4.7h-5L8 10.4zM12 7.5V3M16 10.4l4.2-1.4M14.5 15.1l2.6 3.6M9.5 15.1l-2.6 3.6M8 10.4 3.8 9" /></>,
  cart: <><path d="M3 4h2.2l2.3 11h10.4l2-8H6.2" /><circle cx="9.5" cy="19" r="1.4" /><circle cx="16.5" cy="19" r="1.4" /></>,
  grid: <><rect x="4" y="4" width="6.5" height="6.5" rx="1.3" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.3" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.3" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.3" /></>,
};

const ICON_RULES: [RegExp, IconKey][] = [
  [/điện thoại|máy tính bảng|tablet/i, "phone"],
  [/laptop|máy vi tính|máy tính/i, "laptop"],
  [/tai nghe|headphone|âm thanh|thiết bị số|phụ kiện số/i, "headphones"],
  [/giày.*nam|dép.*nam/i, "dressShoe"],
  [/giày|dép/i, "sneaker"],
  [/thời trang nữ/i, "dress"],
  [/thời trang nam/i, "shirt"],
  [/phụ kiện thời trang|túi xách/i, "handbag"],
  [/balo|vali/i, "backpack"],
  [/làm đẹp|sức khỏe/i, "beauty"],
  [/đồ chơi|mẹ.*bé/i, "toy"],
  [/nhà cửa|đời sống|nội thất/i, "home"],
  [/nhà sách|sách/i, "book"],
  [/điện lạnh/i, "snowflake"],
  [/gia dụng|điện tử/i, "plug"],
  [/ô tô|xe máy|xe đạp/i, "car"],
  [/đồng hồ|trang sức|watch/i, "watch"],
  [/máy ảnh|quay phim/i, "camera"],
  [/thể thao|dã ngoại/i, "ball"],
  [/bách hóa|siêu thị/i, "cart"],
];

function iconFor(name: string): IconKey {
  return ICON_RULES.find(([re]) => re.test(name))?.[1] ?? "grid";
}

function CategoryIcon({ icon }: { icon: IconKey }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
    >
      {PATHS[icon]}
    </svg>
  );
}

export default function CategoryStrip({
  categories,
  activeId,
  onSelect,
  compact,
}: {
  categories: CategoryNode[];
  activeId?: number;
  onSelect: (node: CategoryNode | null) => void;
  compact?: boolean;
}) {
  return (
    <div className={`category-strip ${compact ? "compact" : ""}`}>
      {categories.map((c) => (
        <button key={c.id} type="button" className={activeId === c.id ? "active" : ""} onClick={() => onSelect(c)}>
          <i className="category-icon" aria-hidden="true"><CategoryIcon icon={iconFor(c.name)} /></i>
          <span>{c.name}</span>
        </button>
      ))}
      <button type="button" onClick={() => onSelect(null)}>
        <i className="category-icon" aria-hidden="true"><CategoryIcon icon="grid" /></i>
        <span>Xem tất cả</span>
      </button>
    </div>
  );
}
