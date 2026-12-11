import { useRef } from 'react'
import {
  Download,
  LayoutGrid,
  List,
  Moon,
  Search,
  Share2,
  Sun,
  Monitor,
  WifiOff,
  X,
} from 'lucide-react'
import { useStore, type ThemePref } from '../lib/store'
import { useUI } from '../lib/ui'
import { usePwa } from '../lib/pwa'
import { btnOutline, btnTeal, iconBtn } from '../lib/styles'
import { Logo } from './Logo'

interface HeaderProps {
  search: string
  setSearch: (v: string) => void
  searchRef: React.RefObject<HTMLInputElement | null>
  onGoHome: () => void
}

const THEME_CYCLE: ThemePref[] = ['light', 'dark', 'system']

export function Header({ search, setSearch, searchRef, onGoHome }: HeaderProps) {
  const theme = useStore((s) => s.theme)
  const setTheme = useStore((s) => s.setTheme)
  const view = useStore((s) => s.view)
  const setView = useStore((s) => s.setView)
  const openDialog = useUI((s) => s.openDialog)
  const toast = useUI((s) => s.toast)
  const isInstalled = usePwa((s) => s.isInstalled)
  const isOffline = usePwa((s) => s.isOffline)
  const deferredPrompt = usePwa((s) => s.deferredPrompt)
  const triggerInstall = usePwa((s) => s.triggerInstall)
  const mobileInputRef = useRef<HTMLInputElement>(null)

  const cycleTheme = () => {
    const next = THEME_CYCLE[(THEME_CYCLE.indexOf(theme) + 1) % THEME_CYCLE.length]
    setTheme(next)
    toast(`Theme: ${next[0].toUpperCase() + next.slice(1)}`)
  }

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      const res = await triggerInstall()
      if (res === 'accepted') toast('Vikkypaedia Journal Assist installed!', 'success')
      return
    }
    openDialog({ type: 'install' })
  }

  return (
    <header className="sticky top-0 z-30 border-b border-mist-200 bg-white/90 backdrop-blur-md dark:border-navy-800 dark:bg-navy-950/90">
      {isOffline && (
        <div
          role="status"
          className="flex items-center justify-center gap-2 bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-950 dark:bg-amber-950/80 dark:text-amber-200"
        >
          <WifiOff className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Offline mode — journal directory & reading history available. External articles require internet.</span>
        </div>
      )}

      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        {/* Mobile Brand */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex min-w-0 items-center gap-2.5 text-left lg:hidden"
        >
          <Logo size={34} className="shrink-0" />
          <div className="min-w-0">
            <div className="truncate text-[14.5px] font-bold tracking-tight text-navy-900 dark:text-white">
              Vikkypaedia Journal Assist
            </div>
            <div className="truncate text-[11px] font-medium text-sea-700 dark:text-sea-300">
              JournalConnect · Stay Updated
            </div>
          </div>
        </button>

        {/* Desktop Search Bar */}
        <div className="relative hidden flex-1 max-w-md lg:block">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400"
            aria-hidden="true"
          />
          <input
            ref={searchRef}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search journals, specialties, publishers… ( / )"
            aria-label="Search journals"
            className="w-full rounded-xl border border-mist-200 bg-mist-50 py-2 pl-10 pr-9 text-sm text-navy-900 placeholder:text-navy-400 transition focus:border-sea-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sea-500/25 dark:border-navy-700 dark:bg-navy-900 dark:text-navy-50 dark:focus:bg-navy-900"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-navy-400 hover:bg-mist-200 hover:text-navy-700 dark:hover:bg-navy-800"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {/* Right Controls */}
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          {/* Grid / List view toggle */}
          <button
            type="button"
            onClick={() => setView(view === 'grid' ? 'list' : 'grid')}
            title={view === 'grid' ? 'Switch to compact list view (G)' : 'Switch to bookshelf grid view (G)'}
            aria-label={view === 'grid' ? 'Switch to compact list view' : 'Switch to bookshelf grid view'}
            className={iconBtn}
          >
            {view === 'grid' ? <List className="size-[18px]" /> : <LayoutGrid className="size-[18px]" />}
          </button>

          {/* Theme cycle */}
          <button
            type="button"
            onClick={cycleTheme}
            title={`Theme: ${theme} (click to cycle)`}
            aria-label={`Current theme: ${theme}. Switch theme`}
            className={iconBtn}
          >
            {theme === 'dark' ? (
              <Moon className="size-[18px]" />
            ) : theme === 'light' ? (
              <Sun className="size-[18px]" />
            ) : (
              <Monitor className="size-[18px]" />
            )}
          </button>

          {/* Share button */}
          <button
            type="button"
            onClick={() => openDialog({ type: 'share' })}
            aria-label="Share JournalConnect"
            className={`${btnOutline} hidden sm:inline-flex`}
          >
            <Share2 className="size-4" aria-hidden="true" />
            <span>Share</span>
          </button>
          <button
            type="button"
            onClick={() => openDialog({ type: 'share' })}
            aria-label="Share JournalConnect"
            className={`${iconBtn} sm:hidden`}
          >
            <Share2 className="size-[18px]" />
          </button>

          {/* Install PWA button */}
          {!isInstalled && (
            <>
              <button
                type="button"
                onClick={handleInstallClick}
                className={`${btnTeal} hidden sm:inline-flex`}
              >
                <Download className="size-4" aria-hidden="true" />
                <span>Install App</span>
              </button>
              <button
                type="button"
                onClick={handleInstallClick}
                aria-label="Install App"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-sea-600 text-white shadow-sm hover:bg-sea-700 sm:hidden"
              >
                <Download className="size-[18px]" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mobile Search Row */}
      <div className="border-t border-mist-100 px-4 py-2.5 dark:border-navy-800/80 lg:hidden">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400"
            aria-hidden="true"
          />
          <input
            ref={mobileInputRef}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search 24+ medical journals…"
            aria-label="Search journals"
            className="w-full rounded-xl border border-mist-200 bg-mist-50 py-2 pl-10 pr-9 text-sm text-navy-900 placeholder:text-navy-400 focus:border-sea-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sea-500/25 dark:border-navy-700 dark:bg-navy-900 dark:text-navy-50"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-navy-400 hover:bg-mist-200"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
