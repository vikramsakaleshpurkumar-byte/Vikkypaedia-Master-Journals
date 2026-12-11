import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { useUI } from '../lib/ui'
import { cn } from '../lib/styles'

export function Toasts() {
  const toasts = useUI((s) => s.toasts)
  const dismiss = useUI((s) => s.dismissToast)

  if (toasts.length === 0) return null

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-20 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2 lg:bottom-6 lg:left-auto lg:right-6 lg:translate-x-0"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={cn(
            'animate-[var(--animate-fade-up)] pointer-events-auto flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium shadow-lg ring-1',
            t.tone === 'success'
              ? 'bg-emerald-900 text-white ring-emerald-700'
              : t.tone === 'warn'
                ? 'bg-amber-900 text-white ring-amber-700'
                : 'bg-navy-900 text-white ring-navy-700 dark:bg-navy-800',
          )}
        >
          {t.tone === 'success' ? (
            <CheckCircle2 className="size-4 shrink-0 text-emerald-300" aria-hidden="true" />
          ) : t.tone === 'warn' ? (
            <AlertTriangle className="size-4 shrink-0 text-amber-300" aria-hidden="true" />
          ) : (
            <Info className="size-4 shrink-0 text-sea-300" aria-hidden="true" />
          )}
          <span className="flex-1">{t.message}</span>
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            aria-label="Dismiss notification"
            className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ))}
    </div>
  )
}
