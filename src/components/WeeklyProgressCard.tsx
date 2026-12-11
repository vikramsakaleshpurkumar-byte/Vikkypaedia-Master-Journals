import { ArrowRight, Calendar, CheckCheck, Eye, Sparkles } from 'lucide-react'
import { useAllJournals, useStore, useThisWeek, weekStats } from '../lib/store'
import { daysLeftInWeek, weekKey, weekRangeLabel } from '../lib/week'
import { btnOutline, btnPrimary } from '../lib/styles'

interface Props {
  onOpenTracker: () => void
  onFilterUnvisited: () => void
}

export function WeeklyProgressCard({ onOpenTracker, onFilterUnvisited }: Props) {
  const journals = useAllJournals()
  const week = useThisWeek()
  const weeklyGoal = useStore((s) => s.weeklyGoal)

  const ids = journals.map((j) => j.id)
  const { visited, reviewed, total } = weekStats(week, ids)
  const target = Math.max(1, weeklyGoal ?? total)
  const visitPct = Math.min(100, Math.round((visited / target) * 100))
  const reviewPct = Math.min(100, Math.round((reviewed / target) * 100))
  const unvisitedCount = Math.max(0, total - visited)
  const daysLeft = daysLeftInWeek()
  const wkLabel = weekRangeLabel(weekKey())

  const goalMet = visited >= target

  return (
    <section
      aria-label="Weekly reading progress"
      className="card relative overflow-hidden p-5 sm:p-6"
    >
      <div
        className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-sea-400/10 blur-2xl dark:bg-sea-400/15"
        aria-hidden="true"
      />

      <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          {/* Circular progress ring */}
          <div className="relative flex size-16 shrink-0 items-center justify-center sm:size-[72px]">
            <svg className="-rotate-90 size-full" viewBox="0 0 64 64" aria-hidden="true">
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                strokeWidth="6"
                className="stroke-mist-200 dark:stroke-navy-800"
              />
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 26}
                strokeDashoffset={2 * Math.PI * 26 * (1 - visitPct / 100)}
                className="stroke-sea-600 transition-all duration-500 dark:stroke-sea-400"
              />
            </svg>
            <span className="absolute text-sm font-bold text-navy-900 dark:text-white">{visitPct}%</span>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-navy-500 dark:text-navy-300">
              <span className="inline-flex items-center gap-1">
                <Calendar className="size-3.5" aria-hidden="true" />
                Week of {wkLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {daysLeft === 1 ? 'Resets tomorrow (Mon)' : `${daysLeft} days left`}
              </span>
            </div>

            <h2 className="mt-1 text-base font-bold text-navy-900 dark:text-white sm:text-lg">
              {visited} of {total} journals visited this week
              {weeklyGoal && weeklyGoal !== total && (
                <span className="ml-1.5 text-sm font-medium text-navy-500 dark:text-navy-300">
                  (Goal: {weeklyGoal})
                </span>
              )}
            </h2>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-navy-600 dark:text-navy-200">
              <span className="inline-flex items-center gap-1.5">
                <Eye className="size-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <strong>{visited}</strong> visited
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCheck className="size-3.5 text-sea-600 dark:text-sea-400" aria-hidden="true" />
                <strong>{reviewed}</strong> reviewed ({reviewPct}%)
              </span>
              {goalMet ? (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  Weekly goal reached!
                </span>
              ) : (
                <span>
                  <strong>{unvisitedCount}</strong> unvisited
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {unvisitedCount > 0 && (
            <button type="button" onClick={onFilterUnvisited} className={btnOutline}>
              Unvisited ({unvisitedCount})
            </button>
          )}
          <button type="button" onClick={onOpenTracker} className={btnPrimary}>
            Weekly Tracker
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Dual-layer progress bar (visited vs reviewed) */}
      <div className="mt-4">
        <div
          className="relative h-2 w-full overflow-hidden rounded-full bg-mist-200 dark:bg-navy-800"
          role="progressbar"
          aria-valuenow={visitPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Weekly reading progress: ${visitPct}% visited, ${reviewPct}% reviewed`}
        >
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-sea-400/55 transition-all duration-500 dark:bg-sea-400/40"
            style={{ width: `${visitPct}%` }}
          />
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-emerald-600 transition-all duration-500 dark:bg-emerald-400"
            style={{ width: `${reviewPct}%` }}
          />
        </div>
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] text-navy-500 dark:text-navy-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="size-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              Reviewed
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-2 rounded-full bg-sea-400/65" />
              Visited
            </span>
          </div>
          <span>New reading week starts every Monday</span>
        </div>
      </div>
    </section>
  )
}
