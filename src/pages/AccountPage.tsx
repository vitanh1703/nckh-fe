import { useState } from "react";
import type { FormEvent } from "react";
import { api } from "../lib/api";
import { updateStoredAuth } from "../lib/auth";
import type { AuthUser } from "../lib/auth";
import { phoneError, sanitizePhone } from "../lib/credentials";
import { Button, Card, Input } from "../components/ui";
import { useAppStore } from "../stores/appStore";

// Thong tin tai khoan: hien email, cho bo sung/doi SDT. Tai khoan tao qua Google khong
// co SDT nen khong dang nhap bang SDT va khong dung duoc Quen mat khau (can SDT + email).
export default function AccountPage({ authUser }: { authUser: AuthUser }) {
  const setAuthUser = useAppStore((state) => state.setAuthUser);
  const showToast = useAppStore((state) => state.showToast);
  const [phone, setPhone] = useState(authUser.phone ?? "");
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const invalid = phoneError(phone);
    if (invalid) {
      setError(invalid);
      return;
    }
    setLoading(true);
    try {
      const me = await api.updatePhone(authUser.token, phone.trim());
      const updated = updateStoredAuth({ phone: me.phone ?? null });
      if (updated) setAuthUser(updated);
      setPhone(me.phone ?? "");
      showToast("Cập nhật số điện thoại thành công.", "success");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Đã xảy ra lỗi, vui lòng thử lại.";
      if (message.startsWith("Số điện thoại")) setError(message);
      else showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="screen">
      <section className="page-intro">
        <h2>Thông tin tài khoản</h2>
        {!authUser.phone && (
          <p>Bổ sung số điện thoại để đăng nhập bằng số điện thoại và dùng được chức năng Quên mật khẩu.</p>
        )}
      </section>

      <Card className="settings-block change-password">
        <form onSubmit={submit} noValidate>
          <Input label="Email" value={authUser.email} readOnly disabled />
          <Input
            label="Số điện thoại"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="Nhập số điện thoại"
            value={phone}
            error={error}
            onChange={(e) => {
              setPhone(sanitizePhone(e.target.value));
              setError(undefined);
            }}
          />
          <Button type="submit" loading={loading}>
            Lưu
          </Button>
        </form>
      </Card>
    </main>
  );
}
