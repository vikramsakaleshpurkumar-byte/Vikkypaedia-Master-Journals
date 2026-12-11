import { useMemo, useState } from 'react'
import {
  Calendar,
  Check,
  CheckCheck,
  Circle,
  ExternalLink,
  History,
  Target,
} from 'lucide-react'
import { statusOf, useAllJournals, useStore, useThisWeek, weekStats } from '../lib/store'
import { handleJournalClick, urlFor } from '../lib/links'
import { daysLeftInWeek, fullDate, relativeDate, weekKey, weekRangeLabel } from '../lib/week'
import { btnOutline, chipOff, chipOn, cn, muted, sectionTitle } from '../lib/styles'
import { Cover } from '../components/Cover'

type TrackerFilter = 'all' | 'unvisited' | 'visited' | 'reviewed'

export function TrackerView() {
  const [filter, setFilter] = useState<TrackerFilter>('all')
  const journals = useAllJournals()
  const week = useThisWeek()
  const weeks = useStore((s) => s.weeks)
  const lastVisited = useStore((s) => s.lastVisited)
  const weeklyGoal = useStore((s) => s.weeklyGoal)
  const setWeeklyGoal = useStore((s) => s.setWeeklyGoal)
  const toggleReviewed = useStore((s) => s.toggleReviewed)

  const currentKey = weekKey()
  const ids = useMemo(() => journals.map((j) => j.id), [journals])
  const stats = weekStats(week, ids)
  const target = Math.max(1, weeklyGoal ?? stats.total)
  const visitPct = Math.min(100, Math.round((stats.visited / target) * 100))
  const reviewPct = Math.min(100, Math.round((stats.reviewed / target) * 100))
  const unvisitedCount = stats.total - stats.visited
  const visitedOnlyCount = stats.visited - stats.reviewed

  const filtered = useMemo(() => {
    return journals.filter((j) => {
      const s = statusOf(week, j.id)
      if (filter === 'unvisited') return s === 'unvisited'
      if (filter === 'visited') return s === 'visited'
      if (filter === 'reviewed') return s === 'reviewed'
      return true
    })
  }, [journals, week, filter])

  // Past weeks history (sorted newest first, excluding current week)
  const pastWeeks = useMemo(() => {
    return Object.entries(weeks)
      .filter(([k]) => k !== currentKey)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([k, log]) => {
        const s = weekStats(log, ids)
        const vCount = Object.keys(log.visits).length
        const rCount = Object.keys(log.reviewed).length
        return {
          key: k,
          label: weekRangeLabel(k),
          visited: Math.max(s.visited, vCount),
          reviewed: Math.max(s.reviewed, rCount),
          pct: Math.min(100, Math.round((Math.max(s.visited, vCount) / target) * 100)),
        }
      })
  }, [weeks, currentKey, ids, target])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sea-700 dark:text-sea-300">
            Weekly Reading Habit
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 dark:text-white">
            Weekly Reading Tracker
          </h1>
          <p className={cn('mt-0.5 text-sm', muted)}>
            Week of {weekRangeLabel(currentKey)} · {daysLeftInWeek()} {daysLeftInWeek() === 1 ? 'day' : 'days'} remaining · Resets every Monday
          </p>
        </div>
      </div>

      {/* Summary Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-navy-500 dark:text-navy-300">
            Visited This Week
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-navy-900 dark:text-white">
              {stats.visited}
            </span>
            <span className={cn('text-sm font-medium', muted)}>of {stats.total} journals ({visitPct}%)</span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-mist-200 dark:bg-navy-800">
            <div className="h-full rounded-full bg-sea-500 transition-all duration-500" style={{ width: `${visitPct}%` }} />
          </div>
          <p className={cn('mt-2 text-xs', muted)}>
            Recorded automatically when you open a journal.
          </p>
        </div>

        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-navy-500 dark:text-navy-300">
            Completed Review
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-emerald-700 dark:text-emerald-400">
              {stats.reviewed}
            </span>
            <span className={cn('text-sm font-medium', muted)}>of {target} goal ({reviewPct}%)</span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-mist-200 dark:bg-navy-800">
            <div className="h-full rounded-full bg-emerald-600 transition-all duration-500 dark:bg-emerald-400" style={{ width: `${reviewPct}%` }} />
          </div>
          <p className={cn('mt-2 text-xs', muted)}>
            Mark a journal reviewed after scanning its latest TOC.
          </p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-navy-500 dark:text-navy-300">
              Weekly Goal
            </span>
            <Target className="size-4 text-sea-600 dark:text-sea-400" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-center gap-3">
            <input
              type="range"
              min={1}
              max={Math.max(stats.total, 24)}
              value={weeklyGoal ?? stats.total}
              onChange={(e) => setWeeklyGoal(Number(e.target.value))}
              aria-label="Weekly journal reading goal"
              className="flex-1 accent-sea-600"
            />
            <span className="w-10 text-right text-lg font-bold text-navy-900 dark:text-white">
              {weeklyGoal ?? stats.total}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className={muted}>journals / week</span>
            {weeklyGoal !== null && (
              <button
                type="button"
                onClick={() => setWeeklyGoal(null)}
                className="font-semibold text-sea-700 hover:underline dark:text-sea-300"
              >
                Use full library ({stats.total})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Checklist Section */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className={sectionTitle}>This Week’s Journal Checklist</h2>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', label: `All (${stats.total})` },
                { id: 'unvisited', label: `Unvisited (${unvisitedCount})` },
                { id: 'visited', label: `Visited only (${visitedOnlyCount})` },
                { id: 'reviewed', label: `Reviewed (${stats.reviewed})` },
              ] as { id: TrackerFilter; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={filter === f.id ? chipOn : chipOff}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="card divide-y divide-mist-200 overflow-hidden dark:divide-navy-800">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-navy-500 dark:text-navy-300">
              No journals in this status category yet.
            </div>
          ) : (
            filtered.map((j) => {
              const s = statusOf(week, j.id)
              const visits = week.visits[j.id]?.length ?? 0
              const last = lastVisited[j.id]
              const href = urlFor(j, 'latest')

              return (
                <div
                  key={j.id}
                  className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => handleJournalClick(e, j)}
                      className="w-10 shrink-0 overflow-hidden rounded shadow-sm ring-1 ring-navy-950/10"
                    >
                      <Cover journal={j} />
                    </a>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => handleJournalClick(e, j)}
                          className="truncate text-sm font-semibold text-navy-900 hover:text-sea-700 dark:text-white dark:hover:text-sea-300"
                        >
                          {j.name}
                        </a>
                        {s === 'reviewed' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            <CheckCheck className="size-3" />
                            Reviewed
                          </span>
                        ) : s === 'visited' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-sea-100 px-2 py-0.5 text-[11px] font-semibold text-sea-800 dark:bg-sea-900/70 dark:text-sea-200">
                            <Check className="size-3" />
                            Visited ({visits}×)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-mist-100 px-2 py-0.5 text-[11px] font-medium text-navy-500 dark:bg-navy-800 dark:text-navy-300">
                            <Circle className="size-2.5" />
                            Not visited
                          </span>
                        )}
                      </div>
                      <div className={cn('mt-0.5 text-xs', muted)} title={fullDate(last)}>
                        Last visited: {relativeDate(last)}
                        {week.reviewed[j.id] && ` · Reviewed ${relativeDate(week.reviewed[j.id])}`}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => handleJournalClick(e, j)}
                      className={cn(btnOutline, 'min-h-9 px-3 text-xs')}
                    >
                      Open Latest
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => toggleReviewed(j.id)}
                      aria-pressed={s === 'reviewed'}
                      className={cn(
                        'btn min-h-9 px-3 text-xs',
                        s === 'reviewed'
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'border border-mist-300 bg-white text-navy-800 hover:bg-mist-100 dark:border-navy-600 dark:bg-navy-900 dark:text-navy-100 dark:hover:bg-navy-800',
                      )}
                    >
                      <CheckCheck className="size-3.5" aria-hidden="true" />
                      {s === 'reviewed' ? 'Reviewed' : 'Mark Reviewed'}
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </section>

      {/* Previous Weeks History */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <History className="size-5 text-sea-600 dark:text-sea-400" aria-hidden="true" />
          <h2 className={sectionTitle}>Previous Weeks’ Reading History</h2>
        </div>

        {pastWeeks.length === 0 ? (
          <div className="card p-6 text-sm text-navy-500 dark:text-navy-300">
            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 size-5 shrink-0 text-sea-600 dark:text-sea-400" aria-hidden="true" />
              <div>
                <p className="font-semibold text-navy-900 dark:text-white">
                  Your weekly archive starts next Monday
                </p>
                <p className="mt-1">
                  Every Monday, JournalConnect automatically begins a fresh reading week while preserving all previous weeks’ visited and reviewed counts locally on your device.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="card divide-y divide-mist-200 dark:divide-navy-800">
            {pastWeeks.map((w) => (
              <div key={w.key} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-sm font-semibold text-navy-900 dark:text-white">{w.label}</div>
                  <div className={cn('text-xs', muted)}>
                    {w.visited} visited · {w.reviewed} marked reviewed
                  </div>
                </div>
                <div className="flex items-center gap-3 sm:w-56">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-mist-200 dark:bg-navy-800">
                    <div className="h-full rounded-full bg-sea-600 dark:bg-sea-400" style={{ width: `${w.pct}%` }} />
                  </div>
                  <span className="w-10 text-right text-xs font-bold text-navy-800 dark:text-navy-100">
                    {w.pct}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
