import { api } from "./api";

const TOKEN_KEY = "authUser";

export interface AuthUser {
  token: string;
  userId: string;
  email: string;
  phone?: string | null;
  role: string;
}

export function getStoredAuth(): AuthUser | null {
  // localStorage co the khong ton tai (SSR/test) hoac bi chan (che do rieng tu) -
  // store khoi tao tu ham nay ngay khi import nen khong duoc nem loi.
  try {
    const raw = localStorage.getItem(TOKEN_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function storeAuth(auth: AuthUser): void {
  localStorage.setItem(TOKEN_KEY, JSON.stringify(auth));
}

// Cap nhat thong tin tai khoan (vd SDT vua bo sung, role moi tu /me) ma giu nguyen token.
export function updateStoredAuth(changes: Partial<Omit<AuthUser, "token">>): AuthUser | null {
  const current = getStoredAuth();
  if (!current) return null;
  const next = { ...current, ...changes };
  storeAuth(next);
  return next;
}

export function clearAuth(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export async function register(email: string, phone: string, password: string): Promise<AuthUser> {
  const res = await api.register(email, phone, password);
  storeAuth(res);
  return res;
}

// identifier: so dien thoai hoac email
export async function login(identifier: string, password: string): Promise<AuthUser> {
  const res = await api.login(identifier, password);
  storeAuth(res);
  return res;
}

export async function loginWithGoogle(idToken: string): Promise<AuthUser> {
  const res = await api.loginWithGoogle(idToken);
  storeAuth(res);
  return res;
}

export async function logout(): Promise<void> {
  const auth = getStoredAuth();
  // Van xoa token local ngay ca khi goi API logout that bai (vd mat mang) - khong de
  // nguoi dung bi ket lai trang thai "da dang nhap" tren chinh trinh duyet cua ho.
  if (auth) {
    await api.logout(auth.token).catch(() => {});
  }
  clearAuth();
}
