import type { ReactNode } from "react";
import { ProductThumb, vnd } from "../shared";
import type { Product } from "../../types";

interface CompareRow {
  label: string;
  render: (p: Product) => ReactNode;
  score?: (product: Product) => number | null;
  preference?: "min" | "max";
}

const ROWS: CompareRow[] = [
  { label: "Sàn", render: (p) => p.platform },
  { label: "Cửa hàng", render: (p) => p.shopName ?? "—" },
  {
    label: "Giá hiện tại",
    render: (p) => vnd(p.price),
    score: (product) => product.price,
    preference: "min",
  },
  { label: "Giá gốc", render: (p) => (p.originalPrice !== null ? vnd(p.originalPrice) : "—") },
  {
    label: "Giảm giá",
    render: (p) => (p.discountPercent !== null && p.discountPercent > 0 ? `-${p.discountPercent}%` : "Không"),
    score: (product) => product.discountPercent !== null && product.discountPercent > 0 ? product.discountPercent : null,
    preference: "max",
  },
  {
    label: "Đánh giá",
    render: (p) => (p.rating !== null ? `${p.rating} ★` : "Chưa có"),
    score: (product) => product.rating,
    preference: "max",
  },
  { label: "Đã bán", render: (p) => (p.soldCount !== null ? p.soldCount.toLocaleString("vi-VN") : "Chưa rõ") },
  { label: "Xuất xứ", render: (p) => p.origin ?? "—" },
];

export function CompareTable({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <section className="table-card compare-table">
      <table>
        <caption>So sánh chi tiết sản phẩm</caption>
        <thead>
          <tr>
            <th scope="col">Tiêu chí</th>
            {products.map((p) => (
              <th scope="col" key={p.id}>
                <div className="compare-table-head">
                  <ProductThumb imageUrl={p.imageUrl} platform={p.platform} seed={p.id} />
                  <span>{p.name}</span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => {
            const scores = row.score ? products.map(row.score).filter((score): score is number => score !== null) : [];
            const bestScore = scores.length === 0 ? null : row.preference === "min" ? Math.min(...scores) : Math.max(...scores);
            return (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                {products.map((p) => {
                  const isBest = bestScore !== null && row.score?.(p) === bestScore;
                  return <td key={p.id} className={isBest ? "best" : ""} data-best={isBest || undefined}>{row.render(p)}</td>;
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
