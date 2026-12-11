import { memo, useState } from 'react'
import type { Journal } from '../data/journals'
import { hostOf } from '../lib/links'

/**
 * Authentic newsstand journal cover.
 * - Uses publisher-hosted portrait cover imagery when available (17/24 journals).
 * - Falls back to authentic print-edition editorial mastheads (with official
 *   publisher wordmarks/emblems where available) for Cloudflare-gated or
 *   digital-only journals and offline mode. Zero illustrated clip-art.
 */
function CoverImpl({ journal, className = '' }: { journal: Journal; className?: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const useImg = Boolean(journal.coverImage) && failedUrl !== journal.coverImage

  return (
    <div
      className={`cover-container relative aspect-[3/4] w-full overflow-hidden rounded-[5px] ${className}`}
      style={{ background: useImg ? '#FFFFFF' : journal.theme.bg }}
      aria-hidden="true"
    >
      {useImg ? (
        <img
          src={journal.coverImage}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="absolute inset-0 size-full object-cover object-top"
          onError={() => setFailedUrl(journal.coverImage ?? null)}
        />
      ) : (
        <EditorialPrintCover journal={journal} />
      )}

      {/* Subtle magazine spine crease + soft paper sheen */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-[5.5%]"
        style={{
          background:
            'linear-gradient(90deg, rgb(0 0 0 / 0.2), rgb(0 0 0 / 0.04) 65%, rgb(255 255 255 / 0.14))',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(155deg, rgb(255 255 255 / 0.1) 0%, rgb(255 255 255 / 0) 36%, rgb(0 0 0 / 0.05) 100%)',
        }}
      />
    </div>
  )
}

export const Cover = memo(CoverImpl)

/* ───────────────────── Editorial Print Cover Variants ───────────────────── */

function EditorialPrintCover({ journal }: { journal: Journal }) {
  switch (journal.theme.variant) {
    case 'nejm':
      return <NejmPrintCover journal={journal} />
    case 'nejm-evidence':
      return <NejmEvidenceCover journal={journal} />
    case 'jama':
      return <JamaPrintCover journal={journal} />
    case 'annals':
      return <AnnalsPrintCover journal={journal} />
    case 'science':
      return <SciencePrintCover journal={journal} />
    case 'stm':
      return <StmPrintCover journal={journal} />
    case 'cochrane':
      return <CochranePrintCover journal={journal} />
    default:
      return <ClassicAcademicCover journal={journal} />
  }
}

/** Authentic cream-stock NEJM print cover with official masthead & classic TOC layout */
function NejmPrintCover({ journal }: { journal: Journal }) {
  const [logoOk, setLogoOk] = useState(Boolean(journal.theme.logoUrl))
  return (
    <div className="absolute inset-0 flex flex-col bg-[#FAF7F0] text-[#1A1916]">
      <div className="h-[2.4cqw] w-full shrink-0 bg-[#9E1B1E]" />

      {/* Official NEJM Masthead (with clean top breathing room for status badges) */}
      <div className="flex flex-col items-center px-[7cqw] pb-[3.5cqw] pt-[12cqw]">
        {logoOk && journal.theme.logoUrl ? (
          <img
            src={journal.theme.logoUrl}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setLogoOk(false)}
            className="h-auto max-h-[25cqw] w-[92%] object-contain"
          />
        ) : (
          <div className="text-center" style={{ fontFamily: 'var(--font-serif)' }}>
            <div className="text-[4.8cqw] italic text-[#3F3A31]">The New England Journal of</div>
            <div className="text-[14cqw] font-bold leading-none tracking-tight text-[#1A1916]">
              Medicine
            </div>
          </div>
        )}
      </div>

      {/* Volume / Established hairline safely below badges */}
      <div className="mx-[7cqw] flex items-center justify-between border-t-2 border-b border-[#9E1B1E]/75 py-[1.6cqw] text-[3.2cqw] font-semibold uppercase tracking-[0.14em] text-[#5B5549]">
        <span>Established 1812</span>
        <span>Weekly</span>
      </div>

      {/* Classic NEJM front-cover contents index */}
      <div className="flex flex-1 flex-col justify-between px-[7cqw] py-[5.5cqw]">
        <div className="space-y-[4.2cqw]">
          <div>
            <div className="text-[3.5cqw] font-bold uppercase tracking-[0.14em] text-[#9E1B1E]">
              Original Articles
            </div>
            <div className="mt-[1.8cqw] space-y-[1.4cqw]">
              <div className="h-[1.8cqw] w-[92%] rounded-[1px] bg-[#1A1916]/22" />
              <div className="h-[1.8cqw] w-[76%] rounded-[1px] bg-[#1A1916]/16" />
              <div className="h-[1.8cqw] w-[86%] rounded-[1px] bg-[#1A1916]/20" />
            </div>
          </div>

          <div className="border-t border-[#1A1916]/10 pt-[3.2cqw]">
            <div className="text-[3.5cqw] font-bold uppercase tracking-[0.14em] text-[#9E1B1E]">
              Review Article &amp; Clinical Practice
            </div>
            <div className="mt-[1.8cqw] space-y-[1.4cqw]">
              <div className="h-[1.8cqw] w-[84%] rounded-[1px] bg-[#1A1916]/18" />
              <div className="h-[1.8cqw] w-[62%] rounded-[1px] bg-[#1A1916]/13" />
            </div>
          </div>

          <div className="border-t border-[#1A1916]/10 pt-[3.2cqw]">
            <div className="text-[3.5cqw] font-bold uppercase tracking-[0.14em] text-[#5B5549]">
              Perspective · Editorials · Correspondence
            </div>
          </div>
        </div>
      </div>

      {/* Crimson print colophon */}
      <div className="flex items-center justify-between bg-[#9E1B1E] px-[7cqw] py-[3.2cqw] text-[3.8cqw] font-semibold tracking-wide text-white">
        <span>NEJM.org</span>
        <span className="font-mono text-[3.4cqw] opacity-90">ISSN {journal.issn}</span>
      </div>
    </div>
  )
}

/** Authentic NEJM Evidence edition cover with official NEJM Group artwork */
function NejmEvidenceCover({ journal }: { journal: Journal }) {
  const [artOk, setArtOk] = useState(Boolean(journal.theme.artUrl))
  return (
    <div className="absolute inset-0 flex flex-col bg-[#132338] text-white">
      <div className="h-[2.4cqw] w-full shrink-0 bg-[#D9A441]" />

      {/* Masthead */}
      <div className="px-[8cqw] pb-[4.5cqw] pt-[7cqw]">
        <div className="text-[4.2cqw] font-bold uppercase tracking-[0.26em] text-[#E6BA63]">
          NEJM Group
        </div>
        <div
          className="mt-[1.6cqw] leading-none tracking-tight"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          <span className="text-[12cqw] font-bold">NEJM </span>
          <span className="text-[12cqw] italic font-normal text-[#F2D59B]">Evidence</span>
        </div>
        <div className="mt-[2.5cqw] text-[3.7cqw] tracking-wide text-white/75">
          Clinical Trials · Practice-Changing Research
        </div>
      </div>

      {/* Framed official artwork */}
      <div className="mx-[8cqw] flex-1 overflow-hidden rounded-[2px] border border-white/15 bg-[#0D1A2B]">
        {artOk && journal.theme.artUrl ? (
          <img
            src={journal.theme.artUrl}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setArtOk(false)}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full flex-col justify-between p-[6cqw]">
            <div className="h-[1px] w-full bg-[#D9A441]/50" />
            <div className="space-y-[2.2cqw]">
              <div className="text-[3.6cqw] font-semibold uppercase tracking-[0.16em] text-[#E6BA63]">
                Original Investigation
              </div>
              <div className="h-[1.8cqw] w-[88%] bg-white/25" />
              <div className="h-[1.8cqw] w-[72%] bg-white/18" />
            </div>
            <div className="h-[1px] w-full bg-white/15" />
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-[8cqw] py-[4.5cqw] text-[3.7cqw] text-white/80">
        <span className="font-semibold">evidence.nejm.org</span>
        <span className="font-mono text-[3.3cqw] opacity-80">{journal.issn}</span>
      </div>
    </div>
  )
}

/** Authentic JAMA / JAMA Network print cover with crisp white stock & framed gallery plate */
function JamaPrintCover({ journal }: { journal: Journal }) {
  const accent = journal.theme.accent
  const isMainJama = journal.id === 'jama'

  return (
    <div className="absolute inset-0 flex flex-col bg-white text-[#14171A]">
      {/* Top JAMA Network colour bar */}
      <div className="h-[3cqw] w-full shrink-0" style={{ background: accent }} />

      {/* Masthead */}
      <div className="px-[7.5cqw] pb-[4cqw] pt-[5.5cqw]">
        <div className="flex items-baseline justify-between gap-[2cqw]">
          <div
            className="font-bold leading-[0.96] tracking-tight"
            style={{
              fontFamily: 'var(--font-serif)',
              color: accent,
              fontSize: isMainJama ? '21cqw' : '12.2cqw',
            }}
          >
            {isMainJama ? 'JAMA' : 'JAMA Pediatrics'}
          </div>
        </div>
        <div
          className="mt-[2cqw] border-t border-[#14171A]/15 pt-[2cqw] text-[3.7cqw] font-medium tracking-wide text-[#4A5058]"
          style={{ fontFamily: 'var(--font-sans)' }}
        >
          {isMainJama
            ? 'Journal of the American Medical Association'
            : 'The JAMA Network · American Medical Association'}
        </div>
      </div>

      {/* Classic JAMA matted gallery frame */}
      <div className="mx-[7.5cqw] flex flex-1 flex-col justify-between border border-[#14171A]/15 bg-[#F6F5F1] p-[5cqw]">
        <div className="flex items-center justify-between text-[3.3cqw] font-semibold uppercase tracking-[0.16em] text-[#5C636E]">
          <span>Online First</span>
          <span>Peer Reviewed</span>
        </div>

        <div className="my-auto space-y-[3.2cqw] border-l-2 pl-[4cqw]" style={{ borderColor: accent }}>
          <div className="text-[3.4cqw] font-bold uppercase tracking-[0.14em]" style={{ color: accent }}>
            {isMainJama ? 'Original Investigation' : 'Clinical & Child Health Research'}
          </div>
          <div className="space-y-[1.6cqw]">
            <div className="h-[2cqw] w-[92%] bg-[#14171A]/20" />
            <div className="h-[2cqw] w-[78%] bg-[#14171A]/14" />
          </div>
          <div className="pt-[1.5cqw] text-[3.3cqw] font-semibold uppercase tracking-[0.13em] text-[#5C636E]">
            Viewpoint · Clinical Review · Editorial
          </div>
        </div>

        <div className="h-[1px] w-full bg-[#14171A]/12" />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-[7.5cqw] py-[4.2cqw] text-[3.6cqw] text-[#4A5058]">
        <span className="font-semibold" style={{ color: accent }}>
          jamanetwork.com
        </span>
        <span className="font-mono text-[3.2cqw]">ISSN {journal.issn}</span>
      </div>
    </div>
  )
}

/** Authentic Annals of Internal Medicine cover pairing ACP burgundy masthead with official issue photo */
function AnnalsPrintCover({ journal }: { journal: Journal }) {
  const [artOk, setArtOk] = useState(Boolean(journal.theme.artUrl))
  return (
    <div className="absolute inset-0 flex flex-col bg-[#FAF8F5] text-[#1E1A1B]">
      {/* Iconic ACP Burgundy Masthead */}
      <div className="bg-[#6E1F2D] px-[7.5cqw] pb-[4.5cqw] pt-[7cqw] text-white">
        <div
          className="text-[11.2cqw] font-bold leading-[1.02] tracking-tight"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          Annals of
          <br />
          Internal Medicine
        </div>
        <div className="mt-[2.2cqw] text-[3.4cqw] font-medium uppercase tracking-[0.14em] text-[#F0CBD2]">
          American College of Physicians
        </div>
      </div>

      {/* Official ACP Cover Photograph */}
      <div className="relative mx-[7.5cqw] my-[5cqw] flex-1 overflow-hidden border border-[#1E1A1B]/15 bg-[#EFECE6]">
        {artOk && journal.theme.artUrl ? (
          <img
            src={journal.theme.artUrl}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setArtOk(false)}
            className="size-full object-cover object-top"
          />
        ) : (
          <div className="flex size-full flex-col justify-center p-[6cqw]">
            <div className="text-[3.6cqw] font-bold uppercase tracking-[0.14em] text-[#6E1F2D]">
              Original Research &amp; Clinical Guidelines
            </div>
            <div className="mt-[2.4cqw] space-y-[1.6cqw]">
              <div className="h-[1.8cqw] w-[90%] bg-[#1E1A1B]/20" />
              <div className="h-[1.8cqw] w-[72%] bg-[#1E1A1B]/14" />
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-[#1E1A1B]/12 px-[7.5cqw] py-[3.2cqw] text-[3.5cqw] text-[#52494B]">
        <span className="font-semibold text-[#6E1F2D]">acpjournals.org</span>
        <span className="font-mono text-[3.2cqw]">ISSN {journal.issn}</span>
      </div>
    </div>
  )
}

/** Authentic AAAS Science cover with official Science masthead SVG */
function SciencePrintCover({ journal }: { journal: Journal }) {
  const [logoOk, setLogoOk] = useState(Boolean(journal.theme.logoUrl))
  return (
    <div
      className="absolute inset-0 flex flex-col text-white"
      style={{ background: 'linear-gradient(170deg, #A9162C 0%, #7C0F20 58%, #4C0914 100%)' }}
    >
      {/* Top AAAS band */}
      <div className="flex items-center justify-between border-b border-white/15 px-[7.5cqw] py-[3.2cqw] text-[3.6cqw] font-semibold uppercase tracking-[0.18em] text-white/85">
        <span>AAAS</span>
        <span>First Release</span>
      </div>

      {/* Official Science SVG Masthead */}
      <div className="px-[7.5cqw] pb-[4cqw] pt-[6cqw]">
        {logoOk && journal.theme.logoUrl ? (
          <img
            src={journal.theme.logoUrl}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setLogoOk(false)}
            className="h-auto max-h-[21cqw] w-[88%] object-contain object-left brightness-0 invert"
          />
        ) : (
          <div
            className="text-[20cqw] font-bold leading-none tracking-tight text-white"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            Science
          </div>
        )}
      </div>

      {/* Editorial cover plate */}
      <div className="mx-[7.5cqw] flex flex-1 flex-col justify-end border-t border-white/25 pb-[5cqw] pt-[5cqw]">
        <div className="space-y-[2.2cqw]">
          <div className="text-[3.5cqw] font-semibold uppercase tracking-[0.18em] text-[#F7C5CD]">
            Research · Reports · Perspectives
          </div>
          <div
            className="text-[6.4cqw] font-semibold leading-snug text-white/95"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            International Weekly Journal of Science
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between bg-black/25 px-[7.5cqw] py-[3.6cqw] text-[3.6cqw] text-white/85">
        <span className="font-semibold">science.org</span>
        <span className="font-mono text-[3.2cqw] opacity-85">ISSN {journal.issn}</span>
      </div>
    </div>
  )
}

/** Authentic Science Translational Medicine cover with official Science SVG masthead */
function StmPrintCover({ journal }: { journal: Journal }) {
  const [logoOk, setLogoOk] = useState(Boolean(journal.theme.logoUrl))
  return (
    <div
      className="absolute inset-0 flex flex-col text-white"
      style={{ background: 'linear-gradient(170deg, #1C5449 0%, #133B33 62%, #0B2520 100%)' }}
    >
      <div className="flex items-center justify-between border-b border-white/15 px-[7.5cqw] py-[3.2cqw] text-[3.6cqw] font-semibold uppercase tracking-[0.18em] text-[#B7E3D5]">
        <span>AAAS</span>
        <span>First Release</span>
      </div>

      <div className="px-[7.5cqw] pt-[6cqw]">
        {logoOk && journal.theme.logoUrl ? (
          <img
            src={journal.theme.logoUrl}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setLogoOk(false)}
            className="h-auto max-h-[15cqw] w-[62%] object-contain object-left brightness-0 invert"
          />
        ) : (
          <div
            className="text-[13cqw] font-bold leading-none text-white"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            Science
          </div>
        )}
        <div
          className="mt-[2.2cqw] text-[9.6cqw] font-semibold leading-[1.08] tracking-tight text-[#D9F2EA]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          Translational
          <br />
          Medicine
        </div>
      </div>

      <div className="mx-[7.5cqw] mt-auto border-t border-white/20 py-[5.5cqw]">
        <div className="text-[3.5cqw] font-semibold uppercase tracking-[0.16em] text-[#A2D9C8]">
          Bench to Bedside Research
        </div>
        <div className="mt-[2cqw] space-y-[1.4cqw]">
          <div className="h-[1.7cqw] w-[88%] bg-white/22" />
          <div className="h-[1.7cqw] w-[70%] bg-white/15" />
        </div>
      </div>

      <div className="flex items-center justify-between bg-black/25 px-[7.5cqw] py-[3.6cqw] text-[3.5cqw] text-white/85">
        <span className="font-semibold">science.org/stm</span>
        <span className="font-mono text-[3.2cqw] opacity-85">ISSN {journal.issn}</span>
      </div>
    </div>
  )
}

/** Authentic Cochrane Library cover with official Cochrane purple emblem */
function CochranePrintCover({ journal }: { journal: Journal }) {
  const [logoOk, setLogoOk] = useState(Boolean(journal.theme.logoUrl))
  return (
    <div className="absolute inset-0 flex flex-col bg-[#FCFAFD] text-[#2F1138]">
      <div className="h-[3cqw] w-full shrink-0 bg-[#6C2278]" />

      <div className="flex items-center justify-between border-b border-[#6C2278]/15 px-[7.5cqw] py-[3.2cqw] text-[3.5cqw] font-semibold uppercase tracking-[0.16em] text-[#6C2278]">
        <span>Evidence Synthesis</span>
        <span>CDSR</span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-[8cqw] text-center">
        {logoOk && journal.theme.logoUrl && (
          <img
            src={journal.theme.logoUrl}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setLogoOk(false)}
            className="mb-[5cqw] size-[34cqw] rounded-full object-contain"
          />
        )}
        <div
          className="text-[11cqw] font-bold leading-[1.06] tracking-tight text-[#4D1756]"
          style={{ fontFamily: 'var(--font-sans)' }}
        >
          Cochrane
          <br />
          Library
        </div>
        <div className="mt-[3cqw] h-[0.9cqw] w-[20cqw] bg-[#962D91]" />
        <div className="mt-[3cqw] text-[4.1cqw] font-medium leading-snug text-[#5E4A65]">
          Cochrane Database of
          <br />
          Systematic Reviews
        </div>
      </div>

      <div className="bg-[#6C2278] px-[7.5cqw] py-[3.4cqw] text-center text-[3.5cqw] font-medium tracking-wide text-white/95">
        Trusted evidence. Informed decisions.
      </div>
    </div>
  )
}

/** Crisp print-journal fallback cover for custom journals or offline images (no clip-art) */
function ClassicAcademicCover({ journal }: { journal: Journal }) {
  const { theme } = journal
  const word = theme.wordmark || journal.name
  const serif = theme.font !== 'sans'
  const size = sizeFor(word)

  return (
    <div className="absolute inset-0 flex flex-col" style={{ color: theme.fg }}>
      <div className="h-[2.6cqw] w-full shrink-0" style={{ background: theme.accent }} />

      <div className="flex items-center justify-between border-b border-current/15 px-[8cqw] py-[3.4cqw] text-[3.4cqw] font-semibold uppercase tracking-[0.16em] opacity-75">
        <span className="truncate">{journal.publisher}</span>
        {journal.openAccess && <span className="shrink-0">OA</span>}
      </div>

      <div className="flex flex-1 flex-col justify-center px-[8cqw] py-[6cqw]">
        {theme.kicker && (
          <div
            className="mb-[2cqw] text-[4.8cqw] leading-tight opacity-85"
            style={{
              fontFamily: serif ? 'var(--font-serif)' : 'var(--font-sans)',
              fontStyle: serif ? 'italic' : 'normal',
            }}
          >
            {theme.kicker}
          </div>
        )}
        <div
          className="font-bold leading-[1.06]"
          style={{
            fontFamily: serif ? 'var(--font-serif)' : 'var(--font-sans)',
            fontSize: `${size}cqw`,
            letterSpacing: '-0.015em',
          }}
        >
          {word}
        </div>
        <div className="mt-[4.5cqw] h-[0.9cqw] w-[24cqw]" style={{ background: theme.accent }} />
        <div className="mt-[4cqw] text-[3.8cqw] font-medium opacity-75">
          {journal.latestLabel}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-current/15 px-[8cqw] py-[3.6cqw] text-[3.5cqw] opacity-80">
        <span className="truncate font-medium">{hostOf(journal.latestUrl)}</span>
        {journal.issn && <span className="shrink-0 font-mono text-[3.2cqw]">{journal.issn}</span>}
      </div>
    </div>
  )
}

function sizeFor(text: string): number {
  const words = text.split(/\s+/)
  const longestWord = Math.max(...words.map((w) => w.length))
  const upperCount = (text.match(/[A-Z]/g) ?? []).length
  const isAllCaps = upperCount >= text.replace(/\s+/g, '').length * 0.7
  const widthFactor = isAllCaps ? 86 : 110
  const len = text.length
  let base = 10
  if (len <= 4) base = isAllCaps ? 19 : 24
  else if (len <= 6) base = isAllCaps ? 15 : 19
  else if (len <= 9) base = 14.5
  else if (len <= 14) base = 12.5
  else if (len <= 26) base = 10.8
  else base = 9.4
  return Math.min(base, widthFactor / Math.max(longestWord, 1))
}
