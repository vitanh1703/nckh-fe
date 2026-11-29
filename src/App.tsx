import { lazy, Suspense, useEffect, useState } from "react";
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import ChatWidget from "./components/ChatWidget";
import Toast from "./components/common/Toast";
import HomePage from "./pages/HomePage";
import { getAnonymousUserId } from "./lib/userId";
import { clearAuth, logout as logoutAuth, updateStoredAuth } from "./lib/auth";
import type { AuthUser } from "./lib/auth";
import { api, SESSION_EXPIRED_EVENT } from "./lib/api";
import type { NavFn, NavParams, PageId, PriceAlert } from "./types";
import { PAGE_IDS } from "./types";
import { loadProductPage } from "./lib/pageLoaders";
import { useAppStore } from "./stores/appStore";

// Cau truc trang (PageId + nav()) van giu nguyen cho Header/Footer/cac page con -
// chi App.tsx la noi anh xa sang URL that qua react-router-dom, de Back/Forward,
// F5 va chia se link deu hoat dong dung nhu mot website binh thuong.
function pathFor(page: PageId, params?: NavParams): string {
  switch (page) {
    case "home":
      return "/";
    case "search": {
      const usp = new URLSearchParams();
      if (params?.query) usp.set("q", params.query);
      if (params?.categoryId !== undefined) usp.set("categoryId", String(params.categoryId));
      const qs = usp.toString();
      return qs ? `/search?${qs}` : "/search";
    }
    case "product":
      return params?.productId !== undefined ? `/product/${params.productId}` : "/product";
    default:
      return `/${page}`;
  }
}

function pageFromPath(pathname: string): PageId {
  const segment = pathname.split("/")[1] ?? "";
  return (PAGE_IDS as readonly string[]).includes(segment) ? (segment as PageId) : "home";
}

