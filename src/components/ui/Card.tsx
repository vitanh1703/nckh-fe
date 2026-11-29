import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: "sm" | "md" | "lg";
}

export default function Card({ padding = "md", className = "", ...props }: CardProps) {
  return <div {...props} className={`ui-card ui-card--${padding} ${className}`.trim()} />;
}
