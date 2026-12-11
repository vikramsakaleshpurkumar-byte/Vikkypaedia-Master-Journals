/**
 * ============================================================================
 *  JournalConnect – Central Journal Registry
 * ============================================================================
 *  This is the ONLY file you need to edit to add, remove or update a journal.
 *  See README.md → "Adding a new journal" for step-by-step instructions.
 *
 *  Field guide
 *  - id              unique, url-safe, never change once released (tracker
 *                    history and favourites are keyed by it)
 *  - latestUrl       the journal's own Latest / Online First / Early View /
 *                    Articles-in-Press page. Opened when the cover is tapped.
 *  - latestLabel     the label the publisher uses for that page
 *  - currentIssueUrl table of contents of the current issue (fallback link)
 *  - homepageUrl     journal homepage (last-resort fallback link)
 *  - coverImage      optional path/URL to an official cover you are licensed
 *                    to use. If missing or it fails to load, a typographic
 *                    cover is generated from `theme`.
 *  - verification    how/when the links were last checked
 * ============================================================================
 */

export type CategoryId =
  | 'general'
  | 'pediatrics'
  | 'basic-science'
  | 'public-health'
  | 'custom'

export interface Category {
  id: CategoryId
  label: string
  short: string
  description: string
}

export const CATEGORIES: Category[] = [
  {
    id: 'general',
    label: 'General Medicine & Clinical Research',
    short: 'General Medicine',
    description: 'High-impact general medical and clinical research journals',
  },
  {
    id: 'pediatrics',
    label: 'Pediatrics & Child Health',
    short: 'Pediatrics',
    description: 'Paediatric, neonatal and adolescent health journals',
  },
  {
    id: 'basic-science',
    label: 'Basic Science, Genomics & Translational Research',
    short: 'Basic Science',
    description: 'Multidisciplinary science, genomics and translational medicine',
  },
  {
    id: 'public-health',
    label: 'Public Health & Evidence-Based Medicine',
    short: 'Public Health & EBM',
    description: 'Global health, national research and systematic reviews',
  },
  {
    id: 'custom',
    label: 'My Added Journals',
    short: 'My Journals',
    description: 'Journals you have added yourself',
  },
]

export type CoverVariant =
  | 'nejm'
  | 'nejm-evidence'
  | 'jama'
  | 'annals'
  | 'science'
  | 'stm'
  | 'cochrane'
  | 'classic'

export interface CoverTheme {
  /** background colour */
  bg: string
  /** wordmark / text colour */
  fg: string
  /** accent stripe colour */
  accent: string
  /** typographic style for the generated cover */
  font?: 'serif' | 'sans'
  /** optional small line printed above the wordmark */
  kicker?: string
  /** large title printed on the cover (defaults to the journal name) */
  wordmark?: string
  /** optional editorial print cover layout when no portrait cover photo is available */
  variant?: CoverVariant
  /** optional official publisher masthead/emblem asset */
  logoUrl?: string
  /** optional official publisher editorial artwork */
  artUrl?: string
}

export interface Verification {
  /** ISO date of last check */
  date: string
  /**
   * http        – fetched successfully (HTTP 200) by scripts/verify-links.mjs
   * publisher   – publisher protects pages with a bot check; URL pattern
   *               confirmed from publisher's own documentation / indexed pages
   * user        – added by the user
   */
  method: 'http' | 'publisher' | 'user'
}

export interface Journal {
  id: string
  name: string
  shortName: string
  category: CategoryId
  publisher: string
  homepageUrl: string
  latestUrl: string
  latestLabel: string
  currentIssueUrl?: string
  coverImage?: string
  theme: CoverTheme
  issn?: string
  openAccess?: boolean
  /** Official RSS feed (reserved for the future "latest articles feed" feature) */
  rssUrl?: string
  tags?: string[]
  custom?: boolean
  verification?: Verification
}

const CHECKED = '2026-12-11'
const http: Verification = { date: CHECKED, method: 'http' }
const pub: Verification = { date: CHECKED, method: 'publisher' }