const SearchPage = lazy(() => import("./pages/SearchPage"));
const ProductPage = lazy(loadProductPage);
const ComparePage = lazy(() => import("./pages/ComparePage"));
const DealsPage = lazy(() => import("./pages/DealsPage"));
const HistoryPage = lazy(() => import("./pages/HistoryPage"));
const WishlistPage = lazy(() => import("./pages/WishlistPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const AdminUsersPage = lazy(() => import("./pages/AdminUsersPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const ChangePasswordPage = lazy(() => import("./pages/ChangePasswordPage"));
const AccountPage = lazy(() => import("./pages/AccountPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));

function SearchRoute({ nav, userId, onCompare }: { nav: NavFn; userId: string; onCompare: (productId: number) => void }) {
  const [searchParams] = useSearchParams();
  const categoryIdRaw = searchParams.get("categoryId");
  return (
    <SearchPage
      nav={nav}
      userId={userId}
      initialQuery={searchParams.get("q") ?? undefined}
      initialCategoryId={categoryIdRaw ? Number(categoryIdRaw) : undefined}
      onCompare={onCompare}
    />
  );
}

function ProductRoute({ nav, userId, onCompare }: { nav: NavFn; userId: string; onCompare: (productId: number) => void }) {
  const { productId } = useParams();
  return (
    <ProductPage nav={nav} userId={userId} productId={productId ? Number(productId) : null} onCompare={onCompare} />
  );
}

// Layout cho toan bo trang "binh thuong" (co Header/Footer). Rieng /login va
// /reset-password nam NGOAI layout nay (xem <Routes> trong App) de hien full-screen
// dung theo mau thiet ke, khong bi Header/Footer che.
function AppShell({
  nav,
  authUser,
  onLogout,
  unseenCount,
  alerts,
  showAlerts,
  onToggleAlerts,
}: {
  nav: NavFn;
  authUser: AuthUser | null;
  onLogout: () => void;
  unseenCount: number;
  alerts: PriceAlert[];
  showAlerts: boolean;
  onToggleAlerts: () => void;
}) {
  const location = useLocation();
  const page = pageFromPath(location.pathname);

  return (
    <div className="site-shell">
      <Header
        active={page}
        nav={nav}
        authUser={authUser}
        onLoginClick={() => nav("login")}
        onLogout={onLogout}
        unseenCount={unseenCount}
        alerts={alerts}
        showAlerts={showAlerts}
        onToggleAlerts={onToggleAlerts}
      />

      <Suspense fallback={<main className="screen"><p>Đang tải nội dung...</p></main>}>
        <Outlet />
      </Suspense>

      <Footer nav={nav} />
    </div>
  );
}

export default function App() {
  const navigate = useNavigate();

  const [anonymousUserId] = useState<string>(() => getAnonymousUserId());
  const authUser = useAppStore((state) => state.authUser);
  const setAuthUser = useAppStore((state) => state.setAuthUser);
  const showToast = useAppStore((state) => state.showToast);
  // Da dang nhap thi dung userId tai khoan that ("user:"+id), chua thi dung UUID an danh.
  const userId = authUser ? authUser.userId : anonymousUserId;

  const [unseenCount, setUnseenCount] = useState(0);
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [showAlerts, setShowAlerts] = useState(false);

  const compareIds = useAppStore((state) => state.compareIds);
  const addCompare = useAppStore((state) => state.addCompare);
  const removeCompare = useAppStore((state) => state.removeCompare);
  const clearCompare = useAppStore((state) => state.clearCompare);

  useEffect(() => {
    api
      .getAlerts(userId, { unseenOnly: true })
      .then((a) => setUnseenCount(a.length))
      .catch(() => {});
  }, [userId]);

  // Token het hieu luc -> dang xuat ngay thay vi de moi thao tac (xem, yeu thich, theo doi
  // gia...) that bai am tham. So khop token de 401 cua phien cu khong dang xuat phien moi.
  useEffect(() => {
    const onExpired = (event: Event) => {
      const expiredToken = (event as CustomEvent<{ token: string }>).detail?.token;
      const current = useAppStore.getState().authUser;
      if (!current || current.token !== expiredToken) return;
      clearAuth();
      setAuthUser(null);
      showToast("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.", "error");
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [setAuthUser, showToast]);

  // Kiem tra token ngay khi mo app (khong doi den lan thao tac dau tien) va dong bo lai
  // SDT/role moi nhat; 401 se di qua su kien SESSION_EXPIRED_EVENT o tren.
  const authToken = authUser?.token;
  useEffect(() => {
    if (!authToken) return;
    api
      .getMe(authToken)
      .then((me) => {
        const updated = updateStoredAuth({ email: me.email, phone: me.phone ?? null, role: me.role });
        if (updated && useAppStore.getState().authUser?.token === authToken) setAuthUser(updated);
      })
      .catch(() => {});
  }, [authToken, setAuthUser]);

  const nav: NavFn = (p, params?: NavParams) => {
    navigate(pathFor(p, params));
    window.scrollTo({ top: 0 });
  };

  const handleAuthSuccess = async (user: AuthUser) => {
    // Chuyen wishlist/theo doi gia dang gan voi UUID an danh sang tai khoan that
    // truoc khi doi userId dang dung, de khong mat du lieu.
    await api.linkAnonymous(user.token, anonymousUserId).catch(() => {});
    setAuthUser(user);
    if (!user.phone) {
      showToast("Tài khoản chưa có số điện thoại. Bổ sung trong \"Thông tin tài khoản\" để dùng được Quên mật khẩu.", "info");
    }
  };

  const handleLogout = async () => {
    await logoutAuth();
    setAuthUser(null);
  };

  const toggleAlerts = () => {
    const opening = !showAlerts;
    setShowAlerts(opening);
    if (opening) {
      api.getAlerts(userId).then((all) => {
        setAlerts(all);
        const unseen = all.filter((a) => !a.seen);
        if (unseen.length > 0) {
          Promise.all(unseen.map((a) => api.markAlertSeen(a.id))).then(() => setUnseenCount(0));
        }
      });
    }
  };

  const addToCompare = (productId: number) => {
    addCompare(productId);
    nav("compare");
  };

  const removeFromCompare = (productId: number) => removeCompare(productId);

  return (
    <div className="app">
      <Routes>
        <Route
          element={
            <AppShell
              nav={nav}
              authUser={authUser}
              onLogout={handleLogout}
              unseenCount={unseenCount}
              alerts={alerts}
              showAlerts={showAlerts}
              onToggleAlerts={toggleAlerts}
            />
          }
        >
          <Route path="/" element={<HomePage nav={nav} userId={userId} />} />
          <Route path="/search" element={<SearchRoute nav={nav} userId={userId} onCompare={addToCompare} />} />
          <Route path="/product/:productId" element={<ProductRoute nav={nav} userId={userId} onCompare={addToCompare} />} />
          <Route
            path="/compare"
            element={
              <ComparePage
                nav={nav}
                userId={userId}
                compareIds={compareIds}
                onRemove={removeFromCompare}
                onClear={clearCompare}
              />
            }
          />
          <Route path="/deals" element={<DealsPage nav={nav} userId={userId} onCompare={addToCompare} />} />
          <Route path="/history" element={<HistoryPage nav={nav} userId={userId} />} />
          <Route path="/wishlist" element={<WishlistPage nav={nav} userId={userId} />} />
          <Route path="/settings" element={<SettingsPage userId={userId} />} />
          <Route
            path="/admin"
            element={authUser?.role === "admin" ? <AdminUsersPage authUser={authUser} /> : <Navigate to="/" replace />}
          />
          <Route
            path="/change-password"
            element={authUser ? <ChangePasswordPage nav={nav} authUser={authUser} /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/account"
            element={authUser ? <AccountPage authUser={authUser} /> : <Navigate to="/login" replace />}
          />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
        </Route>

        <Route
          path="/login"
          element={
            <Suspense fallback={null}>
              <LoginPage nav={nav} onSuccess={handleAuthSuccess} />
            </Suspense>
          }
        />
        <Route
          path="/reset-password"
          element={
            <Suspense fallback={null}>
              <LoginPage nav={nav} onSuccess={handleAuthSuccess} />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ChatWidget nav={nav} userId={userId} />
      <Toast />
    </div>
  );
}
