export function StatsMini({ items }: { items: [value: string, label: string][] }) {
  return (
    <div className="stats-mini">
      {items.map(([value, label]) => (
        <span key={label}>
          <b>{value}</b>
          {label}
        </span>
      ))}
    </div>
  );
}
