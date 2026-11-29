// Quy tac SDT / email / mat khau / OTP dung chung cho cac man dang nhap, dang ky, quen,
// dat lai va doi mat khau - giong CredentialRules.java ben backend de inline msg khop
// voi thong bao loi API.

export const PHONE_MAX = 50;
export const EMAIL_MAX = 255;
export const PASSWORD_MAX = 50;
export const PASSWORD_MIN = 8;
export const OTP_LENGTH = 6;

export const MSG_REQUIRED = "Vui lòng không để trống thông tin này.";
export const MSG_PASSWORD_MIN = "Mật khẩu phải có ít nhất 8 ký tự.";
export const MSG_PASSWORD_STRENGTH =
  "Mật khẩu phải có ít nhất: 1 chữ cái viết hoa (A–Z), 1 chữ cái viết thường (a–z), 1 chữ số (0–9), 1 ký tự đặc biệt (!,@,#,$,%,^,&,*,(,),_,+,-,=,?...)";
export const MSG_PASSWORD_MISMATCH = "Mật khẩu không trùng khớp.";
export const MSG_OTP = "Vui lòng nhập đúng 6 số của mã OTP.";

// O SDT chi cho go cac ky tu + - _ 0-9 (loc ngay khi nhap, khong cho ky tu khac vao o).
export function sanitizePhone(value: string): string {
  return value.replace(/[^+\-_0-9]/g, "").slice(0, PHONE_MAX);
}

export function sanitizeOtp(value: string): string {
  return value.replace(/\D/g, "").slice(0, OTP_LENGTH);
}

export function phoneError(value: string): string | null {
  if (!value.trim()) return "Vui lòng nhập số điện thoại.";
  const normalized = value.trim().replace(/[-_]/g, "");
  return /^\+?\d{9,15}$/.test(normalized) ? null : "Số điện thoại không hợp lệ.";
}

export function emailError(value: string): string | null {
  if (!value.trim()) return "Vui lòng nhập email.";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? null : "Email không đúng định dạng (vd: abc@example.com).";
}

export function newPasswordError(value: string): string | null {
  if (!value) return MSG_REQUIRED;
  if (value.length < PASSWORD_MIN) return MSG_PASSWORD_MIN;
  const ok = /[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value) && /[^A-Za-z0-9\s]/.test(value);
  return ok ? null : MSG_PASSWORD_STRENGTH;
}

export function confirmPasswordError(password: string, confirm: string): string | null {
  if (!confirm) return MSG_REQUIRED;
  return password === confirm ? null : MSG_PASSWORD_MISMATCH;
}
