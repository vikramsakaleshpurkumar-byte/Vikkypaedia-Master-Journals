import { create } from 'zustand'

export type DialogState =
  | { type: 'details'; id: string }
  | { type: 'journal-form'; id?: string }
  | { type: 'share' }
  | { type: 'install' }
  | { type: 'collections'; journalId: string }
  | { type: 'shortcuts' }
  | null

interface Toast {
  id: number
  message: string
  tone?: 'info' | 'success' | 'warn'
}

interface UIState {
  dialog: DialogState
  openDialog: (d: DialogState) => void
  closeDialog: () => void
  toasts: Toast[]
  toast: (message: string, tone?: Toast['tone']) => void
  dismissToast: (id: number) => void
}

let seq = 0

export const useUI = create<UIState>()((set, get) => ({
  dialog: null,
  openDialog: (dialog) => set({ dialog }),
  closeDialog: () => set({ dialog: null }),
  toasts: [],
  toast: (message, tone = 'info') => {
    const id = ++seq
    set({ toasts: [...get().toasts, { id, message, tone }] })
    setTimeout(() => get().dismissToast(id), 3200)
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}))
