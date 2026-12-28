import { create } from "zustand";

export type ToastVariant = "success" | "error";
export interface ToastItem { id: number; variant: ToastVariant; message: string }

interface ToastState {
  toasts: ToastItem[];
  show: (variant: ToastVariant, message: string) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  show: (variant, message) => {
    const id = nextId++;
    // One clear message at a time: a new toast replaces the previous one.
    set({ toasts: [{ id, variant, message }] });
    setTimeout(() => get().dismiss(id), 4000);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const toast = {
  success: (message: string) => useToastStore.getState().show("success", message),
  error: (message: string) => useToastStore.getState().show("error", message),
};
