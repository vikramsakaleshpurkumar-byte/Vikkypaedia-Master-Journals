import { useEffect, useMemo, useRef, useState } from 'react'
import QRCode from 'qrcode'
import {
  Check,
  CheckCheck,
  Copy,
  Download,
  ExternalLink,
  FolderOpen,
  Globe,
  Heart,
  Mail,
  MessageCircle,
  Pencil,
  Plus,
  QrCode,
  Share2,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react'
import {
  CATEGORIES,
  categoryById,
  paletteFor,
  type CategoryId,
  type Journal,
} from '../data/journals'
import { handleJournalClick, hostOf, normaliseUrl, urlFor } from '../lib/links'
import { newId, statusOf, useAllJournals, useStore, useThisWeek } from '../lib/store'
import { useUI } from '../lib/ui'
import { usePwa } from '../lib/pwa'
import { fullDate, relativeDate } from '../lib/week'
import { btnDanger, btnOutline, btnPrimary, btnTeal, cn, input, label, muted } from '../lib/styles'
import { Cover } from './Cover'
import { Modal } from './Modal'

export function Dialogs() {
  const dialog = useUI((s) => s.dialog)
  const closeDialog = useUI((s) => s.closeDialog)

  if (!dialog) return null

  switch (dialog.type) {
    case 'details':
      return <JournalDetailsModal id={dialog.id} onClose={closeDialog} />
    case 'journal-form':
      return <JournalFormModal editId={dialog.id} onClose={closeDialog} />
    case 'share':
      return <ShareModal onClose={closeDialog} />
    case 'install':
      return <InstallModal onClose={closeDialog} />
    case 'collections':
      return <CollectionPickerModal journalId={dialog.journalId} onClose={closeDialog} />
    case 'shortcuts':
      return <ShortcutsModal onClose={closeDialog} />
  }
}

/* ─────────────────────────── 1. Journal Details ─────────────────────────── */

function JournalDetailsModal({ id, onClose }: { id: string; onClose: () => void }) {
  const journals = useAllJournals()
  const journal = journals.find((j) => j.id === id)
  const week = useThisWeek()
  const lastVisited = useStore((s) => s.lastVisited[id])
  const isFav = useStore((s) => s.favourites.includes(id))
  const toggleFavourite = useStore((s) => s.toggleFavourite)
  const toggleReviewed = useStore((s) => s.toggleReviewed)
  const removeCustom = useStore((s) => s.removeCustom)
  const collections = useStore((s) => s.collections)
  const openDialog = useUI((s) => s.openDialog)
  const toast = useUI((s) => s.toast)

  if (!journal) return null

  const status = statusOf(week, journal.id)
  const visitsThisWeek = week.visits[journal.id]?.length ?? 0
  const cat = categoryById(journal.category)
  const inCollections = collections.filter((c) => c.journalIds.includes(journal.id))

  return (
    <Modal open title={journal.name} subtitle={`${journal.publisher} · ${cat.short}`} onClose={onClose}>
      <div className="space-y-5">
        <div className="flex gap-4">
          <div className="w-24 shrink-0 overflow-hidden rounded-md shadow-md ring-1 ring-navy-950/10 sm:w-28">
            <Cover journal={journal} />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {status === 'reviewed' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  <CheckCheck className="size-3.5" />
                  Reviewed this week
                </span>
              )}
              {status === 'visited' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-sea-100 px-2.5 py-0.5 text-xs font-semibold text-sea-800 dark:bg-sea-900 dark:text-sea-200">
                  <Check className="size-3.5" />
                  Visited {visitsThisWeek}× this week
                </span>
              )}
              {journal.openAccess && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                  Open Access
                </span>
              )}
            </div>

            <dl className="space-y-1 text-xs">
              <div className="flex gap-2">
                <dt className={muted}>Last visited:</dt>
                <dd className="font-medium text-navy-900 dark:text-white" title={fullDate(lastVisited)}>
                  {relativeDate(lastVisited)}
                </dd>
              </div>
              {journal.issn && (
                <div className="flex gap-2">
                  <dt className={muted}>ISSN:</dt>
                  <dd className="font-mono text-navy-800 dark:text-navy-200">{journal.issn}</dd>
                </div>
              )}
              <div className="flex gap-2">
                <dt className={muted}>Destination:</dt>
                <dd className="truncate font-medium text-sea-700 dark:text-sea-300">
                  {hostOf(journal.latestUrl)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Direct Verified Links */}
        <div className="space-y-2">
          <a
            href={urlFor(journal, 'latest')}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => handleJournalClick(e, journal)}
            className={cn(btnPrimary, 'w-full justify-between')}
          >
            <span>Open {journal.latestLabel}</span>
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>

          <div className="grid grid-cols-2 gap-2">
            {journal.currentIssueUrl && journal.currentIssueUrl !== journal.latestUrl && (
              <a
                href={urlFor(journal, 'current')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => handleJournalClick(e, journal)}
                className={btnOutline}
              >
                Current Issue
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            )}
            <a
              href={urlFor(journal, 'home')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => handleJournalClick(e, journal)}
              className={cn(
                btnOutline,
                (!journal.currentIssueUrl || journal.currentIssueUrl === journal.latestUrl) && 'col-span-2',
              )}
            >
              <Globe className="size-3.5" aria-hidden="true" />
              Journal Home
            </a>
          </div>
          <p className={cn('text-[11px]', muted)}>
            Opens directly on the official publisher website in a new tab. If a journal changes its latest-articles path, use Current Issue or Journal Home above.
          </p>
        </div>

        {/* Reading & Personalisation Actions */}
        <div className="grid grid-cols-1 gap-2 border-t border-mist-200 pt-4 dark:border-navy-800 sm:grid-cols-3">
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
            className={cn(
              'btn px-3 text-xs sm:text-[13px]',
              status === 'reviewed'
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'border border-mist-300 bg-white text-navy-800 hover:bg-mist-100 dark:border-navy-600 dark:bg-navy-900 dark:text-navy-50',
            )}
          >
            <CheckCheck className="size-4 shrink-0" />
            {status === 'reviewed' ? 'Reviewed' : 'Mark Reviewed'}
          </button>

          <button
            type="button"
            onClick={() => {
              toggleFavourite(journal.id)
              toast(isFav ? `Removed ${journal.shortName} from favourites` : `Added ${journal.shortName} to favourites`)
            }}
            className={cn(btnOutline, 'px-3 text-xs sm:text-[13px]')}
          >
            <Heart className={cn('size-4 shrink-0', isFav && 'fill-rose-600 text-rose-600')} />
            {isFav ? 'Favourited' : 'Favourite'}
          </button>

          <button
            type="button"
            onClick={() => openDialog({ type: 'collections', journalId: journal.id })}
            className={cn(btnOutline, 'px-3 text-xs sm:text-[13px]')}
          >
            <FolderOpen className="size-4 shrink-0" />
            Collections {inCollections.length > 0 ? `(${inCollections.length})` : ''}
          </button>
        </div>

        {/* Custom journal management */}
        {journal.custom && (
          <div className="flex items-center justify-end gap-2 border-t border-mist-200 pt-3 dark:border-navy-800">
            <button
              type="button"
              onClick={() => openDialog({ type: 'journal-form', id: journal.id })}
              className={btnOutline}
            >
              <Pencil className="size-4" />
              Edit Journal
            </button>
            <button
              type="button"
              onClick={() => {
                removeCustom(journal.id)
                toast(`Removed ${journal.name}`)
                onClose()
              }}
              className={btnDanger}
            >
              <Trash2 className="size-4" />
              Remove
            </button>
          </div>
        )}
      </div>
    </Modal>
  )
}

