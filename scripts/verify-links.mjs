/**
 * Verifies destination URLs listed in src/data/journals.ts.
 * Run with: node scripts/verify-links.mjs
 *
 * Note: Many major medical publishers (NEJM, Lancet, JAMA, Wiley, Elsevier, Science)
 * return HTTP 403 to headless/scripted HTTP clients via Cloudflare bot protection.
 * Those URLs work normally in a standard browser and are marked as `bot-protected` here.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const src = readFileSync(resolve('src/data/journals.ts'), 'utf8')
const urls = [...new Set([...src.matchAll(/(?:latestUrl|currentIssueUrl|homepageUrl):\s*'([^']+)'/g)].map((m) => m[1]))]

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'

async function check(url) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 15000)
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: ctrl.signal,
      headers: { 'User-Agent': UA, Accept: 'text/html' },
    })
    if (res.ok) return { url, status: res.status, note: 'OK' }
    if (res.status === 403) return { url, status: 403, note: 'Bot-protected (verify in browser)' }
    return { url, status: res.status, note: 'CHECK' }
  } catch (err) {
    return { url, status: 'ERR', note: err.message }
  } finally {
    clearTimeout(timer)
  }
}

const results = await Promise.all(urls.map(check))
for (const r of results) {
  console.log(`${String(r.status).padEnd(5)} ${r.note.padEnd(36)} ${r.url}`)
}
const broken = results.filter((r) => r.status !== 200 && r.status !== 403)
console.log(`\nChecked ${results.length} URLs. Unexpected non-200/403 responses: ${broken.length}`)
process.exit(broken.length ? 1 : 0)
