/** Shared Tailwind class recipes (keeps components consistent). */

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export const btnPrimary =
  'btn bg-navy-800 text-white hover:bg-navy-700 dark:bg-sea-400 dark:text-navy-950 dark:hover:bg-sea-300'
export const btnTeal = 'btn bg-sea-600 text-white hover:bg-sea-700'
export const btnGhost = 'btn text-navy-700 hover:bg-mist-100 dark:text-navy-100 dark:hover:bg-navy-800'
export const btnOutline =
  'btn border border-mist-300 bg-white text-navy-800 hover:bg-mist-100 dark:border-navy-600 dark:bg-navy-900 dark:text-navy-50 dark:hover:bg-navy-800'
export const btnDanger =
  'btn border border-red-200 bg-white text-red-700 hover:bg-red-50 dark:border-red-900 dark:bg-navy-900 dark:text-red-300 dark:hover:bg-red-950'
export const iconBtn =
  'inline-flex size-10 shrink-0 items-center justify-center rounded-full text-navy-600 transition hover:bg-mist-200 dark:text-navy-200 dark:hover:bg-navy-800'

const chip =
  'inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-sm font-medium transition'
export const chipOff = `${chip} border-mist-300 bg-white text-navy-700 hover:border-navy-300 dark:border-navy-700 dark:bg-navy-900 dark:text-navy-100 dark:hover:border-navy-500`
export const chipOn = `${chip} border-navy-800 bg-navy-800 text-white dark:border-sea-400 dark:bg-sea-400 dark:text-navy-950`

export const input =
  'w-full rounded-xl border border-mist-300 bg-white px-3.5 py-2.5 text-base text-navy-900 placeholder:text-navy-400 focus:border-sea-500 focus:outline-none focus:ring-2 focus:ring-sea-500/30 dark:border-navy-600 dark:bg-navy-900 dark:text-navy-50 dark:placeholder:text-navy-400'
export const label = 'mb-1.5 block text-sm font-semibold text-navy-800 dark:text-navy-100'
export const sectionTitle = 'text-lg font-semibold tracking-tight text-navy-900 dark:text-white'
export const muted = 'text-navy-500 dark:text-navy-300'
