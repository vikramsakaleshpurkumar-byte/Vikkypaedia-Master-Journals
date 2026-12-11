/** Week helpers – a reading week starts on Monday (local time). */

const pad = (n: number) => String(n).padStart(2, '0')

export const toDateKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Monday 00:00 (local) of the week containing `d` */
export function startOfWeek(d = new Date()): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const day = x.getDay() // 0 = Sun
  const diff = day === 0 ? -6 : 1 - day
  x.setDate(x.getDate() + diff)
  return x
}

/** Week key = yyyy-mm-dd of that week's Monday */
export const weekKey = (d = new Date()) => toDateKey(startOfWeek(d))

export function parseKey(key: string): Date {
  const [y, m, day] = key.split('-').map(Number)
  return new Date(y, m - 1, day)
}

export function weekRangeLabel(key: string): string {
  const start = parseKey(key)
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  const fmt = (x: Date, withYear = false) =>
    x.toLocaleDateString(undefined, { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) })
  return `${fmt(start)} – ${fmt(end, true)}`
}

/** Days remaining in the current week including today (Mon=7 … Sun=1) */
export function daysLeftInWeek(d = new Date()): number {
  const day = d.getDay()
  return day === 0 ? 1 : 8 - day
}

export function relativeDate(iso?: string): string {
  if (!iso) return 'Never visited'
  const d = new Date(iso)
  const today = new Date()
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  const startD = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const days = Math.round((startToday - startD) / 86400000)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: d.getFullYear() === today.getFullYear() ? undefined : 'numeric' })
}

export function fullDate(iso?: string): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
