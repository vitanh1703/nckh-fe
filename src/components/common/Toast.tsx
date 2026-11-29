import { useEffect } from "react";
import { useAppStore } from "../../stores/appStore";

const TOAST_DURATION_MS = 4000;
const ICONS = { success: "✓", error: "!", info: "i" } as const;

// Mount 1 lan o App (ngoai <Routes>) de ca trang /login (khong co Header) cung hien duoc.
export default function Toast() {
  const toast = useAppStore((state) => state.toast);
  const dismissToast = useAppStore((state) => state.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(dismissToast, TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [toast, dismissToast]);

  if (!toast) return null;
  return (
    <div
      key={toast.id}
      className={`app-toast app-toast--${toast.tone}`}
      role={toast.tone === "error" ? "alert" : "status"}
    >
      <span className="app-toast__icon" aria-hidden="true">{ICONS[toast.tone]}</span>
      <span className="app-toast__message">{toast.message}</span>
      <button type="button" className="app-toast__close" onClick={dismissToast} aria-label="Đóng thông báo">
        ×
      </button>
    </div>
  );
}
