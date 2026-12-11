import { create } from 'zustand'

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
  prompt(): Promise<void>
}

interface PwaState {
  deferredPrompt: BeforeInstallPromptEvent | null
  isInstalled: boolean
  isIOS: boolean
  isAndroid: boolean
  isOffline: boolean
  setDeferredPrompt: (e: BeforeInstallPromptEvent | null) => void
  setInstalled: (v: boolean) => void
  setOffline: (v: boolean) => void
  triggerInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>
}

const detectStandalone = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true)

const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''

export const usePwa = create<PwaState>()((set, get) => ({
  deferredPrompt: null,
  isInstalled: detectStandalone(),
  isIOS: /iPad|iPhone|iPod/.test(ua) || (ua.includes('Mac') && typeof document !== 'undefined' && 'ontouchend' in document),
  isAndroid: /Android/i.test(ua),
  isOffline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
  setDeferredPrompt: (deferredPrompt) => set({ deferredPrompt }),
  setInstalled: (isInstalled) => set({ isInstalled }),
  setOffline: (isOffline) => set({ isOffline }),
  triggerInstall: async () => {
    const prompt = get().deferredPrompt
    if (!prompt) return 'unavailable'
    await prompt.prompt()
    const { outcome } = await prompt.userChoice
    if (outcome === 'accepted') {
      set({ deferredPrompt: null, isInstalled: true })
    }
    return outcome
  },
}))

export function initPwaListeners() {
  if (typeof window === 'undefined') return () => {}

  const onBeforeInstall = (e: Event) => {
    e.preventDefault()
    usePwa.getState().setDeferredPrompt(e as BeforeInstallPromptEvent)
  }
  const onInstalled = () => {
    usePwa.getState().setInstalled(true)
    usePwa.getState().setDeferredPrompt(null)
  }
  const onOnline = () => usePwa.getState().setOffline(false)
  const onOffline = () => usePwa.getState().setOffline(true)

  window.addEventListener('beforeinstallprompt', onBeforeInstall)
  window.addEventListener('appinstalled', onInstalled)
  window.addEventListener('online', onOnline)
  window.addEventListener('offline', onOffline)

  return () => {
    window.removeEventListener('beforeinstallprompt', onBeforeInstall)
    window.removeEventListener('appinstalled', onInstalled)
    window.removeEventListener('online', onOnline)
    window.removeEventListener('offline', onOffline)
  }
}
