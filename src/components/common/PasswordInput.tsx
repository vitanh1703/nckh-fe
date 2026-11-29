import { useState } from "react";
import type { ComponentProps } from "react";
import { Input } from "../ui";
import { PASSWORD_MAX } from "../../lib/credentials";

type PasswordInputProps = Omit<ComponentProps<typeof Input>, "type" | "trailing" | "maxLength">;

// O mat khau: tu an ky tu, nut con mat xem/an, chan nhap qua PASSWORD_MAX ky tu.
export default function PasswordInput(props: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      maxLength={PASSWORD_MAX}
      trailing={
        <button
          type="button"
          className="ui-field__icon-btn"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        >
          {visible ? "🙈" : "👁"}
        </button>
      }
    />
  );
}
