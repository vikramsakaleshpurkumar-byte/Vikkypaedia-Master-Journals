import sharp from 'sharp'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const pub = resolve('public')

const iconSvg = `<svg width="512" height="512" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="64" height="64" rx="14" fill="#13294B"/>
  <rect x="2" y="2" width="60" height="60" rx="12" stroke="#5FA8A0" stroke-opacity="0.35" stroke-width="1.5"/>
  <path d="M14 21C14 19.3431 15.3431 18 17 18H27C29.7614 18 32 20.2386 32 23V46C32 44.3431 30.6569 43 29 43H17C15.3431 43 14 41.6569 14 40V21Z" fill="#FFFFFF"/>
  <path d="M50 21C50 19.3431 48.6569 18 47 18H37C34.2386 18 32 20.2386 32 23V46C32 44.3431 33.3431 43 35 43H47C48.6569 43 50 41.6569 50 40V21Z" fill="#D5ECEA"/>
  <rect x="18" y="24" width="9" height="2.2" rx="1.1" fill="#13294B" fill-opacity="0.65"/>
  <rect x="18" y="29" width="10" height="2.2" rx="1.1" fill="#13294B" fill-opacity="0.35"/>
  <rect x="18" y="34" width="7.5" height="2.2" rx="1.1" fill="#13294B" fill-opacity="0.35"/>
  <path d="M40 18H46V33L43 30.2L40 33V18Z" fill="#3A7A73"/>
  <circle cx="43" cy="38" r="2.2" fill="#13294B" fill-opacity="0.45"/>
</svg>`

const maskableSvg = `<svg width="512" height="512" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="80" height="80" fill="#13294B"/>
  <g transform="translate(8,8)">
    <path d="M14 21C14 19.3431 15.3431 18 17 18H27C29.7614 18 32 20.2386 32 23V46C32 44.3431 30.6569 43 29 43H17C15.3431 43 14 41.6569 14 40V21Z" fill="#FFFFFF"/>
    <path d="M50 21C50 19.3431 48.6569 18 47 18H37C34.2386 18 32 20.2386 32 23V46C32 44.3431 33.3431 43 35 43H47C48.6569 43 50 41.6569 50 40V21Z" fill="#D5ECEA"/>
    <rect x="18" y="24" width="9" height="2.2" rx="1.1" fill="#13294B" fill-opacity="0.65"/>
    <rect x="18" y="29" width="10" height="2.2" rx="1.1" fill="#13294B" fill-opacity="0.35"/>
    <rect x="18" y="34" width="7.5" height="2.2" rx="1.1" fill="#13294B" fill-opacity="0.35"/>
    <path d="M40 18H46V33L43 30.2L40 33V18Z" fill="#3A7A73"/>
    <circle cx="43" cy="38" r="2.2" fill="#13294B" fill-opacity="0.45"/>
  </g>
</svg>`

const ogSvg = `<svg width="1200" height="630" viewBox="0 0 1200 630" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#13294B"/>
  <circle cx="1060" cy="120" r="260" fill="#3A7A73" fill-opacity="0.22"/>
  <circle cx="160" cy="560" r="220" fill="#5FA8A0" fill-opacity="0.14"/>
  <rect x="0" y="616" width="1200" height="14" fill="#5FA8A0"/>
  <g transform="translate(96, 155) scale(2.4)">
    <rect width="64" height="64" rx="16" fill="#0C1D38" stroke="#5FA8A0" stroke-opacity="0.55" stroke-width="1.5"/>
    <path d="M14 21C14 19.3431 15.3431 18 17 18H27C29.7614 18 32 20.2386 32 23V46C32 44.3431 30.6569 43 29 43H17C15.3431 43 14 41.6569 14 40V21Z" fill="#FFFFFF"/>
    <path d="M50 21C50 19.3431 48.6569 18 47 18H37C34.2386 18 32 20.2386 32 23V46C32 44.3431 33.3431 43 35 43H47C48.6569 43 50 41.6569 50 40V21Z" fill="#D5ECEA"/>
    <path d="M40 18H46V33L43 30.2L40 33V18Z" fill="#3A7A73"/>
  </g>
  <text x="290" y="220" fill="#7FC0B9" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="22" font-weight="700" letter-spacing="4">YOUR ACADEMIC READING COMPANION</text>
  <text x="290" y="295" fill="#FFFFFF" font-family="Georgia, serif" font-size="68" font-weight="700">JournalConnect</text>
  <text x="290" y="355" fill="#D5ECEA" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="28" font-weight="500">Stay Curious. Stay Updated. Stay Ahead.</text>
  <text x="290" y="435" fill="#B3C3DC" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="22">24 Leading Medical &amp; Scientific Journals · Weekly Reading Tracker · Installable PWA</text>
  <text x="290" y="478" fill="#8299BF" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="19">Free for clinicians, students &amp; researchers · Zero ads · 100% local privacy</text>
</svg>`

writeFileSync(resolve(pub, 'favicon.svg'), iconSvg)
await sharp(Buffer.from(iconSvg)).resize(192, 192).png().toFile(resolve(pub, 'pwa-192x192.png'))
await sharp(Buffer.from(iconSvg)).resize(512, 512).png().toFile(resolve(pub, 'pwa-512x512.png'))
await sharp(Buffer.from(maskableSvg)).resize(512, 512).png().toFile(resolve(pub, 'pwa-maskable-512x512.png'))
await sharp(Buffer.from(iconSvg)).resize(180, 180).png().toFile(resolve(pub, 'apple-touch-icon.png'))
await sharp(Buffer.from(ogSvg)).resize(1200, 630).png().toFile(resolve(pub, 'og-card.png'))

console.log('Generated favicon.svg, pwa-192x192.png, pwa-512x512.png, pwa-maskable-512x512.png, apple-touch-icon.png, og-card.png')
