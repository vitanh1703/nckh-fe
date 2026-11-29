import type { ButtonHTMLAttributes, ReactNode } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  children: ReactNode;
}

export default function IconButton({ label, className = "", children, type = "button", ...props }: IconButtonProps) {
  return (
    <button {...props} type={type} className={`ui-icon-button ${className}`.trim()} aria-label={label}>
      {children}
    </button>
  );
}