/* ─────────────────────────── 2. Add / Edit Journal ─────────────────────────── */

function JournalFormModal({ editId, onClose }: { editId?: string; onClose: () => void }) {
  const customJournals = useStore((s) => s.customJournals)
  const addCustom = useStore((s) => s.addCustom)
  const updateCustom = useStore((s) => s.updateCustom)
  const toast = useUI((s) => s.toast)

  const existing = editId ? customJournals.find((j) => j.id === editId) : undefined

  const [name, setName] = useState(existing?.name ?? '')
  const [publisher, setPublisher] = useState(existing?.publisher ?? '')
  const [category, setCategory] = useState<CategoryId>(existing?.category ?? 'custom')
  const [latestUrl, setLatestUrl] = useState(existing?.latestUrl ?? '')
  const [latestLabel, setLatestLabel] = useState(existing?.latestLabel ?? 'Latest Articles')
  const [currentIssueUrl, setCurrentIssueUrl] = useState(existing?.currentIssueUrl ?? '')
  const [homepageUrl, setHomepageUrl] = useState(existing?.homepageUrl ?? '')
  const [coverImage, setCoverImage] = useState(existing?.coverImage ?? '')
  const [openAccess, setOpenAccess] = useState(existing?.openAccess ?? false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanName = name.trim()
    if (!cleanName) {
      setError('Please enter the journal name.')
      return
    }
    const cleanLatest = normaliseUrl(latestUrl)
    if (!cleanLatest) {
      setError('Please enter a valid official URL (e.g. https://journal.org/latest).')
      return
    }
    const cleanHome = homepageUrl.trim() ? normaliseUrl(homepageUrl) : new URL(cleanLatest).origin + '/'
    if (!cleanHome) {
      setError('Homepage URL is not valid.')
      return
    }
    const cleanCurrent = currentIssueUrl.trim() ? normaliseUrl(currentIssueUrl) : undefined
    if (currentIssueUrl.trim() && !cleanCurrent) {
      setError('Current Issue URL is not valid.')
      return
    }
    const cleanCover = coverImage.trim() ? normaliseUrl(coverImage) : undefined
    if (coverImage.trim() && !cleanCover) {
      setError('Cover image URL is not valid.')
      return
    }

    const theme = existing?.theme ?? paletteFor(cleanName)
    const entry: Journal = {
      id: existing?.id ?? `custom-${newId()}`,
      name: cleanName,
      shortName: cleanName.length > 22 ? cleanName.slice(0, 20) + '…' : cleanName,
      category,
      publisher: publisher.trim() || hostOf(cleanLatest),
      homepageUrl: cleanHome,
      latestUrl: cleanLatest,
      latestLabel: latestLabel.trim() || 'Latest Articles',
      currentIssueUrl: cleanCurrent ?? undefined,
      coverImage: cleanCover ?? undefined,
      openAccess,
      custom: true,
      theme: { ...theme, wordmark: cleanName },
      verification: { date: new Date().toISOString().slice(0, 10), method: 'user' },
    }

    if (existing) {
      updateCustom(entry)
      toast(`Updated ${entry.name}`, 'success')
    } else {
      addCustom(entry)
      toast(`Added ${entry.name} to your library`, 'success')
    }
    onClose()
  }

  return (
    <Modal
      open
      title={existing ? 'Edit Custom Journal' : 'Add a Journal'}
      subtitle="Stored locally on your device. Point directly to the Latest Articles or Online First page."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800 dark:bg-red-950 dark:text-red-200">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="jf-name" className={label}>Journal Name *</label>
          <input
            id="jf-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Indian Pediatrics"
            className={input}
            autoFocus
          />
        </div>

        <div>
          <label htmlFor="jf-latest" className={label}>Latest Articles / Current Issue URL *</label>
          <input
            id="jf-latest"
            type="url"
            required
            value={latestUrl}
            onChange={(e) => setLatestUrl(e.target.value)}
            placeholder="https://indianpediatrics.net/current.htm"
            className={input}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="jf-cat" className={label}>Specialty Category</label>
            <select
              id="jf-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryId)}
              className={input}
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.short}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="jf-pub" className={label}>Publisher (optional)</label>
            <input
              id="jf-pub"
              type="text"
              value={publisher}
              onChange={(e) => setPublisher(e.target.value)}
              placeholder="e.g. Springer / IAP"
              className={input}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="jf-label" className={label}>Link Label</label>
            <input
              id="jf-label"
              type="text"
              value={latestLabel}
              onChange={(e) => setLatestLabel(e.target.value)}
              placeholder="Latest Articles / Online First"
              className={input}
            />
          </div>

          <div>
            <label htmlFor="jf-current" className={label}>Current Issue URL (optional)</label>
            <input
              id="jf-current"
              type="url"
              value={currentIssueUrl}
              onChange={(e) => setCurrentIssueUrl(e.target.value)}
              placeholder="https://…"
              className={input}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="jf-home" className={label}>Homepage URL (optional)</label>
            <input
              id="jf-home"
              type="url"
              value={homepageUrl}
              onChange={(e) => setHomepageUrl(e.target.value)}
              placeholder="https://…"
              className={input}
            />
          </div>

          <div>
            <label htmlFor="jf-cover" className={label}>Cover Image URL (optional)</label>
            <input
              id="jf-cover"
              type="url"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="Fallback cover auto-generated"
              className={input}
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm font-medium text-navy-800 dark:text-navy-100">
          <input
            type="checkbox"
            checked={openAccess}
            onChange={(e) => setOpenAccess(e.target.checked)}
            className="size-4 accent-sea-600"
          />
          Open Access journal
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className={btnOutline}>
            Cancel
          </button>
          <button type="submit" className={btnPrimary}>
            {existing ? 'Save Changes' : 'Add to Library'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

/* ─────────────────────────── 3. Share & QR Code ─────────────────────────── */

function ShareModal({ onClose }: { onClose: () => void }) {
  const toast = useUI((s) => s.toast)
  const [copied, setCopied] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState<string>('')
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return 'https://journalconnect.app'
    return window.location.origin + window.location.pathname
  }, [])

  const shareText =
    'Explore Vikkypaedia Journal Assist (JournalConnect) – Your Academic Reading Companion. A free, distraction-free digital newsstand of 24 leading medical & scientific journals with a weekly reading tracker.'

  useEffect(() => {
    let active = true
    QRCode.toDataURL(shareUrl, {
      width: 320,
      margin: 2,
      color: { dark: '#13294B', light: '#FFFFFF' },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setQrDataUrl(url)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [shareUrl])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      toast('Link copied to clipboard!', 'success')
      setTimeout(() => setCopied(false), 2200)
    } catch {
      toast('Copy failed — select the URL manually.', 'warn')
    }
  }

  const downloadQrCard = () => {
    if (!qrDataUrl) return
    const canvas = canvasRef.current ?? document.createElement('canvas')
    canvas.width = 640
    canvas.height = 780
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Card background
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#13294B'
    ctx.fillRect(0, 0, canvas.width, 132)
    ctx.fillStyle = '#5FA8A0'
    ctx.fillRect(0, 126, canvas.width, 6)

    // Title
    ctx.fillStyle = '#FFFFFF'
    ctx.textAlign = 'center'
    ctx.font = 'bold 30px system-ui, -apple-system, sans-serif'
    ctx.fillText('Vikkypaedia Journal Assist', 320, 58)
    ctx.font = '500 17px system-ui, -apple-system, sans-serif'
    ctx.fillStyle = '#D5ECEA'
    ctx.fillText('JournalConnect · Stay Curious. Stay Updated. Stay Ahead.', 320, 96)

    const img = new Image()
    img.onload = () => {
      ctx.drawImage(img, 120, 172, 400, 400)
      ctx.fillStyle = '#13294B'
      ctx.font = '600 20px system-ui, -apple-system, sans-serif'
      ctx.fillText('Scan to open the Medical & Scientific Journal Hub', 320, 625)
      ctx.fillStyle = '#4A9189'
      ctx.font = '500 16px ui-monospace, monospace'
      ctx.fillText(shareUrl.slice(0, 56), 320, 666)
      ctx.fillStyle = '#56719F'
      ctx.font = '400 14px system-ui, sans-serif'
      ctx.fillText('Free for clinicians, students & researchers · No login · No ads', 320, 725)

      const a = document.createElement('a')
      a.href = canvas.toDataURL('image/png')
      a.download = 'Vikkypaedia-Journal-Assist-QR.png'
      a.click()
      toast('QR code card downloaded!', 'success')
    }
    img.src = qrDataUrl
  }

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`
  const emailUrl = `mailto:?subject=${encodeURIComponent('Vikkypaedia Journal Assist (JournalConnect) – Academic Reading Companion')}&body=${encodeURIComponent(`${shareText}\n\nOpen Vikkypaedia Journal Assist: ${shareUrl}`)}`
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  return (
    <Modal
      open
      title="Share Vikkypaedia Journal Assist"
      subtitle="Free for medical colleges, hospitals, faculty, residents & researchers."
      onClose={onClose}
    >
      <div className="space-y-5">
        {/* QR Code Card */}
        <div className="flex flex-col items-center rounded-2xl border border-mist-200 bg-mist-50 p-5 text-center dark:border-navy-700 dark:bg-navy-950/60">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="QR code to open JournalConnect"
              className="size-48 rounded-xl bg-white p-2 shadow-sm ring-1 ring-mist-200"
            />
          ) : (
            <div className="flex size-48 items-center justify-center rounded-xl bg-white">
              <QrCode className="size-12 text-navy-300" />
            </div>
          )}
          <p className="mt-3 text-xs font-medium text-navy-700 dark:text-navy-200">
            Scan with any phone camera — great for slides & journal clubs
          </p>
          <button type="button" onClick={downloadQrCard} className={cn(btnTeal, 'mt-3')}>
            <Download className="size-4" aria-hidden="true" />
            Download QR Poster (PNG)
          </button>
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Copy URL */}
        <div>
          <label htmlFor="share-url-input" className={label}>Application Link</label>
          <div className="flex gap-2">
            <input
              id="share-url-input"
              type="text"
              readOnly
              value={shareUrl}
              onFocus={(e) => e.currentTarget.select()}
              className={cn(input, 'font-mono text-xs')}
            />
            <button type="button" onClick={copyLink} className={cn(btnPrimary, 'shrink-0')}>
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Quick Channels */}
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn bg-emerald-600 text-white hover:bg-emerald-700"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            WhatsApp
          </a>
          <a href={emailUrl} className={btnOutline}>
            <Mail className="size-4" aria-hidden="true" />
            Email Colleagues
          </a>
        </div>

        {canNativeShare && (
          <button
            type="button"
            onClick={() => navigator.share({ title: 'JournalConnect', text: shareText, url: shareUrl }).catch(() => {})}
            className={cn(btnOutline, 'w-full')}
          >
            <Share2 className="size-4" aria-hidden="true" />
            More Share Options…
          </button>
        )}

        <div className="flex items-center gap-2 text-xs text-navy-500 dark:text-navy-300">
          <ShieldCheck className="size-4 shrink-0 text-sea-600" aria-hidden="true" />
          <span>No login required · Zero ads · No personal data collected</span>
        </div>
      </div>
    </Modal>
  )
}

/* ─────────────────────────── 4. Install PWA Modal ─────────────────────────── */

function InstallModal({ onClose }: { onClose: () => void }) {
  const { deferredPrompt, isInstalled, isIOS, isAndroid, triggerInstall } = usePwa()
  const toast = useUI((s) => s.toast)
  const [platform, setPlatform] = useState<'android' | 'ios' | 'desktop'>(
    isIOS ? 'ios' : isAndroid ? 'android' : 'android',
  )

  const handleInstall = async () => {
    const res = await triggerInstall()
    if (res === 'accepted') {
      toast('JournalConnect added to your device!', 'success')
      onClose()
    }
  }

  return (
    <Modal
      open
      title="Install JournalConnect"
      subtitle="Use JournalConnect like a native app with offline access to your library & reading log."
      onClose={onClose}
    >
      <div className="space-y-5">
        {isInstalled && (
          <div className="rounded-xl bg-emerald-50 p-3.5 text-sm font-medium text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
            JournalConnect is already installed on this device!
          </div>
        )}

        {deferredPrompt && !isInstalled && (
          <div className="rounded-2xl border border-sea-200 bg-sea-50/70 p-4 dark:border-sea-800 dark:bg-sea-900/25">
            <p className="text-sm font-semibold text-navy-900 dark:text-white">
              Ready for one-tap installation
            </p>
            <p className={cn('mt-0.5 text-xs', muted)}>
              Installs instantly without using an app store.
            </p>
            <button type="button" onClick={handleInstall} className={cn(btnTeal, 'mt-3 w-full')}>
              <Download className="size-4" />
              Install JournalConnect Now
            </button>
          </div>
        )}

        {/* Platform Tabs */}
        <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-mist-100 p-1 dark:bg-navy-800">
          {(
            [
              { id: 'android', label: 'Android' },
              { id: 'ios', label: 'iPhone / iPad' },
              { id: 'desktop', label: 'Desktop' },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPlatform(p.id)}
              className={cn(
                'rounded-lg py-2 text-xs font-semibold transition',
                platform === p.id
                  ? 'bg-white text-navy-900 shadow-sm dark:bg-navy-900 dark:text-white'
                  : 'text-navy-600 hover:text-navy-900 dark:text-navy-300',
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        {platform === 'android' && (
          <ol className="space-y-3 text-sm text-navy-800 dark:text-navy-100">
            <Step n={1} text="Open JournalConnect in Google Chrome or Microsoft Edge on your Android phone or tablet." />
            <Step n={2} text="Tap the three-dot menu (⋮) in the top-right corner of the browser." />
            <Step n={3} text='Tap "Install app" or "Add to Home screen", then confirm by tapping Install.' />
            <Step n={4} text="Launch JournalConnect anytime from your home screen or app drawer." />
          </ol>
        )}

        {platform === 'ios' && (
          <ol className="space-y-3 text-sm text-navy-800 dark:text-navy-100">
            <Step n={1} text="Open JournalConnect in Safari on your iPhone or iPad." />
            <Step n={2} text="Tap the Share button (the square with an upward arrow) at the bottom of Safari." />
            <Step n={3} text='Scroll down and tap "Add to Home Screen".' />
            <Step n={4} text='Tap "Add" in the top-right corner. JournalConnect now opens full-screen like a native app.' />
          </ol>
        )}

        {platform === 'desktop' && (
          <ol className="space-y-3 text-sm text-navy-800 dark:text-navy-100">
            <Step n={1} text="Open JournalConnect in Chrome, Edge, or Safari (macOS Sonoma+)." />
            <Step n={2} text="In Chrome/Edge, click the Install icon in the right side of the address bar." />
            <Step n={3} text='In Safari on Mac, choose File → "Add to Dock…".' />
            <Step n={4} text="JournalConnect opens in its own clean window alongside your clinical workspace." />
          </ol>
        )}

        <div className="flex items-start gap-2 rounded-xl bg-mist-100 p-3 text-xs text-navy-600 dark:bg-navy-800 dark:text-navy-300">
          <Smartphone className="mt-0.5 size-4 shrink-0 text-sea-600" aria-hidden="true" />
          <span>
            Offline access keeps your 24-journal directory, favourites, collections, and weekly reading tracker available without internet. Opening external journal articles requires an internet connection.
          </span>
        </div>
      </div>
    </Modal>
  )
}

function Step({ n, text }: { n: number; text: string }) {
  return (
    <li className="flex items-start gap-3">
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-navy-800 text-xs font-bold text-white dark:bg-sea-400 dark:text-navy-950">
        {n}
      </span>
      <span className="pt-0.5 leading-snug">{text}</span>
    </li>
  )
}

/* ─────────────────────────── 5. Collection Picker ─────────────────────────── */

function CollectionPickerModal({ journalId, onClose }: { journalId: string; onClose: () => void }) {
  const journals = useAllJournals()
  const journal = journals.find((j) => j.id === journalId)
  const collections = useStore((s) => s.collections)
  const createCollection = useStore((s) => s.createCollection)
  const toggleInCollection = useStore((s) => s.toggleInCollection)
  const toast = useUI((s) => s.toast)
  const [name, setName] = useState('')

  if (!journal) return null

  const handleNew = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    createCollection(name.trim(), [journal.id])
    toast(`Added ${journal.shortName} to "${name.trim()}"`, 'success')
    setName('')
  }

  return (
    <Modal open title="Save to Collections" subtitle={journal.name} onClose={onClose} maxWidth="sm">
      <div className="space-y-4">
        {collections.length > 0 && (
          <div className="space-y-2">
            {collections.map((c) => {
              const has = c.journalIds.includes(journal.id)
              return (
                <label
                  key={c.id}
                  className={cn(
                    'flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition',
                    has
                      ? 'border-sea-500 bg-sea-50/70 font-semibold dark:border-sea-400 dark:bg-sea-900/30'
                      : 'border-mist-200 hover:bg-mist-50 dark:border-navy-700 dark:hover:bg-navy-800',
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={has}
                      onChange={() => toggleInCollection(c.id, journal.id)}
                      className="size-4 accent-sea-600"
                    />
                    {c.name}
                  </span>
                  <span className={cn('text-xs', muted)}>{c.journalIds.length}</span>
                </label>
              )
            })}
          </div>
        )}

        <form onSubmit={handleNew} className="flex gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New collection name…"
            aria-label="New collection name"
            className={input}
          />
          <button type="submit" disabled={!name.trim()} className={cn(btnPrimary, 'shrink-0')}>
            <Plus className="size-4" />
            Add
          </button>
        </form>
      </div>
    </Modal>
  )
}

/* ─────────────────────────── 6. Keyboard Shortcuts ─────────────────────────── */

function ShortcutsModal({ onClose }: { onClose: () => void }) {
  const rows = [
    { key: '/', desc: 'Focus quick search bar' },
    { key: '1', desc: 'Go to Library Home' },
    { key: '2', desc: 'Go to Favourites & Collections' },
    { key: '3', desc: 'Go to Weekly Reading Tracker' },
    { key: '4', desc: 'Go to Settings' },
    { key: 'G', desc: 'Toggle Bookshelf Grid / Compact List view' },
    { key: 'D', desc: 'Cycle Light / Dark / System theme' },
    { key: '?', desc: 'Open this keyboard shortcuts guide' },
    { key: 'Esc', desc: 'Close dialog or clear search' },
  ]
  return (
    <Modal open title="Keyboard Shortcuts" subtitle="Navigate JournalConnect quickly on desktop" onClose={onClose} maxWidth="sm">
      <ul className="divide-y divide-mist-200 dark:divide-navy-800">
        {rows.map((r) => (
          <li key={r.key} className="flex items-center justify-between py-2.5 text-sm">
            <span className="text-navy-700 dark:text-navy-200">{r.desc}</span>
            <kbd className="rounded-lg border border-mist-300 bg-mist-50 px-2.5 py-1 font-mono text-xs font-semibold text-navy-900 dark:border-navy-700 dark:bg-navy-800 dark:text-white">
              {r.key}
            </kbd>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
