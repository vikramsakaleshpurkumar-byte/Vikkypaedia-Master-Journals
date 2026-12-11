import { useMemo, useState } from 'react'
import {
  ArrowUpDown,
  Clock,
  Heart,
  Plus,
  SearchX,
  Sparkles,
  Check,
} from 'lucide-react'
import { CATEGORIES, type CategoryId } from '../data/journals'
import { statusOf, useAllJournals, useStore, useThisWeek } from '../lib/store'
import { useUI } from '../lib/ui'
import { btnOutline, btnPrimary, chipOff, chipOn, cn, muted, sectionTitle } from '../lib/styles'
import { JournalCard } from '../components/JournalCard'
import { JournalGrid } from '../components/JournalGrid'
import { WeeklyProgressCard } from '../components/WeeklyProgressCard'

interface HomeViewProps {
  search: string
  setSearch: (v: string) => void
  selectedCategory: CategoryId | 'all' | 'unvisited'
  setSelectedCategory: (c: CategoryId | 'all' | 'unvisited') => void
  onOpenTracker: () => void
  onOpenFavourites: () => void
}

export function HomeView({
  search,
  setSearch,
  selectedCategory,
  setSelectedCategory,
  onOpenTracker,
  onOpenFavourites,
}: HomeViewProps) {
  const [reorderMode, setReorderMode] = useState(false)
  const journals = useAllJournals()
  const week = useThisWeek()
  const view = useStore((s) => s.view)
  const favourites = useStore((s) => s.favourites)
  const recentIds = useStore((s) => s.recent)
  const setOrder = useStore((s) => s.setOrder)
  const openDialog = useUI((s) => s.openDialog)
  const toast = useUI((s) => s.toast)

  const journalMap = useMemo(() => new Map(journals.map((j) => [j.id, j])), [journals])
  const favJournals = useMemo(
    () => favourites.map((id) => journalMap.get(id)).filter((j): j is NonNullable<typeof j> => Boolean(j)),
    [favourites, journalMap],
  )
  const recentJournals = useMemo(
    () => recentIds.map((id) => journalMap.get(id)).filter((j): j is NonNullable<typeof j> => Boolean(j)),
    [recentIds, journalMap],
  )

  const q = search.trim().toLowerCase()

  const filtered = useMemo(() => {
    return journals.filter((j) => {
      if (selectedCategory === 'unvisited' && statusOf(week, j.id) !== 'unvisited') return false
      if (selectedCategory !== 'all' && selectedCategory !== 'unvisited' && j.category !== selectedCategory)
        return false
      if (!q) return true
      return (
        j.name.toLowerCase().includes(q) ||
        j.shortName.toLowerCase().includes(q) ||
        j.publisher.toLowerCase().includes(q) ||
        j.latestLabel.toLowerCase().includes(q) ||
        (j.tags ?? []).some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [journals, selectedCategory, q, week])

  const unvisitedCount = useMemo(
    () => journals.filter((j) => statusOf(week, j.id) === 'unvisited').length,
    [journals, week],
  )

  const customCount = useMemo(() => journals.filter((j) => j.category === 'custom').length, [journals])

  const handleReorder = (newVisibleIds: string[]) => {
    if (selectedCategory === 'all' && !q) {
      setOrder(newVisibleIds)
      return
    }
    // Splice reordered subset back into global order
    const allIds = journals.map((j) => j.id)
    const visibleSet = new Set(newVisibleIds)
    let cursor = 0
    const merged = allIds.map((id) => (visibleSet.has(id) ? newVisibleIds[cursor++] : id))
    setOrder(merged)
  }

  const showHomeShelves = !q && selectedCategory === 'all' && !reorderMode

  return (
    <div className="space-y-8">
      {/* Hero banner + Tagline */}
      {showHomeShelves && (
        <div className="space-y-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sea-700 dark:text-sea-300">
                Vikkypaedia Journal Assist · JournalConnect
              </p>
              <h1 className="mt-1 font-[family-name:var(--font-serif)] text-2xl font-bold tracking-tight text-navy-900 dark:text-white sm:text-[28px]">
                Stay Curious. Stay Updated. Stay Ahead.
              </h1>
            </div>
            <button
              type="button"
              onClick={() => openDialog({ type: 'journal-form' })}
              className={cn(btnOutline, 'self-start sm:self-auto')}
            >
              <Plus className="size-4" aria-hidden="true" />
              Add Journal
            </button>
          </div>

          <WeeklyProgressCard
            onOpenTracker={onOpenTracker}
            onFilterUnvisited={() => setSelectedCategory('unvisited')}
          />
        </div>
      )}

      {/* My Favourite Journals Shelf */}
      {showHomeShelves && favJournals.length > 0 && (
        <section aria-label="My favourite journals" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className={cn(sectionTitle, 'flex items-center gap-2')}>
              <Heart className="size-4.5 fill-rose-600 text-rose-600" aria-hidden="true" />
              My Favourite Journals
            </h2>
            <button
              type="button"
              onClick={onOpenFavourites}
              className="text-sm font-semibold text-sea-700 hover:underline dark:text-sea-300"
            >
              View all ({favJournals.length})
            </button>
          </div>
          <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
            {favJournals.map((j) => (
              <JournalCard key={j.id} journal={j} compact />
            ))}
          </div>
        </section>
      )}

      {/* Recently Visited Shelf */}
      {showHomeShelves && recentJournals.length > 0 && (
        <section aria-label="Recently visited journals" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className={cn(sectionTitle, 'flex items-center gap-2')}>
              <Clock className="size-4.5 text-sea-600 dark:text-sea-400" aria-hidden="true" />
              Recently Visited
            </h2>
            <span className={cn('text-xs', muted)}>Quick resume</span>
          </div>
          <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
            {recentJournals.slice(0, 8).map((j) => (
              <JournalCard key={j.id} journal={j} compact />
            ))}
          </div>
        </section>
      )}

      {/* Library Filter & Controls */}
      <section aria-label="Complete journal library" className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className={sectionTitle}>
              {selectedCategory === 'all'
                ? 'Journal Library'
                : selectedCategory === 'unvisited'
                  ? 'Unvisited This Week'
                  : CATEGORIES.find((c) => c.id === selectedCategory)?.label}
            </h2>
            <p className={cn('text-xs sm:text-sm', muted)}>
              Tap any cover to open its official Latest Articles or Online First page directly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !reorderMode
                setReorderMode(next)
                if (next) toast('Drag journal handles to rearrange your shelf')
              }}
              aria-pressed={reorderMode}
              className={cn(reorderMode ? btnPrimary : btnOutline, 'min-h-9 px-3 text-xs sm:text-sm')}
            >
              {reorderMode ? (
                <>
                  <Check className="size-4" aria-hidden="true" />
                  Done Reordering
                </>
              ) : (
                <>
                  <ArrowUpDown className="size-4" aria-hidden="true" />
                  Reorder
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => openDialog({ type: 'journal-form' })}
              className={cn(btnOutline, 'min-h-9 px-3 text-xs sm:hidden')}
            >
              <Plus className="size-4" aria-hidden="true" />
              Add
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div
          role="tablist"
          aria-label="Filter by specialty"
          className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={selectedCategory === 'all' ? chipOn : chipOff}
          >
            All ({journals.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'unvisited'}
            onClick={() => setSelectedCategory('unvisited')}
            className={selectedCategory === 'unvisited' ? chipOn : chipOff}
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            Unvisited ({unvisitedCount})
          </button>
          {CATEGORIES.map((c) => {
            if (c.id === 'custom' && customCount === 0) return null
            const count = journals.filter((j) => j.category === c.id).length
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={selectedCategory === c.id ? chipOn : chipOff}
              >
                {c.short} ({count})
              </button>
            )
          })}
        </div>

        {/* Empty State */}
        {filtered.length === 0 ? (
          <div className="card flex flex-col items-center justify-center px-6 py-14 text-center">
            <SearchX className="size-10 text-navy-300 dark:text-navy-600" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-navy-900 dark:text-white">
              {selectedCategory === 'unvisited' && !q
                ? 'All caught up for this week!'
                : 'No matching journals found'}
            </h3>
            <p className={cn('mt-1 max-w-sm text-sm', muted)}>
              {selectedCategory === 'unvisited' && !q
                ? 'You have visited every journal in your library this week. Great habit!'
                : 'Try a different keyword or add this journal to your personal library.'}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {(q || selectedCategory !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('')
                    setSelectedCategory('all')
                  }}
                  className={btnOutline}
                >
                  Show all journals
                </button>
              )}
              <button
                type="button"
                onClick={() => openDialog({ type: 'journal-form' })}
                className={btnPrimary}
              >
                <Plus className="size-4" aria-hidden="true" />
                Add Custom Journal
              </button>
            </div>
          </div>
        ) : showHomeShelves ? (
          /* Clean newsstand shelves grouped by specialty */
          <div className="space-y-9">
            {CATEGORIES.map((cat) => {
              const items = filtered.filter((j) => j.category === cat.id)
              if (items.length === 0) return null
              return (
                <div
                  key={cat.id}
                  className="space-y-4 border-b border-mist-200/80 pb-8 last:border-b-0 last:pb-0 dark:border-navy-800/80"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-base font-bold tracking-tight text-navy-900 dark:text-white sm:text-[17px]">
                      {cat.label}
                    </h3>
                    <span className={cn('shrink-0 text-xs font-medium', muted)}>
                      {items.length} {items.length === 1 ? 'journal' : 'journals'}
                    </span>
                  </div>
                  <JournalGrid journals={items} view={view} />
                </div>
              )
            })}
          </div>
        ) : (
          /* Flat (and optionally drag-sortable) grid or list */
          <JournalGrid
            journals={filtered}
            view={view}
            reorderMode={reorderMode}
            onReorder={handleReorder}
          />
        )}
      </section>
    </div>
  )
}
