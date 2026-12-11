import { useRef, useState } from 'react'
import {
  Download,
  FileDown,
  FileUp,
  LayoutGrid,
  List,
  Monitor,
  Moon,
  Pencil,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react'
import { useAllJournals, useStore, type ThemePref } from '../lib/store'
import { useUI } from '../lib/ui'
import { usePwa } from '../lib/pwa'
import { btnDanger, btnOutline, btnPrimary, btnTeal, cn, muted, sectionTitle } from '../lib/styles'

export function SettingsView() {
  const theme = useStore((s) => s.theme)
  const setTheme = useStore((s) => s.setTheme)
  const view = useStore((s) => s.view)
  const setView = useStore((s) => s.setView)
  const weeklyGoal = useStore((s) => s.weeklyGoal)
  const setWeeklyGoal = useStore((s) => s.setWeeklyGoal)
  const customJournals = useStore((s) => s.customJournals)
  const removeCustom = useStore((s) => s.removeCustom)
  const importData = useStore((s) => s.importData)
  const resetAll = useStore((s) => s.resetAll)
  const journals = useAllJournals()
  const openDialog = useUI((s) => s.openDialog)
  const toast = useUI((s) => s.toast)
  const isInstalled = usePwa((s) => s.isInstalled)

  const [confirmReset, setConfirmReset] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleExport = () => {
    const state = useStore.getState()
    const payload = {
      app: 'JournalConnect',
      exportedAt: new Date().toISOString(),
      theme: state.theme,
      view: state.view,
      weeklyGoal: state.weeklyGoal,
      favourites: state.favourites,
      order: state.order,
      customJournals: state.customJournals,
      collections: state.collections,
      weeks: state.weeks,
      lastVisited: state.lastVisited,
      recent: state.recent,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `journalconnect-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast('Backup exported as JSON', 'success')
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      importData(parsed)
      toast('Preferences and reading history restored!', 'success')
    } catch {
      toast('Could not read that backup file.', 'warn')
    } finally {
      e.target.value = ''
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sea-700 dark:text-sea-300">
          Preferences & Device
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 dark:text-white">
          Settings
        </h1>
      </div>

      {/* Appearance & Layout */}
      <section className="card space-y-5 p-5">
        <h2 className={sectionTitle}>Appearance & Layout</h2>

        <div className="space-y-2">
          <div className="text-sm font-semibold text-navy-800 dark:text-navy-100">Theme</div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'light', label: 'Light', icon: <Sun className="size-4" /> },
                { id: 'dark', label: 'Dark', icon: <Moon className="size-4" /> },
                { id: 'system', label: 'System', icon: <Monitor className="size-4" /> },
              ] as { id: ThemePref; label: string; icon: React.ReactNode }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                aria-pressed={theme === opt.id}
                className={cn(
                  'btn border',
                  theme === opt.id
                    ? 'border-navy-800 bg-navy-800 text-white dark:border-sea-400 dark:bg-sea-400 dark:text-navy-950'
                    : 'border-mist-200 bg-mist-50 text-navy-700 hover:bg-mist-100 dark:border-navy-700 dark:bg-navy-800 dark:text-navy-200',
                )}
              >
                {opt.icon}
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-semibold text-navy-800 dark:text-navy-100">Library View</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setView('grid')}
              aria-pressed={view === 'grid'}
              className={cn(
                'btn border',
                view === 'grid'
                  ? 'border-navy-800 bg-navy-800 text-white dark:border-sea-400 dark:bg-sea-400 dark:text-navy-950'
                  : 'border-mist-200 bg-mist-50 text-navy-700 hover:bg-mist-100 dark:border-navy-700 dark:bg-navy-800 dark:text-navy-200',
              )}
            >
              <LayoutGrid className="size-4" />
              Bookshelf Grid
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              aria-pressed={view === 'list'}
              className={cn(
                'btn border',
                view === 'list'
                  ? 'border-navy-800 bg-navy-800 text-white dark:border-sea-400 dark:bg-sea-400 dark:text-navy-950'
                  : 'border-mist-200 bg-mist-50 text-navy-700 hover:bg-mist-100 dark:border-navy-700 dark:bg-navy-800 dark:text-navy-200',
              )}
            >
              <List className="size-4" />
              Compact List
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm font-semibold text-navy-800 dark:text-navy-100">
            <span>Weekly Reading Goal</span>
            <span className="text-sea-700 dark:text-sea-300">
              {weeklyGoal ?? journals.length} journals / week
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={Math.max(journals.length, 24)}
            value={weeklyGoal ?? journals.length}
            onChange={(e) => setWeeklyGoal(Number(e.target.value))}
            aria-label="Weekly journal reading goal"
            className="w-full accent-sea-600"
          />
        </div>
      </section>

      {/* Custom Journals */}
      <section className="card space-y-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className={sectionTitle}>My Added Journals</h2>
            <p className={cn('text-xs', muted)}>Add specialty or regional journals using their official URLs.</p>
          </div>
          <button
            type="button"
            onClick={() => openDialog({ type: 'journal-form' })}
            className={btnPrimary}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add Journal
          </button>
        </div>

        {customJournals.length === 0 ? (
          <p className={cn('text-sm', muted)}>You haven’t added any custom journals yet.</p>
        ) : (
          <ul className="divide-y divide-mist-200 dark:divide-navy-800">
            {customJournals.map((j) => (
              <li key={j.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-navy-900 dark:text-white">{j.name}</div>
                  <div className={cn('truncate text-xs', muted)}>{j.latestUrl}</div>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => openDialog({ type: 'journal-form', id: j.id })}
                    aria-label={`Edit ${j.name}`}
                    className={cn(btnOutline, 'min-h-9 px-3 text-xs')}
                  >
                    <Pencil className="size-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      removeCustom(j.id)
                      toast(`Removed ${j.name}`)
                    }}
                    aria-label={`Remove ${j.name}`}
                    className={cn(btnDanger, 'min-h-9 px-3 text-xs')}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Install & Share */}
      <section className="card space-y-4 p-5">
        <h2 className={sectionTitle}>Install & Share</h2>
        <p className={cn('text-sm', muted)}>
          Install Vikkypaedia Journal Assist (JournalConnect) to your home screen for a fast, app-like experience with offline access to your directory and reading log, or share it with colleagues and students via QR code.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={() => openDialog({ type: 'install' })} className={btnTeal}>
            <Download className="size-4" aria-hidden="true" />
            {isInstalled ? 'Installed (View Guide)' : 'Install App (Android / iOS / Desktop)'}
          </button>
          <button type="button" onClick={() => openDialog({ type: 'share' })} className={btnOutline}>
            <Share2 className="size-4" aria-hidden="true" />
            Share & Download QR Code
          </button>
        </div>
      </section>

      {/* Backup & Data */}
      <section className="card space-y-4 p-5">
        <h2 className={sectionTitle}>Local Data & Backup</h2>
        <div className="flex items-start gap-3 rounded-xl bg-sea-50/70 p-3.5 text-xs text-navy-800 dark:bg-sea-900/25 dark:text-navy-100">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-sea-700 dark:text-sea-300" aria-hidden="true" />
          <p>
            <strong>100% Private & Free for Academics:</strong> No mandatory login, no ads, no tracking, and no subscription fees. All favourites, collections, custom journals, and weekly history stay on your device.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={handleExport} className={btnOutline}>
            <FileDown className="size-4" aria-hidden="true" />
            Export Backup (JSON)
          </button>
          <button type="button" onClick={() => fileRef.current?.click()} className={btnOutline}>
            <FileUp className="size-4" aria-hidden="true" />
            Import Backup
          </button>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />

          {!confirmReset ? (
            <button type="button" onClick={() => setConfirmReset(true)} className={btnDanger}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Reset Local Data
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetAll()
                  setConfirmReset(false)
                  toast('All local preferences and history reset')
                }}
                className="btn bg-red-600 text-white hover:bg-red-700"
              >
                Confirm Reset
              </button>
              <button type="button" onClick={() => setConfirmReset(false)} className={btnOutline}>
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Scalable Roadmap Note */}
      <section className="card space-y-2 p-5">
        <h2 className={cn(sectionTitle, 'flex items-center gap-2 text-base')}>
          <Sparkles className="size-4 text-sea-600 dark:text-sea-400" aria-hidden="true" />
          Planned Roadmap
        </h2>
        <p className={cn('text-xs leading-relaxed', muted)}>
          Built with an extensible registry including official RSS endpoints to support future phases: live article feeds, PubMed & DOI abstract previews, personal reading lists, weekly specialty digests, Zotero export, and optional cross-device sync. JournalConnect links exclusively to official publisher pages and never bypasses paywalls.
        </p>
      </section>
    </div>
  )
}