export const JOURNALS: Journal[] = [
  // ───────────────────────── A. General Medicine ─────────────────────────
  {
    id: 'nejm',
    name: 'New England Journal of Medicine',
    shortName: 'NEJM',
    category: 'general',
    publisher: 'Massachusetts Medical Society',
    homepageUrl: 'https://www.nejm.org/',
    latestUrl: 'https://www.nejm.org/browse/recently-published',
    latestLabel: 'Recently Published',
    currentIssueUrl: 'https://www.nejm.org/toc/nejm/current',
    theme: {
      bg: '#FAF7F0',
      fg: '#1C1B18',
      accent: '#9E1B1E',
      font: 'serif',
      kicker: 'The New England Journal of',
      wordmark: 'Medicine',
      variant: 'nejm',
      logoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/7/75/The_New_England_Journal_of_Medicine_logo.svg',
    },
    issn: '0028-4793',
    rssUrl: 'https://www.nejm.org/action/showFeed?jc=nejm&type=etoc&feed=rss',
    tags: ['internal medicine', 'clinical trials'],
    verification: pub,
  },
  {
    id: 'lancet',
    name: 'The Lancet',
    shortName: 'Lancet',
    category: 'general',
    publisher: 'Elsevier',
    homepageUrl: 'https://www.thelancet.com/',
    latestUrl: 'https://www.thelancet.com/journals/lancet/onlineFirst',
    latestLabel: 'Online First',
    currentIssueUrl: 'https://www.thelancet.com/journals/lancet/issue/current',
    coverImage: 'https://ars.els-cdn.com/content/image/X01406736.jpg',
    theme: { bg: '#123A6B', fg: '#FFFFFF', accent: '#7FB2E5', font: 'serif', kicker: 'THE', wordmark: 'LANCET' },
    issn: '0140-6736',
    rssUrl: 'https://www.thelancet.com/rssfeed/lancet_online.xml',
    tags: ['global health', 'clinical trials'],
    verification: pub,
  },
  {
    id: 'bmj',
    name: 'The BMJ',
    shortName: 'BMJ',
    category: 'general',
    publisher: 'BMJ Publishing Group',
    homepageUrl: 'https://www.bmj.com/',
    latestUrl: 'https://www.bmj.com/content/research',
    latestLabel: 'Latest Research',
    currentIssueUrl: 'https://www.bmj.com/content/current',
    coverImage: 'https://bmjgroup.com/wp-content/uploads/2025/09/390-8471-cvr.jpg',
    theme: { bg: '#2A6EBB', fg: '#FFFFFF', accent: '#A9D1F7', font: 'sans', kicker: 'the', wordmark: 'bmj' },
    issn: '0959-8138',
    rssUrl: 'https://www.bmj.com/rss/recent.xml',
    tags: ['evidence-based medicine'],
    verification: pub,
  },
  {
    id: 'jama',
    name: 'JAMA',
    shortName: 'JAMA',
    category: 'general',
    publisher: 'American Medical Association',
    homepageUrl: 'https://jamanetwork.com/journals/jama',
    latestUrl: 'https://jamanetwork.com/journals/jama/onlinefirst',
    latestLabel: 'Online First',
    currentIssueUrl: 'https://jamanetwork.com/journals/jama/currentissue',
    theme: {
      bg: '#FFFFFF',
      fg: '#B31B34',
      accent: '#B31B34',
      font: 'serif',
      kicker: 'Journal of the American Medical Association',
      wordmark: 'JAMA',
      variant: 'jama',
    },
    issn: '0098-7484',
    rssUrl: 'https://jamanetwork.com/rss/site_3/onlineFirst_67.xml',
    tags: ['internal medicine'],
    verification: pub,
  },
  {
    id: 'annals',
    name: 'Annals of Internal Medicine',
    shortName: 'Annals',
    category: 'general',
    publisher: 'American College of Physicians',
    homepageUrl: 'https://www.acpjournals.org/journal/aim',
    latestUrl: 'https://www.acpjournals.org/toc/aim/0/0',
    latestLabel: 'Latest / Online First',
    currentIssueUrl: 'https://www.acpjournals.org/toc/aim/current',
    theme: {
      bg: '#6E1F2D',
      fg: '#FFFFFF',
      accent: '#E3B5BD',
      font: 'serif',
      kicker: 'Annals of',
      wordmark: 'Internal Medicine',
      variant: 'annals',
      artUrl:
        'https://www.acpjournals.org/cms/10.7326/aim.2026.179.issue-11/asset/1a238697-241a-3869-8241-2386978241a2/aim.2026.179.issue-11.cover.jpg',
    },
    issn: '0003-4819',
    rssUrl: 'https://www.acpjournals.org/action/showFeed?type=etoc&feed=rss&jc=aim',
    tags: ['internal medicine'],
    verification: pub,
  },
  {
    id: 'mayo',
    name: 'Mayo Clinic Proceedings',
    shortName: 'Mayo Clin Proc',
    category: 'general',
    publisher: 'Elsevier / Mayo Clinic',
    homepageUrl: 'https://www.mayoclinicproceedings.org/',
    latestUrl: 'https://www.mayoclinicproceedings.org/inpress',
    latestLabel: 'Articles in Press',
    currentIssueUrl: 'https://www.mayoclinicproceedings.org/current',
    coverImage: 'https://ars.els-cdn.com/content/image/X00256196.jpg',
    theme: { bg: '#0B4F9C', fg: '#FFFFFF', accent: '#8EC3F0', font: 'sans', kicker: 'Mayo Clinic', wordmark: 'Proceedings' },
    issn: '0025-6196',
    rssUrl: 'https://www.mayoclinicproceedings.org/inpress.rss',
    tags: ['internal medicine'],
    verification: pub,
  },
  {
    id: 'nejm-evidence',
    name: 'NEJM Evidence',
    shortName: 'NEJM Evid',
    category: 'general',
    publisher: 'Massachusetts Medical Society',
    homepageUrl: 'https://evidence.nejm.org/',
    latestUrl: 'https://evidence.nejm.org/browse/recently-published',
    latestLabel: 'Recently Published',
    currentIssueUrl: 'https://evidence.nejm.org/toc/evid/current',
    theme: {
      bg: '#132338',
      fg: '#FFFFFF',
      accent: '#D9A441',
      font: 'serif',
      kicker: 'NEJM',
      wordmark: 'Evidence',
      variant: 'nejm-evidence',
      artUrl: 'https://www.nejmgroup.org/wp-content/uploads/Evidence_Art.png',
    },
    issn: '2766-5526',
    tags: ['clinical trials', 'methodology'],
    verification: pub,
  },

  // ───────────────────────── B. Pediatrics ─────────────────────────
  {
    id: 'pediatrics',
    name: 'Pediatrics',
    shortName: 'Pediatrics',
    category: 'pediatrics',
    publisher: 'American Academy of Pediatrics',
    homepageUrl: 'https://publications.aap.org/pediatrics/',
    latestUrl: 'https://publications.aap.org/pediatrics/pages/online-first',
    latestLabel: 'Online First',
    currentIssueUrl: 'https://publications.aap.org/pediatrics/issue',
    coverImage:
      'https://www.aap.org/globalassets/catalogs/imagefile/p/e/peds-1yr-print-rev041624-lightbox.png',
    theme: { bg: '#003A70', fg: '#FFFFFF', accent: '#F2A900', font: 'serif', kicker: 'Official Journal of the AAP', wordmark: 'PEDIATRICS' },
    issn: '0031-4005',
    tags: ['pediatrics', 'neonatology'],
    verification: pub,
  },
  {
    id: 'adc',
    name: 'Archives of Disease in Childhood',
    shortName: 'ADC',
    category: 'pediatrics',
    publisher: 'BMJ Publishing Group',
    homepageUrl: 'https://adc.bmj.com/',
    latestUrl: 'https://adc.bmj.com/content/early/recent',
    latestLabel: 'Online First',
    currentIssueUrl: 'https://adc.bmj.com/content/current',
    coverImage: 'https://bmjgroup.com/wp-content/uploads/2025/07/ADC-1-1-pdf.jpg',
    theme: { bg: '#2F6B4F', fg: '#FFFFFF', accent: '#B7E0C9', font: 'serif', kicker: 'Archives of', wordmark: 'Disease in Childhood' },
    issn: '0003-9888',
    rssUrl: 'https://adc.bmj.com/rss/current.xml',
    tags: ['pediatrics'],
    verification: pub,
  },
  {
    id: 'acta-paediatrica',
    name: 'Acta Paediatrica',
    shortName: 'Acta Paediatr',
    category: 'pediatrics',
    publisher: 'Wiley',
    homepageUrl: 'https://onlinelibrary.wiley.com/journal/16512227',
    latestUrl: 'https://onlinelibrary.wiley.com/toc/16512227/0/0',
    latestLabel: 'Early View',
    currentIssueUrl: 'https://onlinelibrary.wiley.com/toc/16512227/current',
    coverImage: 'https://media.wiley.com/journal/16512227-cover.jpg',
    theme: { bg: '#EAF1F7', fg: '#1F4E79', accent: '#4A9B95', font: 'serif', kicker: 'Nurturing the Child', wordmark: 'Acta Paediatrica' },
    issn: '1651-2227',
    rssUrl: 'https://onlinelibrary.wiley.com/action/showFeed?jc=16512227&type=etoc&feed=rss',
    tags: ['pediatrics', 'neonatology'],
    verification: pub,
  },
  {
    id: 'jama-pediatrics',
    name: 'JAMA Pediatrics',
    shortName: 'JAMA Pediatr',
    category: 'pediatrics',
    publisher: 'American Medical Association',
    homepageUrl: 'https://jamanetwork.com/journals/jamapediatrics',
    latestUrl: 'https://jamanetwork.com/journals/jamapediatrics/onlinefirst',
    latestLabel: 'Online First',
    currentIssueUrl: 'https://jamanetwork.com/journals/jamapediatrics/currentissue',
    theme: {
      bg: '#FFFFFF',
      fg: '#0F5C9E',
      accent: '#0F5C9E',
      font: 'serif',
      kicker: 'JAMA Network',
      wordmark: 'JAMA Pediatrics',
      variant: 'jama',
    },
    issn: '2168-6203',
    rssUrl: 'https://jamanetwork.com/rss/site_19/onlineFirst_75.xml',
    tags: ['pediatrics'],
    verification: pub,
  },
  {
    id: 'jpeds',
    name: 'The Journal of Pediatrics',
    shortName: 'J Pediatr',
    category: 'pediatrics',
    publisher: 'Elsevier',
    homepageUrl: 'https://www.jpeds.com/',
    latestUrl: 'https://www.jpeds.com/inpress',
    latestLabel: 'Articles in Press',
    currentIssueUrl: 'https://www.jpeds.com/current',
    coverImage: 'https://ars.els-cdn.com/content/image/X00223476.jpg',
    theme: { bg: '#5A2D6E', fg: '#FFFFFF', accent: '#D9B8E6', font: 'serif', kicker: 'The Journal of', wordmark: 'Pediatrics' },
    issn: '0022-3476',
    rssUrl: 'https://www.jpeds.com/inpress.rss',
    tags: ['pediatrics'],
    verification: pub,
  },
  {
    id: 'lancet-child',
    name: 'The Lancet Child & Adolescent Health',
    shortName: 'Lancet Child Adolesc Health',
    category: 'pediatrics',
    publisher: 'Elsevier',
    homepageUrl: 'https://www.thelancet.com/journals/lanchi/home',
    latestUrl: 'https://www.thelancet.com/journals/lanchi/onlineFirst',
    latestLabel: 'Online First',
    currentIssueUrl: 'https://www.thelancet.com/journals/lanchi/issue/current',
    coverImage: 'https://ars.els-cdn.com/content/image/X23524642.jpg',
    theme: { bg: '#B23A6B', fg: '#FFFFFF', accent: '#F6C7DA', font: 'serif', kicker: 'THE LANCET', wordmark: 'Child & Adolescent Health' },
    issn: '2352-4642',
    rssUrl: 'https://www.thelancet.com/rssfeed/lanchi_online.xml',
    tags: ['pediatrics', 'adolescent health'],
    verification: pub,
  },
  {
    id: 'pediatric-research',
    name: 'Pediatric Research',
    shortName: 'Pediatr Res',
    category: 'pediatrics',
    publisher: 'Springer Nature',
    homepageUrl: 'https://www.nature.com/pr/',
    latestUrl: 'https://www.nature.com/pr/research-articles',
    latestLabel: 'Latest Research Articles',
    currentIssueUrl: 'https://www.nature.com/pr/current-issue',
    coverImage: 'https://media.springernature.com/w300/springer-static/cover-hires/journal/41390',
    theme: { bg: '#0E6E78', fg: '#FFFFFF', accent: '#9FE0E4', font: 'sans', kicker: 'Springer Nature', wordmark: 'Pediatric Research' },
    issn: '0031-3998',
    rssUrl: 'https://www.nature.com/pr.rss',
    tags: ['pediatrics', 'neonatology', 'translational'],
    verification: http,
  },

  // ───────────────────────── C. Basic Science ─────────────────────────
  {
    id: 'nature',
    name: 'Nature',
    shortName: 'Nature',
    category: 'basic-science',
    publisher: 'Springer Nature',
    homepageUrl: 'https://www.nature.com/nature/',
    latestUrl: 'https://www.nature.com/nature/research-articles',
    latestLabel: 'Latest Research Articles',
    currentIssueUrl: 'https://www.nature.com/nature/current-issue',
    coverImage: 'https://media.springernature.com/w300/springer-static/cover-hires/journal/41586',
    theme: { bg: '#111418', fg: '#FFFFFF', accent: '#E0393E', font: 'serif', kicker: 'International journal of science', wordmark: 'nature' },
    issn: '0028-0836',
    rssUrl: 'https://www.nature.com/nature.rss',
    tags: ['multidisciplinary'],
    verification: http,
  },
  {
    id: 'science',
    name: 'Science',
    shortName: 'Science',
    category: 'basic-science',
    publisher: 'AAAS',
    homepageUrl: 'https://www.science.org/journal/science',
    latestUrl: 'https://www.science.org/toc/science/0/0',
    latestLabel: 'First Release',
    currentIssueUrl: 'https://www.science.org/toc/science/current',
    theme: {
      bg: '#9E162B',
      fg: '#FFFFFF',
      accent: '#F4B6BF',
      font: 'serif',
      kicker: 'AAAS',
      wordmark: 'Science',
      variant: 'science',
      logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f9/Science_AAAS_logo.svg',
    },
    issn: '0036-8075',
    rssUrl: 'https://www.science.org/action/showFeed?type=axatoc&feed=rss&jc=science',
    tags: ['multidisciplinary'],
    verification: pub,
  },
  {
    id: 'cell',
    name: 'Cell',
    shortName: 'Cell',
    category: 'basic-science',
    publisher: 'Cell Press / Elsevier',
    homepageUrl: 'https://www.cell.com/cell/home',
    latestUrl: 'https://www.cell.com/cell/newarticles',
    latestLabel: 'Online Now',
    currentIssueUrl: 'https://www.cell.com/cell/current',
    coverImage: 'https://ars.els-cdn.com/content/image/X00928674.jpg',
    theme: { bg: '#F4F2EC', fg: '#1A1A1A', accent: '#D7262F', font: 'sans', kicker: 'Cell Press', wordmark: 'Cell' },
    issn: '0092-8674',
    rssUrl: 'https://www.cell.com/cell/current.rss',
    tags: ['cell biology', 'molecular biology'],
    verification: pub,
  },
  {
    id: 'pnas',
    name: 'PNAS',
    shortName: 'PNAS',
    category: 'basic-science',
    publisher: 'National Academy of Sciences',
    homepageUrl: 'https://www.pnas.org/',
    latestUrl: 'https://www.pnas.org/toc/pnas/latest',
    latestLabel: 'Latest Articles',
    currentIssueUrl: 'https://www.pnas.org/toc/pnas/current',
    coverImage:
      'https://www.pnas.org/cms/asset/2ed50cc5-a864-4e83-8188-99f22b8d4db0/pnas.2026.123.issue-14.cover.gif',
    theme: { bg: '#1E3A6E', fg: '#FFFFFF', accent: '#9DB8E8', font: 'sans', kicker: 'Proceedings of the National Academy of Sciences', wordmark: 'PNAS' },
    issn: '0027-8424',
    rssUrl: 'https://www.pnas.org/action/showFeed?type=etoc&feed=rss&jc=PNAS',
    tags: ['multidisciplinary'],
    verification: pub,
  },
  {
    id: 'nature-medicine',
    name: 'Nature Medicine',
    shortName: 'Nat Med',
    category: 'basic-science',
    publisher: 'Springer Nature',
    homepageUrl: 'https://www.nature.com/nm/',
    latestUrl: 'https://www.nature.com/nm/research-articles',
    latestLabel: 'Latest Research Articles',
    currentIssueUrl: 'https://www.nature.com/nm/current-issue',
    coverImage: 'https://media.springernature.com/w300/springer-static/cover-hires/journal/41591',
    theme: { bg: '#00506E', fg: '#FFFFFF', accent: '#7FD3E8', font: 'serif', kicker: 'nature', wordmark: 'medicine' },
    issn: '1078-8956',
    rssUrl: 'https://www.nature.com/nm.rss',
    tags: ['translational', 'clinical'],
    verification: http,
  },
  {
    id: 'nature-genetics',
    name: 'Nature Genetics',
    shortName: 'Nat Genet',
    category: 'basic-science',
    publisher: 'Springer Nature',
    homepageUrl: 'https://www.nature.com/ng/',
    latestUrl: 'https://www.nature.com/ng/research-articles',
    latestLabel: 'Latest Research Articles',
    currentIssueUrl: 'https://www.nature.com/ng/current-issue',
    coverImage: 'https://media.springernature.com/w300/springer-static/cover-hires/journal/41588',
    theme: { bg: '#3B235E', fg: '#FFFFFF', accent: '#C6A8F0', font: 'serif', kicker: 'nature', wordmark: 'genetics' },
    issn: '1061-4036',
    rssUrl: 'https://www.nature.com/ng.rss',
    tags: ['genomics', 'genetics'],
    verification: http,
  },
  {
    id: 'stm',
    name: 'Science Translational Medicine',
    shortName: 'Sci Transl Med',
    category: 'basic-science',
    publisher: 'AAAS',
    homepageUrl: 'https://www.science.org/journal/stm',
    latestUrl: 'https://www.science.org/toc/stm/0/0',
    latestLabel: 'First Release',
    currentIssueUrl: 'https://www.science.org/toc/stm/current',
    theme: {
      bg: '#194A40',
      fg: '#FFFFFF',
      accent: '#9BD6C4',
      font: 'serif',
      kicker: 'Science',
      wordmark: 'Translational Medicine',
      variant: 'stm',
      logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f9/Science_AAAS_logo.svg',
    },
    issn: '1946-6234',
    rssUrl: 'https://www.science.org/action/showFeed?type=etoc&feed=rss&jc=stm',
    tags: ['translational'],
    verification: pub,
  },

  // ───────────────────────── D. Public Health ─────────────────────────
  {
    id: 'lancet-global-health',
    name: 'The Lancet Global Health',
    shortName: 'Lancet Glob Health',
    category: 'public-health',
    publisher: 'Elsevier',
    homepageUrl: 'https://www.thelancet.com/journals/langlo/home',
    latestUrl: 'https://www.thelancet.com/journals/langlo/onlineFirst',
    latestLabel: 'Online First',
    currentIssueUrl: 'https://www.thelancet.com/journals/langlo/issue/current',
    coverImage: 'https://ars.els-cdn.com/content/image/X2214109X.jpg',
    theme: { bg: '#00715A', fg: '#FFFFFF', accent: '#9BE3CF', font: 'serif', kicker: 'THE LANCET', wordmark: 'Global Health' },
    issn: '2214-109X',
    openAccess: true,
    rssUrl: 'https://www.thelancet.com/rssfeed/langlo_online.xml',
    tags: ['global health'],
    verification: pub,
  },
  {
    id: 'ijmr',
    name: 'Indian Journal of Medical Research',
    shortName: 'IJMR',
    category: 'public-health',
    publisher: 'ICMR / Scientific Scholar',
    homepageUrl: 'https://ijmr.org.in/',
    latestUrl: 'https://ijmr.org.in/tag/ahead-of-print/',
    latestLabel: 'Ahead of Print',
    currentIssueUrl: 'https://ijmr.org.in/current-issue/',
    coverImage: 'https://ijmr.org.in/elements/journal/IJMR/cover.png',
    theme: { bg: '#8A4B1C', fg: '#FFFFFF', accent: '#F5C58A', font: 'serif', kicker: 'ICMR', wordmark: 'Indian Journal of Medical Research' },
    issn: '0971-5916',
    openAccess: true,
    rssUrl: 'https://ijmr.org.in/feed/',
    tags: ['india', 'public health'],
    verification: http,
  },
  {
    id: 'cochrane',
    name: 'Cochrane Library',
    shortName: 'Cochrane',
    category: 'public-health',
    publisher: 'Cochrane / Wiley',
    homepageUrl: 'https://www.cochranelibrary.com/',
    latestUrl: 'https://www.cochranelibrary.com/cdsr/table-of-contents',
    latestLabel: 'Current Issue (CDSR)',
    currentIssueUrl: 'https://www.cochranelibrary.com/cdsr/table-of-contents',
    theme: {
      bg: '#FCFAFD',
      fg: '#3E1448',
      accent: '#7A2582',
      font: 'sans',
      kicker: 'Trusted evidence',
      wordmark: 'Cochrane Library',
      variant: 'cochrane',
      logoUrl: 'https://www.cochrane.org/assets/img/colors/logo-400-purple.png',
    },
    tags: ['systematic reviews', 'evidence-based medicine'],
    rssUrl: 'https://www.cochranelibrary.com/cdsr/table-of-contents/rss.xml',
    verification: pub,
  },
]

export const categoryById = (id: CategoryId) =>
  CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1]

/** Pick a pleasant cover palette for user-added journals based on their name */
const CUSTOM_PALETTES: Pick<CoverTheme, 'bg' | 'fg' | 'accent'>[] = [
  { bg: '#13294B', fg: '#FFFFFF', accent: '#5FA8A0' },
  { bg: '#2F7A75', fg: '#FFFFFF', accent: '#CDEDEA' },
  { bg: '#3D4F6B', fg: '#FFFFFF', accent: '#B8C7DD' },
  { bg: '#EEF2F6', fg: '#13294B', accent: '#2F7A75' },
  { bg: '#5C4B7D', fg: '#FFFFFF', accent: '#D6CCEA' },
  { bg: '#7A3E3E', fg: '#FFFFFF', accent: '#EBC8C8' },
]

export function paletteFor(name: string): CoverTheme {
  let h = 0
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return { ...CUSTOM_PALETTES[h % CUSTOM_PALETTES.length], font: 'serif' }
}
