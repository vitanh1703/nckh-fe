import { useState } from "react";
import type { FormEvent } from "react";
import { api } from "../lib/api";
import type { AuthUser } from "../lib/auth";
import { MSG_REQUIRED, confirmPasswordError, newPasswordError } from "../lib/credentials";
import { Button, Card } from "../components/ui";
import PasswordInput from "../components/common/PasswordInput";
import { useAppStore } from "../stores/appStore";
import type { NavFn } from "../types";

type Field = "currentPassword" | "newPassword" | "confirmPassword";

// Backend tra dung chuoi nay khi sai mat khau hien tai -> hien inline thay vi toast.
const MSG_CURRENT_WRONG = "Mật khẩu hiện tại không chính xác.";
const MSG_SAME_AS_CURRENT = "Mật khẩu mới không được trùng với mật khẩu hiện tại.";

export default function ChangePasswordPage({ nav, authUser }: { nav: NavFn; authUser: AuthUser }) {
  const showToast = useAppStore((state) => state.showToast);
  const [values, setValues] = useState<Record<Field, string>>({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [loading, setLoading] = useState(false);

  const update = (field: Field, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Partial<Record<Field, string>> = {
      currentPassword: values.currentPassword ? undefined : MSG_REQUIRED,
      newPassword: newPasswordError(values.newPassword) ?? undefined,
      confirmPassword: confirmPasswordError(values.newPassword, values.confirmPassword) ?? undefined,
    };
    if (!next.newPassword && values.currentPassword && values.newPassword === values.currentPassword) {
      next.newPassword = MSG_SAME_AS_CURRENT;
    }
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setLoading(true);
    try {
      const res = await api.changePassword(authUser.token, values.currentPassword, values.newPassword, values.confirmPassword);
      showToast(res.message, "success");
      // "Man dau tien trong menu" - moi vai tro deu bat dau tu trang chu.
      nav("home");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Đã xảy ra lỗi, vui lòng thử lại.";
      if (message.startsWith(MSG_CURRENT_WRONG.slice(0, -1))) setErrors({ currentPassword: MSG_CURRENT_WRONG });
      else if (message.startsWith(MSG_SAME_AS_CURRENT.slice(0, -1))) setErrors({ newPassword: MSG_SAME_AS_CURRENT });
      else showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="screen">
      <section className="page-intro">
        <h2>Đổi mật khẩu</h2>
        <p>Sau khi đổi, các thiết bị khác đang đăng nhập tài khoản này sẽ bị đăng xuất.</p>
      </section>

      <Card className="settings-block change-password">
        <form onSubmit={submit} noValidate>
          <PasswordInput
            label="Mật khẩu hiện tại"
            autoComplete="current-password"
            value={values.currentPassword}
            error={errors.currentPassword}
            onChange={(e) => update("currentPassword", e.target.value)}
          />
          <PasswordInput
            label="Mật khẩu mới"
            autoComplete="new-password"
            hint={errors.newPassword ? undefined : "8–50 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt."}
            value={values.newPassword}
            error={errors.newPassword}
            onChange={(e) => update("newPassword", e.target.value)}
          />
          <PasswordInput
            label="Xác nhận mật khẩu mới"
            autoComplete="new-password"
            value={values.confirmPassword}
            error={errors.confirmPassword}
            onChange={(e) => update("confirmPassword", e.target.value)}
          />
          <Button type="submit" loading={loading}>
            Đổi mật khẩu
          </Button>
        </form>
      </Card>
    </main>
  );
}
