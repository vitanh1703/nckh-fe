import { useState } from "react";
import { vnd } from "../shared";
import type { AuthUser } from "../../lib/auth";
import type { NavFn, PageId, PriceAlert } from "../../types";
import { Badge, Button, IconButton } from "../ui";

const NAV_ITEMS: [PageId, string][] = [
  ["home", "Trang chủ"],
  ["search", "Sản phẩm"],
  ["compare", "So sánh"],
  ["deals", "Giá tốt"],
  ["history", "Lịch sử giá"],
];

export default function Header({
  active,
  nav,
  authUser,
  onLoginClick,
  onLogout,
  unseenCount,
  alerts,
  showAlerts,
  onToggleAlerts,
}: {
  active: PageId;
  nav: NavFn;
  authUser: AuthUser | null;
  onLoginClick: () => void;
  onLogout: () => void;
  unseenCount: number;
  alerts: PriceAlert[];
  showAlerts: boolean;
  onToggleAlerts: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const go: NavFn = (page, params) => {
    nav(page, params);
    setMenuOpen(false);
  };

  const handleUserIconClick = () => {
    if (!authUser) {
      onLoginClick();
      return;
    }
    setShowUserMenu((v) => !v);
  };

  const handleAccount = () => {
    setShowUserMenu(false);
    go("account");
  };

  const handleChangePassword = () => {
    setShowUserMenu(false);
    go("change-password");
  };

  const handleLogoutClick = () => {
    setShowUserMenu(false);
    onLogout();
  };

  return (
    <header className="header">
      <button className="brand" type="button" onClick={() => go("home")}>
        <b>C</b>
        <span>Cost</span>
      </button>
      <IconButton
        className="header-menu-toggle"
        label={menuOpen ? "Đóng menu" : "Mở menu"}
        aria-controls="primary-navigation"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((value) => !value)}
      >
        {menuOpen ? "×" : "☰"}
      </IconButton>
      <nav id="primary-navigation" className={menuOpen ? "is-open" : ""} aria-label="Điều hướng chính">
        {NAV_ITEMS.map(([id, label]) => (
          <Button
            key={id}
            variant="ghost"
            size="sm"
            className="header-nav-item"
            aria-current={active === id ? "page" : undefined}
            onClick={() => go(id)}
          >
            {label}
          </Button>
        ))}
      </nav>
      <div className="header-actions">
        <IconButton label="Sản phẩm yêu thích" onClick={() => go("wishlist")}>
          ♡
        </IconButton>

        <IconButton label="Cài đặt" onClick={() => go("settings")}>
          ⚙
        </IconButton>

        <div className="alerts-wrap">
          <IconButton label="Thông báo" onClick={onToggleAlerts} aria-expanded={showAlerts}>
            🔔
            {unseenCount > 0 && <span className="badge-dot">{unseenCount > 9 ? "9+" : unseenCount}</span>}
          </IconButton>
          {showAlerts && (
            <div className="alerts-panel">
              {alerts.length === 0 ? (
                <p className="alerts-panel-empty">Chưa có thông báo giảm giá.</p>
              ) : (
                alerts.map((a) => (
                  <div className="alerts-panel-item" key={a.id}>
                    <b>{a.productName ?? `Sản phẩm #${a.productId}`}</b>
                    <span>
                      {vnd(a.oldPrice)} → <strong>{vnd(a.newPrice)}</strong>
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <Button size="sm" onClick={() => go("compare")}>
          So sánh sản phẩm
        </Button>

        <div className="user-wrap header-auth">
          <IconButton
            label={authUser ? `Tài khoản: ${authUser.email}` : "Đăng nhập"}
            onClick={handleUserIconClick}
            aria-expanded={authUser ? showUserMenu : undefined}
          >
            👤
          </IconButton>
          {authUser && showUserMenu && (
            <div className="alerts-panel user-menu-panel">
              <p className="user-menu-email" title={authUser.email}>
                {authUser.email}
                {authUser.role === "admin" && <Badge tone="info">Quản trị viên</Badge>}
              </p>
              <button type="button" className="user-menu-item" onClick={handleAccount}>
                Thông tin tài khoản
              </button>
              <button type="button" className="user-menu-item" onClick={handleChangePassword}>
                Đổi mật khẩu
              </button>
              {authUser.role === "admin" && (
                <button type="button" className="user-menu-item" onClick={() => go("admin")}>
                  Quản lý người dùng
                </button>
              )}
              <button type="button" className="user-menu-item user-menu-item--danger" onClick={handleLogoutClick}>
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
