import { create } from 'zustand'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface Toast {
  id: string
  message: string
  type: ToastType
}

interface ToastState {
  toasts: Toast[]
  addToast: (message: string, type: ToastType) => string
  removeToast: (id: string) => void
  clearToasts: () => void
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  addToast(message, type) {
    const id = crypto.randomUUID()

    const toast: Toast = {
      id,
      message,
      type,
    }

    set((state) => ({
      toasts: [...state.toasts, toast],
    }))

    return id
  },

  removeToast(id) {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }))
  },

  clearToasts() {
    set({ toasts: [] })
  },
}))