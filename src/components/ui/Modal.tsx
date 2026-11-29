import { useEffect, useId } from "react";
import type { ReactNode } from "react";
import IconButton from "./IconButton";

interface ModalProps {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
}

export default function Modal({ open, title, children, onClose }: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div className="ui-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="ui-modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <header className="ui-modal__header">
          <h2 id={titleId}>{title}</h2>
          <IconButton label="Đóng" onClick={onClose}>×</IconButton>
        </header>
        <div className="ui-modal__body">{children}</div>
      </section>
    </div>
  );
}
