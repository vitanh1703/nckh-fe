import { forwardRef, useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
  trailing?: ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, trailing, id, className = "", ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedBy = [hint ? `${inputId}-hint` : "", error ? `${inputId}-error` : ""].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`ui-field ${error ? "ui-field--error" : ""}`.trim()}>
      <label className="ui-field__label" htmlFor={inputId}>{label}</label>
      <div className={`ui-field__control-wrap ${trailing ? "ui-field__control-wrap--with-trailing" : ""}`.trim()}>
        <input
          {...props}
          ref={ref}
          id={inputId}
          className={`ui-field__control ${className}`.trim()}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
        {trailing && <span className="ui-field__trailing">{trailing}</span>}
      </div>
      {hint && <p className="ui-field__hint" id={`${inputId}-hint`}>{hint}</p>}
      {error && <p className="ui-field__error" id={`${inputId}-error`}>{error}</p>}
    </div>
  );
});

export default Input;
