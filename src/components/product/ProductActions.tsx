import Button from "../ui/Button";

export default function ProductActions({ onNavigate, onCompare }: { onNavigate: () => void; onCompare?: () => void }) {
  return (
    <div className="product-actions">
      <Button size="sm" onClick={(event) => { event.stopPropagation(); onNavigate(); }}>
        Xem chi tiết
      </Button>
      {onCompare && (
        <Button variant="secondary" size="sm" onClick={(event) => { event.stopPropagation(); onCompare(); }}>
          So sánh
        </Button>
      )}
    </div>
  );
}
