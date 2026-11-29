import type { ButtonHTMLAttributes } from "react";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

export default function Chip({ selected = false, className = "", type = "button", ...props }: ChipProps) {
  return <button {...props} type={type} className={`ui-chip ${className}`.trim()} aria-pressed={selected} />;
}
