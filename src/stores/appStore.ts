import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getStoredAuth, type AuthUser } from "../lib/auth";

const MAX_COMPARE = 4;

export type ToastTone = "success" | "error" | "info";

export interface ToastMessage {
  id: number;
  message: string;
  tone: ToastTone;
}

interface AppState {
  authUser: AuthUser | null;
  compareIds: number[];
  setAuthUser: (user: AuthUser | null) => void;
  addCompare: (productId: number) => void;
  removeCompare: (productId: number) => void;
  clearCompare: () => void;
  // Toast dung chung (khong persist) - vd thong bao dang nhap/doi mat khau that bai/thanh cong.
  toast: ToastMessage | null;
  showToast: (message: string, tone?: ToastTone) => void;
  dismissToast: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      authUser: getStoredAuth(),
      compareIds: [],
      setAuthUser: (authUser) => set({ authUser }),
      addCompare: (productId) => set((state) => ({
        compareIds: state.compareIds.includes(productId) || state.compareIds.length >= MAX_COMPARE
          ? state.compareIds
          : [...state.compareIds, productId],
      })),
      removeCompare: (productId) => set((state) => ({ compareIds: state.compareIds.filter((id) => id !== productId) })),
      clearCompare: () => set({ compareIds: [] }),
      toast: null,
      showToast: (message, tone = "info") => set({ toast: { id: Date.now(), message, tone } }),
      dismissToast: () => set({ toast: null }),
    }),
    {
      name: "cost-app-state",
      partialize: (state) => ({ authUser: state.authUser, compareIds: state.compareIds }),
    },
  ),
);
