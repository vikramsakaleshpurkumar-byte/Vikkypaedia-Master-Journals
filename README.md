# Vikkypaedia Journal Assist – JournalConnect

> **Stay Curious. Stay Updated. Stay Ahead.**

**Vikkypaedia Journal Assist** (powered by **JournalConnect – Your Academic Reading Companion**) is an installable Progressive Web App (PWA) and authentic digital journal newsstand of **24 leading medical and scientific journals** designed for clinicians, medical students, postgraduates, academicians, and researchers.

Clicking or tapping any journal cover opens its official **Latest Articles, Online First, Early View, Articles in Press, or Current Issue** page directly in a new tab—never bypassing paywalls, showing ads, or requiring mandatory login.

- **Live GitHub Pages URL:** `https://vikramsakaleshpurkumar-byte.github.io/Vikkypaedia-Journal-Assist/`

---

## Key Features

- **Authentic Journal Newsstand (24 Curated Journals):** Organized across four academic specialties—General Medicine & Clinical Research, Pediatrics & Child Health, Basic Science, Genomics & Translational Research, and Public Health & Evidence-Based Medicine—displaying publisher-hosted cover artwork wherever available and authentic print-edition mastheads (using official publisher wordmarks/emblems) for Cloudflare-gated or digital-only titles.
- **Direct Latest-Article Links:** Every journal links directly to its dedicated Latest Articles / Online First / Early View / Articles in Press page, with fallback links to Current Issue and Journal Home in the journal details sheet.
- **Weekly Reading Tracker:**
  - Automatically logs visits when you open any journal.
  - Displays last visited date and a green tick badge on journals visited during the current week.
  - Clearly distinguishes **Visited** vs **Reviewed** (one-tap "Mark as Reviewed").
  - Customizable weekly goal with percentage progress ring & dual-layer progress bar.
  - Automatically starts a new reading week every **Monday** while preserving previous weeks' history.
- **Personalization (100% Local, Zero Login):**
  - Pin **My Favourite Journals** and create custom **Collections** (e.g., *NICU Rounds*, *Exam Prep*, *Genomics*).
  - **Add, edit, and remove** your own journals by name and official URL.
  - **Drag-and-drop reordering** (pointer, touch, and keyboard accessible).
  - Switch between **Bookshelf Grid** and **Compact List** views, plus **Light, Dark, and System** themes.
  - Export and import your preferences and reading history as JSON backup.
- **Native-Grade Mobile & Desktop Experience:**
  - Mobile: 2-column bookshelf, touch-friendly bottom navigation bar (Home, Favourites, Tracker, Settings), offline support, and step-by-step Android & iOS install instructions.
  - Desktop: 4-to-6-column gallery, collapsible category sidebar, instant search (`/`), and full keyboard shortcuts (`?`).
- **Academic Sharing & QR Poster:**
  - Share via WhatsApp, Email, Web Share API, or one-click Copy Link.
  - Built-in high-resolution **Downloadable QR Poster (PNG)** ready for medical college slides, hospital notice boards, and journal clubs.
- **PWA & Offline Support:**
  - Web App Manifest, custom icons (`192×192`, `512×512`, maskable, Apple Touch Icon), Open Graph preview card, and Workbox Service Worker caching the app shell, directory, and reading history offline.

---

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS v4 (Navy Blue, White, Muted Teal & Light Grey palette; Light/Dark/System modes)
- **State & Persistence:** Zustand + `localStorage` (`journalconnect:v1`)
- **Drag & Drop:** `@dnd-kit/core` + `@dnd-kit/sortable`
- **PWA:** `vite-plugin-pwa` (Workbox)
- **QR Code Generation:** `qrcode` (client-side PNG export)
- **Icons:** `lucide-react` + custom SVG brand mark

---

## Getting Started Locally

```bash
npm install
npm run dev
```

Build for production and preview:

```bash
npm run build
npm run preview
```

Regenerate PWA icons & Open Graph card (if you customize the logo):

```bash
node scripts/generate-icons.mjs
```

Verify registry URLs:

```bash
node scripts/verify-links.mjs
```

---

## Preloaded 24 Journals

