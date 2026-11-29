import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useLocation } from "react-router-dom";
import * as auth from "../lib/auth";
import type { AuthUser } from "../lib/auth";
import { api } from "../lib/api";
import {
  EMAIL_MAX,
  OTP_LENGTH,
  MSG_OTP,
  confirmPasswordError,
  emailError,
  newPasswordError,
  phoneError,
  sanitizeOtp,
  sanitizePhone,
} from "../lib/credentials";
import { Button, Input } from "../components/ui";
import PasswordInput from "../components/common/PasswordInput";
import { useAppStore } from "../stores/appStore";
import type { NavFn } from "../types";

// login -> (forgot -> otp -> reset) -> login; register la man rieng.
type Mode = "login" | "register" | "forgot" | "otp" | "reset";
type FieldErrors = Partial<Record<string, string>>;

const RESEND_COOLDOWN_SECONDS = 60;

interface GoogleCredentialResponse {
  credential: string;
}

// Google Identity Services gan object nay vao window sau khi script tai xong -
// khai bao rieng, khong dung @types/google.accounts vi du an khong cai them thu vien Google.
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: GoogleCredentialResponse) => void;
          }) => void;
          renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
        };
      };
    };
  }
}

let googleScriptPromise: Promise<void> | null = null;

function loadGoogleScript(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (googleScriptPromise) return googleScriptPromise;
  googleScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Không tải được Google Sign-In"));
    document.head.appendChild(script);
  });
  return googleScriptPromise;
}

function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : "Đã xảy ra lỗi, vui lòng thử lại.";
}

function hasErrors(errors: FieldErrors): boolean {
  return Object.values(errors).some(Boolean);
}

// Man dang nhap khong co tieu de phu - logo Cost da du.
const TITLES: Partial<Record<Mode, string>> = {
  register: "Tạo tài khoản mới",
  forgot: "Quên mật khẩu",
  otp: "Nhập mã OTP",
  reset: "Cài đặt lại mật khẩu",
};

