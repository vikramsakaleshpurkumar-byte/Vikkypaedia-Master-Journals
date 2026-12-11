import { useMemo, useState } from 'react'
import {
  ArrowUpDown,
  Check,
  FolderOpen,
  FolderPlus,
  Heart,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { useAllJournals, useStore } from '../lib/store'
import { useUI } from '../lib/ui'
import { btnDanger, btnOutline, btnPrimary, chipOff, chipOn, cn, input, muted, sectionTitle } from '../lib/styles'
import { JournalGrid } from '../components/JournalGrid'

interface FavouritesViewProps {
  selectedCollectionId: string | null
  setSelectedCollectionId: (id: string | null) => void
  onBrowseAll: () => void
}

export function FavouritesView({
  selectedCollectionId,
  setSelectedCollectionId,
  onBrowseAll,
}: FavouritesViewProps) {
  const journals = useAllJournals()
  const favourites = useStore((s) => s.favourites)
  const setFavourites = useStore((s) => s.setFavourites)
  const collections = useStore((s) => s.collections)
  const createCollection = useStore((s) => s.createCollection)
  const renameCollection = useStore((s) => s.renameCollection)
  const deleteCollection = useStore((s) => s.deleteCollection)
  const toggleInCollection = useStore((s) => s.toggleInCollection)
  const setCollectionOrder = useStore((s) => s.setCollectionOrder)
  const view = useStore((s) => s.view)
  const toast = useUI((s) => s.toast)

  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameText, setRenameText] = useState('')
  const [pickingForId, setPickingForId] = useState<string | null>(null)
  const [reorderMode, setReorderMode] = useState(false)

  const journalMap = useMemo(() => new Map(journals.map((j) => [j.id, j])), [journals])
  const favJournals = useMemo(
    () => favourites.map((id) => journalMap.get(id)).filter((j): j is NonNullable<typeof j> => Boolean(j)),
    [favourites, journalMap],
  )

  const activeCollection = useMemo(
    () => collections.find((c) => c.id === selectedCollectionId) ?? null,
    [collections, selectedCollectionId],
  )

  const activeColJournals = useMemo(() => {
    if (!activeCollection) return []
    return activeCollection.journalIds
      .map((id) => journalMap.get(id))
      .filter((j): j is NonNullable<typeof j> => Boolean(j))
  }, [activeCollection, journalMap])

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = newName.trim()
    if (!trimmed) return
    const id = createCollection(trimmed)
    setNewName('')
    setCreating(false)
    setSelectedCollectionId(id)
    setPickingForId(id)
    toast(`Created collection "${trimmed}"`, 'success')
  }

  const handleRename = (e: React.FormEvent) => {
    e.preventDefault()
    if (!renamingId || !renameText.trim()) return
    renameCollection(renamingId, renameText.trim())
    setRenamingId(null)
    toast('Collection renamed', 'success')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sea-700 dark:text-sea-300">
            Personal Shelves
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 dark:text-white">
            Favourites & Collections
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className={btnPrimary}
        >
          <FolderPlus className="size-4" aria-hidden="true" />
          New Collection
        </button>
      </div>

      {/* Create collection form */}
      {creating && (
        <form onSubmit={handleCreate} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Collection name (e.g. NICU Rounds, Exam Prep, Genomics)"
            aria-label="New collection name"
            className={input}
            autoFocus
          />
          <div className="flex shrink-0 gap-2">
            <button type="submit" className={btnPrimary} disabled={!newName.trim()}>
              Create
            </button>
            <button type="button" onClick={() => setCreating(false)} className={btnOutline}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Shelf switcher pills */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6">
        <button
          type="button"
          onClick={() => {
            setSelectedCollectionId(null)
            setPickingForId(null)
          }}
          className={!activeCollection ? chipOn : chipOff}
        >
          <Heart className={cn('size-3.5', !activeCollection && 'fill-current')} aria-hidden="true" />
          Favourites ({favJournals.length})
        </button>
        {collections.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setSelectedCollectionId(c.id)
              setPickingForId(null)
            }}
            className={activeCollection?.id === c.id ? chipOn : chipOff}
          >
            <FolderOpen className="size-3.5" aria-hidden="true" />
            {c.name} ({c.journalIds.length})
          </button>
        ))}
      </div>

      {/* Active Shelf */}
      {!activeCollection ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className={sectionTitle}>My Favourite Journals</h2>
            {favJournals.length > 1 && (
              <button
                type="button"
                onClick={() => setReorderMode((v) => !v)}
                className={cn(reorderMode ? btnPrimary : btnOutline, 'min-h-9 px-3 text-xs sm:text-sm')}
              >
                {reorderMode ? (
                  <>
                    <Check className="size-4" aria-hidden="true" />
                    Done
                  </>
                ) : (
                  <>
                    <ArrowUpDown className="size-4" aria-hidden="true" />
                    Reorder
                  </>
                )}
              </button>
            )}
          </div>

          {favJournals.length === 0 ? (
            <div className="card flex flex-col items-center px-6 py-14 text-center">
              <Heart className="size-10 text-navy-300 dark:text-navy-600" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-navy-900 dark:text-white">
                No favourite journals yet
              </h3>
              <p className={cn('mt-1 max-w-sm text-sm', muted)}>
                Tap the heart icon on any journal cover to pin your go-to reading list right at the top of your library.
              </p>
              <button type="button" onClick={onBrowseAll} className={cn(btnPrimary, 'mt-4')}>
                Browse Library
              </button>
            </div>
          ) : (
            <JournalGrid
              journals={favJournals}
              view={view}
              reorderMode={reorderMode}
              onReorder={setFavourites}
            />
          )}
        </section>
      ) : (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {renamingId === activeCollection.id ? (
              <form onSubmit={handleRename} className="flex flex-1 items-center gap-2 max-w-md">
                <input
                  type="text"
                  value={renameText}
                  onChange={(e) => setRenameText(e.target.value)}
                  aria-label="Rename collection"
                  className={input}
                  autoFocus
                />
                <button type="submit" className={btnPrimary}>
                  Save
                </button>
                <button type="button" onClick={() => setRenamingId(null)} className={btnOutline}>
                  Cancel
                </button>
              </form>
            ) : (
              <h2 className={sectionTitle}>{activeCollection.name}</h2>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setPickingForId(pickingForId === activeCollection.id ? null : activeCollection.id)
                }
                className={cn(pickingForId === activeCollection.id ? btnPrimary : btnOutline, 'min-h-9 px-3 text-xs sm:text-sm')}
              >
                <Plus className="size-4" aria-hidden="true" />
                {pickingForId === activeCollection.id ? 'Done Selecting' : 'Edit Journals'}
              </button>
              {activeColJournals.length > 1 && (
                <button
                  type="button"
                  onClick={() => setReorderMode((v) => !v)}
                  className={cn(reorderMode ? btnPrimary : btnOutline, 'min-h-9 px-3 text-xs sm:text-sm')}
                >
                  <ArrowUpDown className="size-4" aria-hidden="true" />
                  {reorderMode ? 'Done' : 'Reorder'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setRenamingId(activeCollection.id)
                  setRenameText(activeCollection.name)
                }}
                aria-label="Rename collection"
                className={cn(btnOutline, 'min-h-9 px-3 text-xs sm:text-sm')}
              >
                <Pencil className="size-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const name = activeCollection.name
                  deleteCollection(activeCollection.id)
                  setSelectedCollectionId(null)
                  toast(`Deleted collection "${name}"`)
                }}
                aria-label="Delete collection"
                className={cn(btnDanger, 'min-h-9 px-3 text-xs sm:text-sm')}
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Inline picker */}
          {pickingForId === activeCollection.id && (
            <div className="card space-y-3 p-4">
              <p className="text-sm font-semibold text-navy-900 dark:text-white">
                Select journals for “{activeCollection.name}”
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {journals.map((j) => {
                  const checked = activeCollection.journalIds.includes(j.id)
                  return (
                    <label
                      key={j.id}
                      className={cn(
                        'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-sm transition',
                        checked
                          ? 'border-sea-500 bg-sea-50/70 font-semibold text-navy-900 dark:border-sea-400 dark:bg-sea-900/30 dark:text-white'
                          : 'border-mist-200 hover:bg-mist-50 dark:border-navy-700 dark:hover:bg-navy-800',
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleInCollection(activeCollection.id, j.id)}
                        className="size-4 accent-sea-600"
                      />
                      <span className="truncate">{j.name}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          )}

          {activeColJournals.length === 0 ? (
            <div className="card flex flex-col items-center px-6 py-12 text-center">
              <FolderOpen className="size-10 text-navy-300 dark:text-navy-600" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-navy-900 dark:text-white">
                This collection is empty
              </p>
              <p className={cn('mt-1 text-xs', muted)}>
                Click “Edit Journals” above to add journals to this collection.
              </p>
            </div>
          ) : (
            <JournalGrid
              journals={activeColJournals}
              view={view}
              reorderMode={reorderMode}
              onReorder={(ids) => setCollectionOrder(activeCollection.id, ids)}
            />
          )}
        </section>
      )}
    </div>
  )
}