| # | Journal | Category | Primary Link Destination |
|---|---|---|---|
| 1 | New England Journal of Medicine | General Medicine | Recently Published (`nejm.org/browse/recently-published`) |
| 2 | The Lancet | General Medicine | Online First (`thelancet.com/journals/lancet/onlineFirst`) |
| 3 | The BMJ | General Medicine | Latest Research (`bmj.com/content/research`) |
| 4 | JAMA | General Medicine | Online First (`jamanetwork.com/journals/jama/onlinefirst`) |
| 5 | Annals of Internal Medicine | General Medicine | Latest / Online First (`acpjournals.org/toc/aim/0/0`) |
| 6 | Mayo Clinic Proceedings | General Medicine | Articles in Press (`mayoclinicproceedings.org/inpress`) |
| 7 | NEJM Evidence | General Medicine | Recently Published (`evidence.nejm.org/browse/recently-published`) |
| 8 | Pediatrics (AAP) | Pediatrics | Online First (`publications.aap.org/pediatrics/pages/online-first`) |
| 9 | Archives of Disease in Childhood | Pediatrics | Online First (`adc.bmj.com/content/early/recent`) |
| 10 | Acta Paediatrica | Pediatrics | Early View (`onlinelibrary.wiley.com/toc/16512227/0/0`) |
| 11 | JAMA Pediatrics | Pediatrics | Online First (`jamanetwork.com/journals/jamapediatrics/onlinefirst`) |
| 12 | The Journal of Pediatrics | Pediatrics | Articles in Press (`jpeds.com/inpress`) |
| 13 | The Lancet Child & Adolescent Health | Pediatrics | Online First (`thelancet.com/journals/lanchi/onlineFirst`) |
| 14 | Pediatric Research | Pediatrics | Latest Research Articles (`nature.com/pr/research-articles`) |
| 15 | Nature | Basic Science | Latest Research Articles (`nature.com/nature/research-articles`) |
| 16 | Science | Basic Science | First Release (`science.org/toc/science/0/0`) |
| 17 | Cell | Basic Science | Online Now (`cell.com/cell/newarticles`) |
| 18 | PNAS | Basic Science | Latest Articles (`pnas.org/toc/pnas/latest`) |
| 19 | Nature Medicine | Basic Science | Latest Research Articles (`nature.com/nm/research-articles`) |
| 20 | Nature Genetics | Basic Science | Latest Research Articles (`nature.com/ng/research-articles`) |
| 21 | Science Translational Medicine | Basic Science | First Release (`science.org/toc/stm/0/0`) |
| 22 | The Lancet Global Health | Public Health & EBM | Online First (`thelancet.com/journals/langlo/onlineFirst`) |
| 23 | Indian Journal of Medical Research | Public Health & EBM | Ahead of Print (`ijmr.org.in/tag/ahead-of-print/`) |
| 24 | Cochrane Library | Public Health & EBM | Current Issue CDSR (`cochranelibrary.com/cdsr/table-of-contents`) |

---

## How to Add a New Journal

### Option 1: Directly inside the app (for individual users)
1. Click **Add Journal** in the sidebar, home screen, or **Settings → My Added Journals**.
2. Enter the journal name, official Latest Articles / Online First URL, optional Current Issue & Homepage URLs, and specialty category.
3. Click **Add to Library**. It is saved immediately to your device and included in your weekly tracker.

### Option 2: Permanently in the shared registry (for institutions / maintainers)
Edit [`src/data/journals.ts`](src/data/journals.ts) and append an entry to the `JOURNALS` array:

```ts
{
  id: 'indian-pediatrics', // unique, url-safe, do not change once published
  name: 'Indian Pediatrics',
  shortName: 'Indian Pediatr',
  category: 'pediatrics', // 'general' | 'pediatrics' | 'basic-science' | 'public-health'
  publisher: 'Indian Academy of Pediatrics',
  homepageUrl: 'https://www.indianpediatrics.net/',
  latestUrl: 'https://www.indianpediatrics.net/current.htm',
  latestLabel: 'Current Issue',
  currentIssueUrl: 'https://www.indianpediatrics.net/current.htm',
  // Optional: coverImage: '/covers/indian-pediatrics.png',
  theme: {
    bg: '#13294B',
    fg: '#FFFFFF',
    accent: '#5FA8A0',
    font: 'serif',
    kicker: 'Official Journal of IAP',
    wordmark: 'Indian Pediatrics',
  },
  openAccess: true,
  rssUrl: '', // optional, reserved for future feed integration
  tags: ['pediatrics', 'india'],
}
```

Then run `npm run build` and redeploy.

---

## Deployment Instructions (HTTPS Required for PWA)

JournalConnect is a static React + Vite PWA with zero backend infrastructure required. Deploy it free with automatic HTTPS on any of these platforms:

### Vercel (Recommended)
```bash
npx vercel --prod
```
Or connect your Git repository on [vercel.com](https://vercel.com) — Vercel auto-detects Vite (`npm run build`, output directory `dist`) and uses the included `vercel.json`.

### Netlify
```bash
npx netlify deploy --prod --dir=dist
```
Or drag-and-drop the `dist/` folder at [app.netlify.com/drop](https://app.netlify.com/drop). The included `netlify.toml` handles build settings and SPA routing.

### Cloudflare Pages
Connect your repo with build command `npm run build` and output directory `dist`.

### GitHub Pages (Automated via GitHub Actions)
This repository includes `.github/workflows/deploy.yml`, which automatically builds with `VITE_BASE_PATH=/<repo-name>/` and publishes `dist/` to GitHub Pages on every push to `main`. In your GitHub repository settings, enable **Settings → Pages → Source → GitHub Actions**.

---

## Scalable Architecture for Future Phases

The central registry (`src/data/journals.ts`) already stores `issn` and `rssUrl` fields, and state is cleanly isolated in `src/lib/store.ts`, ready to extend with:
- Official RSS / Atom live article feeds & abstract previews
- PubMed E-utilities & Crossref DOI lookup
- Personal reading lists, bookmarked articles, and Zotero BibTeX/RIS export
- Weekly specialty digests and optional push/email reading reminders
- Optional encrypted cross-device sync
