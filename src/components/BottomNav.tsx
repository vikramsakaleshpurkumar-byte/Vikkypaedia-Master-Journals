import { CalendarCheck2, Heart, Home, Settings } from 'lucide-react'
import type { TabId } from './Sidebar'
import { useAllJournals, useStore, useThisWeek, weekStats } from '../lib/store'
import { cn } from '../lib/styles'

interface BottomNavProps {
  tab: TabId
  setTab: (t: TabId) => void
}

export function BottomNav({ tab, setTab }: BottomNavProps) {
  const favCount = useStore((s) => s.favourites.length)
  const journals = useAllJournals()
  const week = useThisWeek()
  const stats = weekStats(week, journals.map((j) => j.id))
  const pct = stats.total ? Math.round((stats.visited / stats.total) * 100) : 0

  const items: { id: TabId; label: string; icon: React.ReactNode; badge?: string | number }[] = [
    { id: 'home', label: 'Home', icon: <Home className="size-5" /> },
    { id: 'favourites', label: 'Favourites', icon: <Heart className="size-5" />, badge: favCount || undefined },
    { id: 'tracker', label: 'Tracker', icon: <CalendarCheck2 className="size-5" />, badge: `${pct}%` },
    { id: 'settings', label: 'Settings', icon: <Settings className="size-5" /> },
  ]

  return (
    <nav
      aria-label="Mobile navigation"
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-mist-200 bg-white/95 backdrop-blur-md dark:border-navy-800 dark:bg-navy-900/95 lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-4 px-2 py-1.5">
        {items.map((item) => {
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-semibold transition',
                active
                  ? 'text-navy-900 dark:text-sea-300'
                  : 'text-navy-500 hover:text-navy-800 dark:text-navy-400 dark:hover:text-navy-200',
              )}
            >
              <span
                className={cn(
                  'relative inline-flex items-center justify-center rounded-full px-3 py-1 transition',
                  active && 'bg-sea-100 text-navy-900 dark:bg-sea-900/70 dark:text-sea-200',
                )}
              >
                {item.icon}
                {item.badge !== undefined && (
                  <span className="absolute -right-1 -top-0.5 rounded-full bg-navy-800 px-1.5 text-[9px] font-bold leading-4 text-white dark:bg-sea-400 dark:text-navy-950">
                    {item.badge}
                  </span>
                )}
              </span>
              <span>{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
