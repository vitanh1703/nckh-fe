import { useMemo, useState } from "react";
import { vnd } from "../shared";
import type { PricePoint } from "../../types";
import Chip from "../ui/Chip";

const RANGE_OPTIONS: [label: string, days: number][] = [
  ["30 ngày", 30],
  ["90 ngày", 90],
  ["1 năm", 365],
];

const CHART_LEFT = 82;
const CHART_RIGHT = 658;
const CHART_TOP = 52;
const CHART_BOTTOM = 364;
const GRID_ROWS = 6;

export default function PriceChart({ points }: { points: PricePoint[] }) {
  const [rangeIndex, setRangeIndex] = useState(0);
  const days = RANGE_OPTIONS[rangeIndex][1];

  const filtered = useMemo(() => {
    const sorted = [...points].sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime());
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    const inRange = sorted.filter((p) => new Date(p.recordedAt).getTime() >= cutoff);
    // Neu khoang thoi gian chon qua ngan so voi du lieu that dang co, van uu tien
    // hien toan bo lich su thay vi hien khung rong - tranh cam giac "mat du lieu".
    return inRange.length >= 2 ? inRange : sorted;
  }, [points, days]);

  if (filtered.length < 2) {
    return (
      <section className="chart-card price-history-card">
        <div className="price-history-head">
          <h3>Lịch sử giá</h3>
        </div>
        <p className="price-history-unit price-history-empty">
          Chưa đủ dữ liệu lịch sử giá cho sản phẩm này.
        </p>
      </section>
    );
  }

  const prices = filtered.map((p) => p.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const pad = Math.max((maxPrice - minPrice) * 0.12, 1);
  const scaleMin = Math.max(0, minPrice - pad);
  const scaleMax = maxPrice + pad;
  const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
  const lastPrice = prices[prices.length - 1];
  const pctVsAvg = ((lastPrice - avgPrice) / avgPrice) * 100;
  const rangeLabel = RANGE_OPTIONS[rangeIndex][0];

  const xFor = (i: number) => CHART_LEFT + (i / (filtered.length - 1)) * (CHART_RIGHT - CHART_LEFT);
  const yFor = (price: number) => CHART_BOTTOM - ((price - scaleMin) / (scaleMax - scaleMin)) * (CHART_BOTTOM - CHART_TOP);

  const pricePoints = filtered.map((p, i) => `${xFor(i)},${yFor(p.price)}`).join(" ");
  const avgY = yFor(avgPrice);
  const averagePoints = `${CHART_LEFT},${avgY} ${CHART_RIGHT},${avgY}`;

  const gridLines = Array.from({ length: GRID_ROWS + 1 }, (_, i) => CHART_TOP + (i / GRID_ROWS) * (CHART_BOTTOM - CHART_TOP));
  const yLabels = gridLines.map((y) => scaleMax - ((y - CHART_TOP) / (CHART_BOTTOM - CHART_TOP)) * (scaleMax - scaleMin));

  const labelCount = Math.min(8, filtered.length);
  const xLabelIndexes = Array.from(new Set(
    Array.from({ length: labelCount }, (_, i) => Math.round((i / (labelCount - 1)) * (filtered.length - 1))),
  ));

  const lastX = xFor(filtered.length - 1);
  const lastY = yFor(lastPrice);
  const tooltipX = Math.min(Math.max(lastX - 43, CHART_LEFT), CHART_RIGHT - 86);
  const tooltipY = Math.max(lastY - 54, 6);

  return (
    <section className="chart-card price-history-card">
      <div className="price-history-head">
        <h3>Lịch sử giá</h3>
        <div className="price-history-tabs" aria-label="Khoảng thời gian">
          {RANGE_OPTIONS.map(([label], i) => (
            <Chip key={label} selected={i === rangeIndex} onClick={() => setRangeIndex(i)}>
              {label}
            </Chip>
          ))}
        </div>
      </div>

      <div className="price-history-signals">
        <article>
          <span aria-hidden="true">{pctVsAvg <= 0 ? "⌄" : "⌃"}</span>
          <div>
            <b>{pctVsAvg <= 0 ? "Thấp hơn trung bình" : "Cao hơn trung bình"}</b>
            <p>
              Hiện tại {pctVsAvg <= 0 ? "thấp hơn" : "cao hơn"} <strong>{Math.abs(pctVsAvg).toFixed(1)}%</strong> so với giá trung
              bình {rangeLabel} qua
            </p>
          </div>
        </article>
      </div>

      <div className="price-history-chart">
        <svg viewBox="0 0 700 420" role="img" aria-label="Biểu đồ lịch sử giá">
          <g className="chart-grid">
            {gridLines.map((y) => (
              <line key={y} x1={CHART_LEFT} y1={y} x2={CHART_RIGHT} y2={y} />
            ))}
          </g>
          <g className="chart-axis">
            <line x1={CHART_LEFT} y1={CHART_TOP} x2={CHART_LEFT} y2={CHART_BOTTOM} />
            <line x1={CHART_LEFT} y1={CHART_BOTTOM} x2={CHART_RIGHT} y2={CHART_BOTTOM} />
          </g>
          <g className="chart-labels y-labels">
            {gridLines.map((y, i) => (
              <text key={y} x={8} y={y + 4}>
                {vnd(Math.round(yLabels[i] / 1000) * 1000)}
              </text>
            ))}
          </g>
          <g className="chart-labels x-labels">
            {xLabelIndexes.map((idx) => (
              <text key={idx} x={Math.max(xFor(idx) - 18, 0)} y={392}>
                {new Date(filtered[idx].recordedAt).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" })}
              </text>
            ))}
          </g>
          <polyline className="chart-line average" points={averagePoints} />
          <polyline className="chart-line product" points={pricePoints} />
          <circle className="chart-point product" cx={lastX} cy={lastY} r={8} />
          <circle className="chart-point average" cx={CHART_RIGHT} cy={avgY} r={8} />
          <g className="chart-tooltip">
            <rect x={tooltipX} y={tooltipY} width={86} height={34} rx={9} />
            <path d={`M${tooltipX + 34} ${tooltipY + 34} L${tooltipX + 43} ${Math.min(tooltipY + 46, lastY - 8)} L${tooltipX + 52} ${tooltipY + 34}`} />
            <text x={tooltipX + 12} y={tooltipY + 22}>
              {vnd(lastPrice)}
            </text>
          </g>
        </svg>
      </div>

      <div className="price-history-legend">
        <span>
          <i className="product" />
          Giá sản phẩm
        </span>
        <span>
          <i className="average" />
          Giá trung bình {rangeLabel} qua
        </span>
      </div>
      <p className="price-history-unit">Đơn vị: đồng (đ)</p>
    </section>
  );
}