export default function LoginPage({ nav, onSuccess }: { nav: NavFn; onSuccess: (user: AuthUser) => void }) {
  const location = useLocation();
  // /reset-password mo thang man Quen mat khau (giu duong dan cu cho link da chia se).
  const isResetRoute = location.pathname === "/reset-password";
  const showToast = useAppStore((state) => state.showToast);

  const [mode, setMode] = useState<Mode>(isResetRoute ? "forgot" : "login");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [resendIn, setResendIn] = useState(0);
  const [loading, setLoading] = useState(false);
  const googleButtonRef = useRef<HTMLDivElement>(null);
  // undefined = dang hoi backend, null = backend chua cau hinh Google
  const [googleClientId, setGoogleClientId] = useState<string | null | undefined>(undefined);
  // Tach rieng "backend khong phan hoi" voi "chua cau hinh" - truoc day ca 2 deu bao
  // "chua cau hinh", de nham la thieu Client ID trong khi thuc ra backend chua chay.
  const [googleConfigFailed, setGoogleConfigFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .getAuthConfig()
      .then((config) => {
        if (!cancelled) setGoogleClientId(config.googleClientId);
      })
      .catch(() => {
        // Backend khong phan hoi -> an nut Google, khong chan dang nhap bang mat khau.
        if (!cancelled) {
          setGoogleClientId(null);
          setGoogleConfigFailed(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setMode(isResetRoute ? "forgot" : "login");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isResetRoute]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  const switchMode = (next: Mode) => {
    setErrors({});
    setMode(next);
  };

  const backToLogin = () => {
    setOtp("");
    setResetToken(null);
    setNewPassword("");
    setConfirmNewPassword("");
    // Tren /login chi doi state (nav("login") khong doi URL nen se khong co gi xay ra);
    // tren /reset-password moi can dieu huong that ve /login.
    if (isResetRoute) nav("login");
    else switchMode("login");
  };

  const clearError = (field: string) => setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

  useEffect(() => {
    if (mode !== "login" || !googleClientId || !googleButtonRef.current) return;
    let cancelled = false;
    loadGoogleScript()
      .then(() => {
        if (cancelled || !window.google || !googleButtonRef.current) return;
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: (response) => {
            setLoading(true);
            auth
              .loginWithGoogle(response.credential)
              .then((user) => {
                onSuccess(user);
                nav("home");
              })
              .catch((err: unknown) => showToast(messageOf(err), "error"))
              .finally(() => setLoading(false));
          },
        });
        window.google.accounts.id.renderButton(googleButtonRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "signin_with",
          logo_alignment: "left",
          locale: "vi",
          width: 344,
        });
      })
      .catch(() => {
        // Bo qua neu khong tai duoc script Google - nut se khong hien, khong chan luong dang nhap thuong.
      });
    return () => {
      cancelled = true;
    };
  }, [mode, googleClientId, onSuccess, nav, showToast]);

  const run = async (action: () => Promise<void>) => {
    setLoading(true);
    try {
      await action();
    } catch (err) {
      showToast(messageOf(err), "error");
    } finally {
      setLoading(false);
    }
  };

  const submitLogin = (e: FormEvent) => {
    e.preventDefault();
    const next: FieldErrors = {
      identifier: identifier.trim() ? undefined : "Vui lòng nhập số điện thoại hoặc email.",
      password: password ? undefined : "Vui lòng nhập mật khẩu.",
    };
    setErrors(next);
    if (hasErrors(next)) return;
    void run(async () => {
      const user = await auth.login(identifier.trim(), password);
      onSuccess(user);
      nav("home");
    });
  };

  const submitRegister = (e: FormEvent) => {
    e.preventDefault();
    const next: FieldErrors = {
      email: emailError(email) ?? undefined,
      phone: phoneError(phone) ?? undefined,
      password: newPasswordError(password) ?? undefined,
      confirmPassword: confirmPasswordError(password, confirmPassword) ?? undefined,
    };
    setErrors(next);
    if (hasErrors(next)) return;
    void run(async () => {
      const user = await auth.register(email.trim(), phone.trim(), password);
      onSuccess(user);
      showToast("Đăng ký tài khoản thành công.", "success");
      nav("home");
    });
  };

  const sendOtp = async (isResend: boolean) => {
    const res = await api.forgotPassword(phone.trim(), email.trim());
    setOtp("");
    setErrors({});
    setMode("otp");
    setResendIn(RESEND_COOLDOWN_SECONDS);
    showToast(isResend ? "Gửi lại mã OTP thành công. Vui lòng kiểm tra email." : res.message, "success");
  };

  const submitForgot = (e: FormEvent) => {
    e.preventDefault();
    const next: FieldErrors = {
      phone: phoneError(phone) ?? undefined,
      email: emailError(email) ?? undefined,
    };
    setErrors(next);
    if (hasErrors(next)) return;
    void run(() => sendOtp(false));
  };

  const resendOtp = () => {
    if (resendIn > 0 || loading) return;
    void run(() => sendOtp(true));
  };

  const submitOtp = (e: FormEvent) => {
    e.preventDefault();
    if (otp.length !== OTP_LENGTH) {
      setErrors({ otp: MSG_OTP });
      return;
    }
    setErrors({});
    void run(async () => {
      const res = await api.verifyOtp(phone.trim(), email.trim(), otp);
      setResetToken(res.resetToken);
      setNewPassword("");
      setConfirmNewPassword("");
      setMode("reset");
      showToast("Xác thực mã OTP thành công.", "success");
    });
  };

  const submitReset = (e: FormEvent) => {
    e.preventDefault();
    const next: FieldErrors = {
      newPassword: newPasswordError(newPassword) ?? undefined,
      confirmNewPassword: confirmPasswordError(newPassword, confirmNewPassword) ?? undefined,
    };
    setErrors(next);
    if (hasErrors(next) || !resetToken) return;
    void run(async () => {
      const res = await api.resetPassword(resetToken, newPassword, confirmNewPassword);
      showToast(res.message, "success");
      setPassword("");
      setIdentifier(phone.trim());
      backToLogin();
    });
  };

  return (
    <div className="auth-page">
      <div className="auth-page__backdrop" aria-hidden="true" />

      <div className="auth-card">
        <div className="auth-content">
        <div className="auth-card__logo">
          <span className="auth-card__mark" aria-hidden="true">C</span>
          <b>Cost</b>
        </div>
        {TITLES[mode] && <p className="auth-card__subtitle">{TITLES[mode]}</p>}

        {mode === "login" && (
          <form onSubmit={submitLogin} noValidate>
            <Input
              label="Số điện thoại hoặc email"
              autoComplete="username"
              maxLength={EMAIL_MAX}
              value={identifier}
              error={errors.identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                clearError("identifier");
              }}
              placeholder="Nhập số điện thoại hoặc email"
            />
            <PasswordInput
              label="Mật khẩu"
              autoComplete="current-password"
              value={password}
              error={errors.password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearError("password");
              }}
              placeholder="Nhập mật khẩu"
            />
            <button type="button" className="auth-card__forgot" onClick={() => switchMode("forgot")}>
              Quên mật khẩu?
            </button>
            <Button type="submit" fullWidth loading={loading}>
              Đăng nhập
            </Button>
          </form>
        )}

        {mode === "register" && (
          <form onSubmit={submitRegister} noValidate>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              maxLength={EMAIL_MAX}
              value={email}
              error={errors.email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearError("email");
              }}
              placeholder="abc@example.com"
            />
            <Input
              label="Số điện thoại"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              value={phone}
              error={errors.phone}
              onChange={(e) => {
                setPhone(sanitizePhone(e.target.value));
                clearError("phone");
              }}
              placeholder="Nhập số điện thoại"
            />
            <PasswordInput
              label="Mật khẩu"
              autoComplete="new-password"
              hint={errors.password ? undefined : "8–50 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt."}
              value={password}
              error={errors.password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearError("password");
              }}
            />
            <PasswordInput
              label="Nhập lại mật khẩu"
              autoComplete="new-password"
              value={confirmPassword}
              error={errors.confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearError("confirmPassword");
              }}
            />
            <Button type="submit" fullWidth loading={loading}>
              Đăng ký
            </Button>
          </form>
        )}

        {mode === "forgot" && (
          <form onSubmit={submitForgot} noValidate>
            <p className="auth-card__hint">
              Nhập số điện thoại và email đã đăng ký, chúng tôi sẽ gửi mã OTP gồm 6 chữ số tới email của bạn.
            </p>
            <Input
              label="Số điện thoại"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              value={phone}
              error={errors.phone}
              onChange={(e) => {
                setPhone(sanitizePhone(e.target.value));
                clearError("phone");
              }}
              placeholder="Nhập số điện thoại"
            />
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              maxLength={EMAIL_MAX}
              value={email}
              error={errors.email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearError("email");
              }}
              placeholder="abc@example.com"
            />
            <Button type="submit" fullWidth loading={loading}>
              Gửi mã OTP
            </Button>
          </form>
        )}

        {mode === "otp" && (
          <form onSubmit={submitOtp} noValidate>
            <p className="auth-card__hint">
              Nhập mã OTP gồm 6 chữ số đã gửi tới <b>{email.trim()}</b>. Mã có hiệu lực trong 5 phút.
            </p>
            <Input
              label="Mã OTP"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={OTP_LENGTH}
              placeholder="______"
              className="auth-otp-input"
              value={otp}
              error={errors.otp}
              onChange={(e) => {
                setOtp(sanitizeOtp(e.target.value));
                clearError("otp");
              }}
            />
            <Button type="submit" fullWidth loading={loading}>
              Xác thực
            </Button>
            <button
              type="button"
              className="auth-card__forgot auth-card__resend"
              onClick={resendOtp}
              disabled={resendIn > 0 || loading}
            >
              {resendIn > 0 ? `Gửi lại mã sau ${resendIn}s` : "Gửi lại"}
            </button>
          </form>
        )}

        {mode === "reset" && (
          <form onSubmit={submitReset} noValidate>
            <PasswordInput
              label="Mật khẩu mới"
              autoComplete="new-password"
              hint={errors.newPassword ? undefined : "8–50 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt."}
              value={newPassword}
              error={errors.newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                clearError("newPassword");
              }}
            />
            <PasswordInput
              label="Xác nhận mật khẩu mới"
              autoComplete="new-password"
              value={confirmNewPassword}
              error={errors.confirmNewPassword}
              onChange={(e) => {
                setConfirmNewPassword(e.target.value);
                clearError("confirmNewPassword");
              }}
            />
            <Button type="submit" fullWidth loading={loading}>
              Đặt lại mật khẩu
            </Button>
          </form>
        )}

        {mode === "login" && (
          <>
            <div className="auth-divider"><span>Hoặc</span></div>
            {googleClientId ? (
              <div className="auth-google-btn" ref={googleButtonRef} />
            ) : googleClientId === null ? (
              <p className="auth-card__hint">
                {googleConfigFailed
                  ? "Không kết nối được máy chủ nên chưa thể đăng nhập bằng Google."
                  : "Đăng nhập bằng Google chưa được cấu hình cho môi trường này."}
              </p>
            ) : null}
          </>
        )}

        {(mode === "login" || mode === "register") && (
          <Button variant="link" className="auth-switch" onClick={() => switchMode(mode === "login" ? "register" : "login")}>
            {mode === "login" ? "Chưa có tài khoản? Đăng ký" : "Đã có tài khoản? Đăng nhập"}
          </Button>
        )}

        {(mode === "forgot" || mode === "otp" || mode === "reset") && (
          <Button variant="link" className="auth-switch" onClick={backToLogin}>
            Quay lại đăng nhập
          </Button>
        )}

        <p className="auth-card__legal">
          Bằng việc đăng nhập, bạn đồng ý với{" "}
          <button type="button" className="auth-card__legal-link" onClick={() => nav("terms")}>
            Điều khoản sử dụng
          </button>{" "}
          và{" "}
          <button type="button" className="auth-card__legal-link" onClick={() => nav("privacy")}>
            Chính sách bảo mật
          </button>
          .
        </p>
        <p className="auth-card__copyright">© 2026 Cost</p>
        </div>
      </div>
    </div>
  );
}
