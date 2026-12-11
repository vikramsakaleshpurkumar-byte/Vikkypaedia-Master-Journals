import {
  BookOpen,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  Download,
  FolderOpen,
  Heart,
  Home,
  Keyboard,
  Plus,
  Settings,
  Share2,
  Sparkles,
} from 'lucide-react'
import { CATEGORIES, type CategoryId } from '../data/journals'
import { useAllJournals, useStore, useThisWeek, weekStats } from '../lib/store'
import { useUI } from '../lib/ui'
import { usePwa } from '../lib/pwa'
import { cn } from '../lib/styles'
import { Logo } from './Logo'

export type TabId = 'home' | 'favourites' | 'tracker' | 'settings'

interface SidebarProps {
  tab: TabId
  setTab: (t: TabId) => void
  selectedCategory: CategoryId | 'all' | 'unvisited'
  setSelectedCategory: (c: CategoryId | 'all' | 'unvisited') => void
  selectedCollectionId: string | null
  setSelectedCollectionId: (id: string | null) => void
}

export function Sidebar({
  tab,
  setTab,
  selectedCategory,
  setSelectedCategory,
  selectedCollectionId,
  setSelectedCollectionId,
}: SidebarProps) {
  const collapsed = useStore((s) => s.sidebarCollapsed)
  const setCollapsed = useStore((s) => s.setSidebarCollapsed)
  const favourites = useStore((s) => s.favourites)
  const collections = useStore((s) => s.collections)
  const journals = useAllJournals()
  const week = useThisWeek()
  const openDialog = useUI((s) => s.openDialog)
  const isInstalled = usePwa((s) => s.isInstalled)

  const stats = weekStats(week, journals.map((j) => j.id))
  const unvisitedCount = stats.total - stats.visited

  const countByCat = (id: CategoryId) => journals.filter((j) => j.category === id).length

  const goCategory = (cat: CategoryId | 'all' | 'unvisited') => {
    setSelectedCollectionId(null)
    setSelectedCategory(cat)
    setTab('home')
  }

  const goCollection = (cid: string) => {
    setSelectedCollectionId(cid)
    setTab('favourites')
  }

  return (
    <aside
      aria-label="Library navigation"
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-mist-200 bg-white transition-[width] duration-200 dark:border-navy-800 dark:bg-navy-900 lg:flex',
        collapsed ? 'w-[74px]' : 'w-68',
      )}
    >
      {/* Brand + Collapse */}
      <div className="flex h-16 items-center justify-between gap-2 border-b border-mist-200 px-3.5 dark:border-navy-800">
        <button
          type="button"
          onClick={() => goCategory('all')}
          className="flex min-w-0 items-center gap-2.5 text-left"
        >
          <Logo size={34} className="shrink-0" />
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate text-[14.5px] font-bold tracking-tight text-navy-900 dark:text-white">
                Journal Assist
              </div>
              <div className="truncate text-[11px] font-medium text-sea-700 dark:text-sea-300">
                Vikkypaedia · JournalConnect
              </div>
            </div>
          )}
        </button>

        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-navy-500 hover:bg-mist-100 dark:text-navy-300 dark:hover:bg-navy-800"
        >
          {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
        </button>
      </div>

      {/* Scrollable Nav */}
      <div className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
        {/* Primary */}
        <nav aria-label="Primary" className="space-y-1">
          <NavItem
            icon={<Home className="size-[18px]" />}
            label="Library Home"
            badge={journals.length}
            active={tab === 'home' && selectedCategory === 'all'}
            collapsed={collapsed}
            onClick={() => goCategory('all')}
          />
          <NavItem
            icon={<Heart className="size-[18px]" />}
            label="Favourites"
            badge={favourites.length || undefined}
            active={tab === 'favourites' && !selectedCollectionId}
            collapsed={collapsed}
            onClick={() => {
              setSelectedCollectionId(null)
              setTab('favourites')
            }}
          />
          <NavItem
            icon={<CalendarCheck2 className="size-[18px]" />}
            label="Weekly Tracker"
            badge={`${stats.visited}/${stats.total}`}
            active={tab === 'tracker'}
            collapsed={collapsed}
            onClick={() => setTab('tracker')}
          />
          <NavItem
            icon={<Sparkles className="size-[18px]" />}
            label="Unvisited"
            badge={unvisitedCount || undefined}
            active={tab === 'home' && selectedCategory === 'unvisited'}
            collapsed={collapsed}
            onClick={() => goCategory('unvisited')}
          />
        </nav>

        {/* Categories */}
        <div>
          {!collapsed && (
            <div className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-navy-400 dark:text-navy-400">
              Specialties
            </div>
          )}
          <nav aria-label="Journal specialties" className="space-y-1">
            {CATEGORIES.map((c) => {
              const count = countByCat(c.id)
              if (c.id === 'custom' && count === 0) return null
              return (
                <NavItem
                  key={c.id}
                  icon={<BookOpen className="size-4" />}
                  label={c.short}
                  badge={count}
                  active={tab === 'home' && selectedCategory === c.id}
                  collapsed={collapsed}
                  onClick={() => goCategory(c.id)}
                />
              )
            })}
          </nav>
        </div>

        {/* Collections */}
        {!collapsed && (
          <div>
            <div className="mb-1.5 flex items-center justify-between px-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-navy-400">
                Collections
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedCollectionId(null)
                  setTab('favourites')
                }}
                aria-label="Manage collections"
                className="text-xs font-medium text-sea-700 hover:underline dark:text-sea-300"
              >
                Manage
              </button>
            </div>
            {collections.length === 0 ? (
              <p className="px-2.5 text-xs text-navy-400">
                Group journals by rotation, ward, or project.
              </p>
            ) : (
              <nav aria-label="Custom collections" className="space-y-1">
                {collections.map((col) => (
                  <NavItem
                    key={col.id}
                    icon={<FolderOpen className="size-4" />}
                    label={col.name}
                    badge={col.journalIds.length}
                    active={tab === 'favourites' && selectedCollectionId === col.id}
                    collapsed={false}
                    onClick={() => goCollection(col.id)}
                  />
                ))}
              </nav>
            )}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="space-y-1 border-t border-mist-200 p-2.5 dark:border-navy-800">
        <NavItem
          icon={<Plus className="size-[18px]" />}
          label="Add Journal"
          active={false}
          collapsed={collapsed}
          onClick={() => openDialog({ type: 'journal-form' })}
        />
        <NavItem
          icon={<Share2 className="size-[18px]" />}
          label="Share & QR Code"
          active={false}
          collapsed={collapsed}
          onClick={() => openDialog({ type: 'share' })}
        />
        {!isInstalled && (
          <NavItem
            icon={<Download className="size-[18px]" />}
            label="Install App"
            active={false}
            collapsed={collapsed}
            onClick={() => openDialog({ type: 'install' })}
          />
        )}
        <NavItem
          icon={<Settings className="size-[18px]" />}
          label="Settings"
          active={tab === 'settings'}
          collapsed={collapsed}
          onClick={() => setTab('settings')}
        />
        {!collapsed && (
          <button
            type="button"
            onClick={() => openDialog({ type: 'shortcuts' })}
            className="mt-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-navy-400 hover:bg-mist-100 hover:text-navy-700 dark:hover:bg-navy-800 dark:hover:text-navy-200"
          >
            <Keyboard className="size-3.5" aria-hidden="true" />
            <span>Shortcuts</span>
            <kbd className="ml-auto rounded border border-mist-300 px-1.5 py-0.5 text-[10px] dark:border-navy-700">?</kbd>
          </button>
        )}
      </div>
    </aside>
  )
}

function NavItem({
  icon,
  label,
  badge,
  active,
  collapsed,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  badge?: number | string
  active: boolean
  collapsed: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={collapsed ? label : undefined}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition',
        collapsed && 'justify-center px-0',
        active
          ? 'bg-navy-800 text-white shadow-sm dark:bg-sea-400 dark:text-navy-950'
          : 'text-navy-700 hover:bg-mist-100 dark:text-navy-200 dark:hover:bg-navy-800',
      )}
    >
      <span className="shrink-0" aria-hidden="true">
        {icon}
      </span>
      {!collapsed && <span className="min-w-0 flex-1 truncate text-left">{label}</span>}
      {!collapsed && badge !== undefined && (
        <span
          className={cn(
            'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold',
            active
              ? 'bg-white/20 text-white dark:bg-navy-950/20 dark:text-navy-950'
              : 'bg-mist-100 text-navy-600 dark:bg-navy-800 dark:text-navy-300',
          )}
        >
          {badge}
        </span>
      )}
    </button>
  )
}
