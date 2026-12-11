import { memo } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  Check,
  CheckCheck,
  ExternalLink,
  GripVertical,
  Heart,
  MoreHorizontal,
} from 'lucide-react'
import type { Journal } from '../data/journals'
import { handleJournalClick, urlFor } from '../lib/links'
import { statusOf, useStore, useThisWeek } from '../lib/store'
import { useUI } from '../lib/ui'
import { relativeDate } from '../lib/week'
import { cn, iconBtn } from '../lib/styles'
import { Cover } from './Cover'

interface CardProps {
  journal: Journal
  reorderMode?: boolean
  compact?: boolean
}

export const JournalCard = memo(function JournalCard({ journal, reorderMode = false, compact = false }: CardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: journal.id,
    disabled: !reorderMode,
  })

  const week = useThisWeek()
  const lastVisited = useStore((s) => s.lastVisited[journal.id])
  const isFav = useStore((s) => s.favourites.includes(journal.id))
  const toggleFavourite = useStore((s) => s.toggleFavourite)
  const toggleReviewed = useStore((s) => s.toggleReviewed)
  const openDialog = useUI((s) => s.openDialog)
  const toast = useUI((s) => s.toast)

  const status = statusOf(week, journal.id)
  const href = urlFor(journal, 'latest')

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={cn(
        'group relative flex flex-col',
        isDragging && 'z-30 opacity-80',
        compact && 'w-32 shrink-0 sm:w-36',
      )}
    >
      {/* Book cover wrapper */}
      <div className="relative">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            if (reorderMode) {
              e.preventDefault()
              return
            }
            handleJournalClick(e, journal)
          }}
          aria-label={`Open ${journal.name} – ${journal.latestLabel} (opens in new tab)`}
          className={cn(
            'block overflow-hidden rounded-[5px] shadow-[var(--shadow-book)] ring-1 ring-navy-950/12 transition-all duration-200 dark:ring-white/12',
            !reorderMode && 'hover:-translate-y-1.5 hover:shadow-[var(--shadow-book-lift)] focus-visible:-translate-y-1',
          )}
        >
          <Cover journal={journal} />
        </a>

        {/* Top-left: Compact Visited / Reviewed green tick badge (unobtrusive over real covers) */}
        {status !== 'unvisited' && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              toggleReviewed(journal.id)
              toast(
                status === 'reviewed'
                  ? `Unmarked ${journal.shortName} as reviewed`
                  : `Marked ${journal.shortName} as reviewed this week`,
                'success',
              )
            }}
            title={
              status === 'reviewed'
                ? 'Reviewed this week (click to unmark)'
                : 'Visited this week (click to mark as reviewed)'
            }
            aria-label={
              status === 'reviewed'
                ? `${journal.name}: reviewed this week`
                : `${journal.name}: visited this week, mark as reviewed`
            }
            className={cn(
              'animate-[var(--animate-pop)] absolute left-1.5 top-1.5 inline-flex size-6 items-center justify-center rounded-full text-white shadow-md ring-2 ring-white/95 transition hover:scale-105 dark:ring-navy-900',
              status === 'reviewed' ? 'bg-emerald-600' : 'bg-emerald-500',
            )}
          >
            {status === 'reviewed' ? (
              <CheckCheck className="size-3.5" aria-hidden="true" />
            ) : (
              <Check className="size-3.5" aria-hidden="true" />
            )}
          </button>
        )}

        {/* Top-right: Favourite & Details buttons (or Drag handle in reorder mode) */}
        {reorderMode ? (
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Drag to reorder ${journal.name}`}
            className="absolute right-2 top-2 inline-flex size-8 cursor-grab items-center justify-center rounded-full bg-navy-900/90 text-white shadow-md active:cursor-grabbing"
          >
            <GripVertical className="size-4" aria-hidden="true" />
          </button>
        ) : (
          <div className="absolute right-1.5 top-1.5 flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                toggleFavourite(journal.id)
                toast(isFav ? `Removed ${journal.shortName} from favourites` : `Added ${journal.shortName} to favourites`)
              }}
              aria-pressed={isFav}
              aria-label={isFav ? `Remove ${journal.name} from favourites` : `Add ${journal.name} to favourites`}
              className={cn(
                'inline-flex size-8 items-center justify-center rounded-full backdrop-blur-sm transition active:scale-90',
                isFav
                  ? 'bg-white/95 text-rose-600 shadow-sm dark:bg-navy-900/95'
                  : 'bg-navy-950/40 text-white opacity-90 hover:bg-navy-950/65 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100',
              )}
            >
              <Heart className={cn('size-4', isFav && 'fill-current')} aria-hidden="true" />
            </button>
            {!compact && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  openDialog({ type: 'details', id: journal.id })
                }}
                aria-label={`More options for ${journal.name}`}
                className="inline-flex size-8 items-center justify-center rounded-full bg-navy-950/40 text-white opacity-90 backdrop-blur-sm transition hover:bg-navy-950/65 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
              >
                <MoreHorizontal className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Subtle newsstand shelf shadow */}
      <div className="mx-1.5 mt-2 h-[3px] rounded-full bg-navy-950/[0.08] dark:bg-black/45" aria-hidden="true" />

      {/* Clean caption below cover */}
      <div className="mt-2 flex flex-1 flex-col gap-0.5 px-0.5">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            if (reorderMode) {
              e.preventDefault()
              return
            }
            handleJournalClick(e, journal)
          }}
          className="line-clamp-2 text-[13px] font-semibold leading-snug text-navy-900 transition hover:text-sea-700 dark:text-navy-50 dark:hover:text-sea-300"
        >
          {journal.name}
        </a>
        {!compact && (
          <div className="mt-auto flex items-center justify-between gap-2 pt-0.5 text-[11px] text-navy-500 dark:text-navy-300">
            <span className="truncate">
              {status === 'reviewed'
                ? lastVisited
                  ? `Reviewed · ${relativeDate(lastVisited)}`
                  : 'Reviewed this week'
                : status === 'visited'
                  ? `Visited · ${relativeDate(lastVisited)}`
                  : lastVisited
                    ? `Last: ${relativeDate(lastVisited)}`
                    : journal.latestLabel}
            </span>
          </div>
        )}
      </div>
    </article>
  )
})

export const JournalRow = memo(function JournalRow({ journal, reorderMode = false }: CardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: journal.id,
    disabled: !reorderMode,
  })

  const week = useThisWeek()
  const lastVisited = useStore((s) => s.lastVisited[journal.id])
  const isFav = useStore((s) => s.favourites.includes(journal.id))
  const toggleFavourite = useStore((s) => s.toggleFavourite)
  const toggleReviewed = useStore((s) => s.toggleReviewed)
  const openDialog = useUI((s) => s.openDialog)
  const toast = useUI((s) => s.toast)

  const status = statusOf(week, journal.id)
  const href = urlFor(journal, 'latest')

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'card flex items-center gap-3 p-2.5 transition hover:border-navy-300 dark:hover:border-navy-600 sm:gap-4 sm:p-3',
        isDragging && 'z-30 opacity-80 shadow-lg',
      )}
    >
      {reorderMode && (
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder ${journal.name}`}
          className="inline-flex size-9 shrink-0 cursor-grab items-center justify-center rounded-lg text-navy-500 hover:bg-mist-100 active:cursor-grabbing dark:text-navy-300 dark:hover:bg-navy-800"
        >
          <GripVertical className="size-4" aria-hidden="true" />
        </button>
      )}

      {/* Mini cover */}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => handleJournalClick(e, journal)}
        aria-label={`Open ${journal.name} – ${journal.latestLabel}`}
        className="w-11 shrink-0 overflow-hidden rounded shadow-sm ring-1 ring-navy-950/10 transition hover:scale-105 sm:w-12"
      >
        <Cover journal={journal} />
      </a>

      {/* Meta */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => handleJournalClick(e, journal)}
            className="truncate text-sm font-semibold text-navy-900 hover:text-sea-700 dark:text-white dark:hover:text-sea-300 sm:text-[15px]"
          >
            {journal.name}
          </a>
          {status === 'reviewed' && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <CheckCheck className="size-3" aria-hidden="true" />
              Reviewed
            </span>
          )}
          {status === 'visited' && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Check className="size-3" aria-hidden="true" />
              Visited
            </span>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-navy-500 dark:text-navy-300">
          <span className="truncate">{journal.publisher}</span>
          <span aria-hidden="true">·</span>
          <span className="text-sea-700 dark:text-sea-300">{journal.latestLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{lastVisited ? `Last visited ${relativeDate(lastVisited)}` : 'Not visited yet'}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => {
            toggleReviewed(journal.id)
            toast(
              status === 'reviewed'
                ? `Unmarked ${journal.shortName} as reviewed`
                : `Marked ${journal.shortName} as reviewed`,
              'success',
            )
          }}
          title={status === 'reviewed' ? 'Unmark reviewed' : 'Mark as reviewed this week'}
          aria-pressed={status === 'reviewed'}
          aria-label={status === 'reviewed' ? `Unmark ${journal.name} as reviewed` : `Mark ${journal.name} as reviewed`}
          className={cn(
            iconBtn,
            status === 'reviewed' && 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300',
          )}
        >
          <CheckCheck className="size-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => {
            toggleFavourite(journal.id)
            toast(isFav ? `Removed ${journal.shortName} from favourites` : `Added ${journal.shortName} to favourites`)
          }}
          aria-pressed={isFav}
          aria-label={isFav ? `Remove ${journal.name} from favourites` : `Add ${journal.name} to favourites`}
          className={cn(iconBtn, isFav && 'text-rose-600 dark:text-rose-400')}
        >
          <Heart className={cn('size-4', isFav && 'fill-current')} aria-hidden="true" />
        </button>

        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => handleJournalClick(e, journal)}
          aria-label={`Open ${journal.name} latest articles`}
          className={cn(iconBtn, 'hidden sm:inline-flex')}
        >
          <ExternalLink className="size-4" aria-hidden="true" />
        </a>

        <button
          type="button"
          onClick={() => openDialog({ type: 'details', id: journal.id })}
          aria-label={`Details and links for ${journal.name}`}
          className={iconBtn}
        >
          <MoreHorizontal className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
})
