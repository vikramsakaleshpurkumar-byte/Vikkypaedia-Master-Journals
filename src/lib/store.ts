import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { JOURNALS, type Journal } from '../data/journals'
import { weekKey } from './week'

export type ThemePref = 'light' | 'dark' | 'system'
export type ViewMode = 'grid' | 'list'

export interface Collection {
  id: string
  name: string
  journalIds: string[]
  createdAt: string
}

export interface WeekLog {
  /** journalId -> ISO timestamps of each visit this week */
  visits: Record<string, string[]>
  /** journalId -> ISO timestamp when marked as reviewed */
  reviewed: Record<string, string>
}

export interface PersistedState {
  theme: ThemePref
  view: ViewMode
  weeklyGoal: number | null // null = whole library
  favourites: string[]
  order: string[]
  customJournals: Journal[]
  collections: Collection[]
  weeks: Record<string, WeekLog>
  lastVisited: Record<string, string>
  recent: string[]
  sidebarCollapsed: boolean
}

interface Actions {
  recordVisit: (id: string) => void
  toggleReviewed: (id: string) => void
  toggleFavourite: (id: string) => void
  setFavourites: (ids: string[]) => void
  setOrder: (ids: string[]) => void
  addCustom: (j: Journal) => void
  updateCustom: (j: Journal) => void
  removeCustom: (id: string) => void
  createCollection: (name: string, journalIds?: string[]) => string
  renameCollection: (id: string, name: string) => void
  deleteCollection: (id: string) => void
  toggleInCollection: (collectionId: string, journalId: string) => void
  setCollectionOrder: (collectionId: string, ids: string[]) => void
  setTheme: (t: ThemePref) => void
  setView: (v: ViewMode) => void
  setWeeklyGoal: (n: number | null) => void
  setSidebarCollapsed: (b: boolean) => void
  importData: (data: Partial<PersistedState>) => void
  resetAll: () => void
}

export type AppState = PersistedState & Actions

const initial: PersistedState = {
  theme: 'system',
  view: 'grid',
  weeklyGoal: null,
  favourites: [],
  order: JOURNALS.map((j) => j.id),
  customJournals: [],
  collections: [],
  weeks: {},
  lastVisited: {},
  recent: [],
  sidebarCollapsed: false,
}

const emptyWeek = (): WeekLog => ({ visits: {}, reviewed: {} })

