import { useEffect, useRef, useState } from 'react'
import type { CategoryId } from './data/journals'
import { useStore } from './lib/store'
import { useUI } from './lib/ui'
import { initPwaListeners } from './lib/pwa'
import { Sidebar, type TabId } from './components/Sidebar'
import { BottomNav } from './components/BottomNav'
import { Header } from './components/Header'
import { Dialogs } from './components/Dialogs'
import { Toasts } from './components/Toasts'
import { HomeView } from './views/HomeView'
import { FavouritesView } from './views/FavouritesView'
import { TrackerView } from './views/TrackerView'
import { SettingsView } from './views/SettingsView'

export function App() {
  const [tab, setTab] = useState<TabId>('home')
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all' | 'unvisited'>('all')
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const theme = useStore((s) => s.theme)

  // Apply light / dark / system theme to <html>
  useEffect(() => {
    const root = document.documentElement
    const media = window.matchMedia('(prefers-color-scheme: dark)')

    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches)
      root.classList.toggle('dark', dark)
      const meta = document.querySelector('meta[name="theme-color"]')
      if (meta) meta.setAttribute('content', dark ? '#07122a' : '#13294b')
    }

    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])

  // PWA install & offline listeners
  useEffect(() => initPwaListeners(), [])

  // Keyboard shortcuts for desktop power users
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)

      if (e.key === 'Escape') {
        if (search && document.activeElement === searchRef.current) {
          setSearch('')
          searchRef.current?.blur()
        }
        return
      }
      if (inInput || e.metaKey || e.ctrlKey || e.altKey) return

      if (e.key === '/') {
        e.preventDefault()
        setTab('home')
        setTimeout(() => searchRef.current?.focus(), 0)
      } else if (e.key === '1') {
        setTab('home')
      } else if (e.key === '2') {
        setTab('favourites')
      } else if (e.key === '3') {
        setTab('tracker')
      } else if (e.key === '4') {
        setTab('settings')
      } else if (e.key.toLowerCase() === 'g') {
        const cur = useStore.getState().view
        useStore.getState().setView(cur === 'grid' ? 'list' : 'grid')
      } else if (e.key.toLowerCase() === 'd') {
        const cur = useStore.getState().theme
        const next = cur === 'light' ? 'dark' : cur === 'dark' ? 'system' : 'light'
        useStore.getState().setTheme(next)
      } else if (e.key === '?') {
        useUI.getState().openDialog({ type: 'shortcuts' })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [search])

  // If user searches while on another tab, switch to Home seamlessly
  const handleSearchChange = (v: string) => {
    setSearch(v)
    if (v.trim() && tab !== 'home') setTab('home')
  }

  return (
    <div className="flex min-h-dvh bg-mist-50 text-navy-900 dark:bg-navy-950 dark:text-navy-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Sidebar
        tab={tab}
        setTab={setTab}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        selectedCollectionId={selectedCollectionId}
        setSelectedCollectionId={setSelectedCollectionId}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          search={search}
          setSearch={handleSearchChange}
          searchRef={searchRef}
          onGoHome={() => {
            setSelectedCategory('all')
            setSelectedCollectionId(null)
            setTab('home')
          }}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl flex-1 px-4 pb-28 pt-6 outline-none sm:px-6 lg:pb-12 lg:pt-8"
        >
          {tab === 'home' && (
            <HomeView
              search={search}
              setSearch={setSearch}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              onOpenTracker={() => setTab('tracker')}
              onOpenFavourites={() => {
                setSelectedCollectionId(null)
                setTab('favourites')
              }}
            />
          )}
          {tab === 'favourites' && (
            <FavouritesView
              selectedCollectionId={selectedCollectionId}
              setSelectedCollectionId={setSelectedCollectionId}
              onBrowseAll={() => {
                setSelectedCategory('all')
                setTab('home')
              }}
            />
          )}
          {tab === 'tracker' && <TrackerView />}
          {tab === 'settings' && <SettingsView />}
        </main>

        <footer className="hidden border-t border-mist-200 bg-white/60 py-5 text-center text-xs text-navy-500 dark:border-navy-800 dark:bg-navy-900/40 dark:text-navy-400 lg:block">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-6">
            <span>
              <strong>JournalConnect</strong> — Your Academic Reading Companion · Stay Curious. Stay Updated. Stay Ahead.
            </span>
            <span>
              Direct links to official publishers · No ads · No mandatory login · 100% local privacy
            </span>
          </div>
        </footer>
      </div>

      <BottomNav tab={tab} setTab={setTab} />
      <Dialogs />
      <Toasts />
    </div>
  )
}

export default App
