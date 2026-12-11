import type { Journal } from '../data/journals'
import { useStore } from './store'
import { useUI } from './ui'

export type LinkKind = 'latest' | 'current' | 'home'

export function urlFor(j: Journal, kind: LinkKind): string {
  if (kind === 'current') return j.currentIssueUrl || j.latestUrl || j.homepageUrl
  if (kind === 'home') return j.homepageUrl || j.latestUrl
  return j.latestUrl || j.currentIssueUrl || j.homepageUrl
}

/**
 * Click handler for every outbound journal link.
 * The link itself is a real <a target="_blank" rel="noopener noreferrer">,
 * so it works with middle-click, keyboard and in installed PWAs. This handler
 * records the visit and guards against obviously broken situations.
 */
export function handleJournalClick(e: React.MouseEvent<HTMLAnchorElement>, j: Journal) {
  const url = e.currentTarget.href
  if (!isSafeUrl(url)) {
    e.preventDefault()
    useUI.getState().toast('This journal link looks invalid. Edit it from the journal menu.', 'warn')
    return
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    e.preventDefault()
    useUI.getState().toast('You are offline — journal websites need an internet connection.', 'warn')
    return
  }
  useStore.getState().recordVisit(j.id)
}

export function isSafeUrl(url: string): boolean {
  try {
    const u = new URL(url)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

export function normaliseUrl(input: string): string | null {
  let v = input.trim()
  if (!v) return null
  if (!/^https?:\/\//i.test(v)) v = `https://${v}`
  try {
    const u = new URL(v)
    if (!u.hostname.includes('.')) return null
    return u.toString()
  } catch {
    return null
  }
}

export const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}