const uid = () =>
  (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`)

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initial,

      recordVisit: (id) => {
        const now = new Date().toISOString()
        const wk = weekKey()
        const weeks = { ...get().weeks }
        const log = weeks[wk] ? { ...weeks[wk], visits: { ...weeks[wk].visits } } : emptyWeek()
        log.visits[id] = [...(log.visits[id] ?? []), now]
        weeks[wk] = log
        set({
          weeks,
          lastVisited: { ...get().lastVisited, [id]: now },
          recent: [id, ...get().recent.filter((x) => x !== id)].slice(0, 12),
        })
      },

      toggleReviewed: (id) => {
        const wk = weekKey()
        const weeks = { ...get().weeks }
        const log = weeks[wk] ? { ...weeks[wk], reviewed: { ...weeks[wk].reviewed } } : emptyWeek()
        if (log.reviewed[id]) delete log.reviewed[id]
        else log.reviewed[id] = new Date().toISOString()
        weeks[wk] = log
        set({ weeks })
      },

      toggleFavourite: (id) => {
        const f = get().favourites
        set({ favourites: f.includes(id) ? f.filter((x) => x !== id) : [...f, id] })
      },
      setFavourites: (ids) => set({ favourites: ids }),
      setOrder: (ids) => set({ order: ids }),

      addCustom: (j) =>
        set({ customJournals: [...get().customJournals, j], order: [...get().order, j.id] }),
      updateCustom: (j) =>
        set({ customJournals: get().customJournals.map((x) => (x.id === j.id ? j : x)) }),
      removeCustom: (id) =>
        set({
          customJournals: get().customJournals.filter((x) => x.id !== id),
          order: get().order.filter((x) => x !== id),
          favourites: get().favourites.filter((x) => x !== id),
          recent: get().recent.filter((x) => x !== id),
          collections: get().collections.map((c) => ({ ...c, journalIds: c.journalIds.filter((x) => x !== id) })),
        }),

      createCollection: (name, journalIds = []) => {
        const id = uid()
        set({ collections: [...get().collections, { id, name, journalIds, createdAt: new Date().toISOString() }] })
        return id
      },
      renameCollection: (id, name) =>
        set({ collections: get().collections.map((c) => (c.id === id ? { ...c, name } : c)) }),
      deleteCollection: (id) => set({ collections: get().collections.filter((c) => c.id !== id) }),
      toggleInCollection: (cid, jid) =>
        set({
          collections: get().collections.map((c) =>
            c.id !== cid
              ? c
              : { ...c, journalIds: c.journalIds.includes(jid) ? c.journalIds.filter((x) => x !== jid) : [...c.journalIds, jid] },
          ),
        }),
      setCollectionOrder: (cid, ids) =>
        set({ collections: get().collections.map((c) => (c.id === cid ? { ...c, journalIds: ids } : c)) }),

      setTheme: (theme) => set({ theme }),
      setView: (view) => set({ view }),
      setWeeklyGoal: (weeklyGoal) => set({ weeklyGoal }),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),

      importData: (data) => set({ ...initial, ...sanitizeImport(data) }),
      resetAll: () => set({ ...initial }),
    }),
    {
      name: 'journalconnect:v1',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s): PersistedState => ({
        theme: s.theme,
        view: s.view,
        weeklyGoal: s.weeklyGoal,
        favourites: s.favourites,
        order: s.order,
        customJournals: s.customJournals,
        collections: s.collections,
        weeks: s.weeks,
        lastVisited: s.lastVisited,
        recent: s.recent,
        sidebarCollapsed: s.sidebarCollapsed,
      }),
    },
  ),
)

function sanitizeImport(data: Partial<PersistedState>): Partial<PersistedState> {
  const out: Partial<PersistedState> = {}
  if (data.theme && ['light', 'dark', 'system'].includes(data.theme)) out.theme = data.theme
  if (data.view && ['grid', 'list'].includes(data.view)) out.view = data.view
  if (data.weeklyGoal === null || typeof data.weeklyGoal === 'number') out.weeklyGoal = data.weeklyGoal
  if (Array.isArray(data.favourites)) out.favourites = data.favourites.filter((x) => typeof x === 'string')
  if (Array.isArray(data.order)) out.order = data.order.filter((x) => typeof x === 'string')
  if (Array.isArray(data.customJournals))
    out.customJournals = data.customJournals.filter((j) => j && typeof j.id === 'string' && typeof j.latestUrl === 'string')
  if (Array.isArray(data.collections)) out.collections = data.collections
  if (data.weeks && typeof data.weeks === 'object') out.weeks = data.weeks
  if (data.lastVisited && typeof data.lastVisited === 'object') out.lastVisited = data.lastVisited
  if (Array.isArray(data.recent)) out.recent = data.recent
  return out
}

/* ─────────────────────────── selectors / helpers ─────────────────────────── */

/** All journals (built-in + custom) sorted by the user's order */
export function useAllJournals(): Journal[] {
  const custom = useStore((s) => s.customJournals)
  const order = useStore((s) => s.order)
  return sortByOrder([...JOURNALS, ...custom], order)
}

export function sortByOrder(list: Journal[], order: string[]): Journal[] {
  const idx = new Map(order.map((id, i) => [id, i]))
  const base = new Map(list.map((j, i) => [j.id, i]))
  return [...list].sort(
    (a, b) => (idx.get(a.id) ?? 10_000 + base.get(a.id)!) - (idx.get(b.id) ?? 10_000 + base.get(b.id)!),
  )
}

export function useThisWeek(): WeekLog {
  const weeks = useStore((s) => s.weeks)
  return weeks[weekKey()] ?? EMPTY_WEEK
}
const EMPTY_WEEK: WeekLog = { visits: {}, reviewed: {} }

export type JournalStatus = 'reviewed' | 'visited' | 'unvisited'

export function statusOf(week: WeekLog, id: string): JournalStatus {
  if (week.reviewed[id]) return 'reviewed'
  if (week.visits[id]?.length) return 'visited'
  return 'unvisited'
}

export function weekStats(week: WeekLog, ids: string[]) {
  let visited = 0
  let reviewed = 0
  for (const id of ids) {
    const s = statusOf(week, id)
    if (s !== 'unvisited') visited++
    if (s === 'reviewed') reviewed++
  }
  return { visited, reviewed, total: ids.length }
}

export const newId = uid
