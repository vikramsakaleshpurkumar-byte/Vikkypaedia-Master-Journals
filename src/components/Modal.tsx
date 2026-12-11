import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { iconBtn } from '../lib/styles'

interface ModalProps {
  open: boolean
  title: string
  subtitle?: string
  onClose: () => void
  children: React.ReactNode
  maxWidth?: 'sm' | 'md' | 'lg'
}

export function Modal({ open, title, subtitle, onClose, children, maxWidth = 'md' }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
  }, [open])

  if (!open) return null

  const widthClass =
    maxWidth === 'sm' ? 'sm:max-w-md' : maxWidth === 'lg' ? 'sm:max-w-2xl' : 'sm:max-w-lg'

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
      aria-labelledby="jc-modal-title"
      className={`animate-[var(--animate-sheet)] fixed inset-x-0 bottom-0 m-0 max-h-[90dvh] w-full max-w-none overflow-hidden rounded-t-2xl border border-mist-200 bg-white p-0 text-navy-900 shadow-2xl dark:border-navy-700 dark:bg-navy-900 dark:text-navy-50 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl ${widthClass}`}
    >
      <div className="flex max-h-[90dvh] flex-col">
        <div className="flex items-start justify-between gap-3 border-b border-mist-200 px-5 py-4 dark:border-navy-800">
          <div className="min-w-0">
            <h2 id="jc-modal-title" className="text-lg font-bold tracking-tight text-navy-900 dark:text-white">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-navy-500 dark:text-navy-300">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className={iconBtn}
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4 pb-safe">{children}</div>
      </div>
    </dialog>
  )
}
