/**
 * Open Graph -jakokuvat (SEO_ANALYTICS.md §2, O9): 1200 × 630 PNG kolmessa teemassa + bundle.
 * Generoidaan brändifonteilla (fontsource-woff2) ja logoilla Playwrightin Chromiumilla – ei
 * valokuvia, ei tekoälyä. Tekstit ovat sivujen omia (ei uusia väitteitä eikä hintoja).
 *
 *   npm run og        → public/og/{duo,okkuva,hades,boost}.png
 *
 * Tulos on versionhallinnassa; skripti ajetaan uudelleen vain, kun tekstit tai brändi muuttuvat.
 */
/* global document */
import { mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'
import { isMain } from './lib/is-main.mjs'

const root = process.cwd()
// Fontit data-URI:na: setContent-sivu (about:blank) ei saa ladata file://-fontteja.
const font = (pkg, file) => `data:font/woff2;base64,${readFileSync(path.join(root, 'node_modules', '@fontsource-variable', pkg, 'files', file)).toString('base64')}`
const dataUri = (file, type) => `data:${type};base64,${readFileSync(path.join(root, file)).toString('base64')}`

const HADES_MARK = `<svg width="96" height="96" viewBox="0 0 32 32" aria-hidden="true">
  <defs>
    <linearGradient id="b" x1="8" y1="2" x2="24" y2="30" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2b2537"/><stop offset=".55" stop-color="#121018"/><stop offset="1" stop-color="#1c1214"/></linearGradient>
    <linearGradient id="r" x1="16" y1="1" x2="16" y2="31" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#c7b6ff"/><stop offset=".5" stop-color="#5b4a86"/><stop offset="1" stop-color="#ff8a4c"/></linearGradient>
    <linearGradient id="e" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff6a2b"/><stop offset="1" stop-color="#ffc07a"/></linearGradient>
  </defs>
  <path d="M16 1.5 28.5 8.75v14.5L16 30.5 3.5 23.25V8.75Z" fill="url(#b)" stroke="url(#r)" stroke-width="1"/>
  <path d="M16 1.5 3.5 8.75 16 16Z" fill="#fff" fill-opacity=".07"/>
  <path d="M16 16 28.5 23.25 16 30.5Z" fill="#ff7a3d" fill-opacity=".1"/>
  <path d="M9.6 9.4 13 8.4v15.2l-3.4-1Z" fill="#ece8f2"/>
  <path d="M22.4 9.4 19 8.4v15.2l3.4-1Z" fill="#ece8f2"/>
  <rect x="13" y="14.3" width="6" height="3.4" fill="url(#e)"/>
</svg>`

/** Kuvat: tekstit sivujen otsikoista ja kuvauksista (SEO_ANALYTICS §2). */
export const OG_IMAGES = [
  { file: 'duo', theme: 'duo', kicker: 'Okkuva × Hades Design', title: 'Digimarkkinointi ja verkkosivut', text: 'Kokoa paketti, näe hinta heti ja varaa maksuton palaveri.' },
  { file: 'okkuva', theme: 'okkuva', kicker: 'Okkuva', title: 'UGC-videot ja kaupallinen yhteistyö', text: 'Mainosvideot yrityksesi kanaviin ja yhteistyöt Danielin somekanavissa.' },
  { file: 'hades', theme: 'hades', kicker: 'Hades Design', title: 'Verkkosivut yritykselle', text: 'Julkaise Facebookissa kuten ennenkin – verkkosivusi päivittyvät automaattisesti.' },
  { file: 'boost', theme: 'boost', kicker: 'Kunnon boosti', title: 'Verkkosivut ja digimarkkinointi yhdessä', text: 'Hades Designin verkkosivut ja Okkuvan videot – kertaluonteisista hinnoista −20\u00a0%.' },
]

function html(image, logo) {
  const dark = image.theme === 'hades'
  const titleFont = image.theme === 'hades' ? "'Fraunces Variable', serif" : image.theme === 'okkuva' ? "'Bricolage Grotesque Variable', sans-serif" : "'Hanken Grotesk Variable', sans-serif"
  const bg = {
    duo: 'radial-gradient(900px 500px at 100% 0%, #fbeadc 0%, transparent 60%), #f5f0e8',
    okkuva: 'radial-gradient(800px 520px at 100% 0%, #fff3e8 0%, transparent 60%), #fffcf8',
    hades: 'radial-gradient(700px 480px at 92% 10%, rgba(165,139,255,.22) 0%, transparent 60%), radial-gradient(700px 420px at 10% 110%, rgba(255,122,61,.22) 0%, transparent 60%), #09080d',
    boost: 'linear-gradient(105deg, #fffcf8 0 54%, #09080d 54% 100%)',
  }[image.theme]
  const okkuvaChip = `<span class="chip"><img src="${logo}" width="150" height="93" alt=""></span>`
  const marks = {
    duo: `${okkuvaChip}<span class="x">×</span>${HADES_MARK}`,
    okkuva: okkuvaChip,
    hades: HADES_MARK,
    boost: `${okkuvaChip}<span class="x">×</span>${HADES_MARK}`,
  }[image.theme]
  return `<!doctype html><html lang="fi"><head><meta charset="utf-8"><style>
@font-face { font-family: 'Hanken Grotesk Variable'; src: url('${font('hanken-grotesk', 'hanken-grotesk-latin-wght-normal.woff2')}') format('woff2'); font-weight: 100 900; }
@font-face { font-family: 'Bricolage Grotesque Variable'; src: url('${font('bricolage-grotesque', 'bricolage-grotesque-latin-wght-normal.woff2')}') format('woff2'); font-weight: 200 800; }
@font-face { font-family: 'Fraunces Variable'; src: url('${font('fraunces', 'fraunces-latin-wght-normal.woff2')}') format('woff2'); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; }
html, body { width: 1200px; height: 630px; }
body { background: ${bg}; color: ${dark ? '#ece8f2' : '#17151a'}; font-family: 'Hanken Grotesk Variable', sans-serif; position: relative; overflow: hidden; }
.bar { position: absolute; inset: 0 0 auto 0; height: 10px; background: linear-gradient(90deg, #ffa53a, #f86b2c); }
.wrap { position: absolute; left: 80px; top: 92px; width: ${image.theme === 'boost' ? 560 : 900}px; }
.kicker { font-size: 28px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: ${dark ? '#ffb36b' : '#b63c0b'}; }
h1 { font-family: ${titleFont}; font-size: ${image.theme === 'boost' ? 60 : 76}px; line-height: 1.04; font-weight: ${image.theme === 'hades' ? 560 : 760}; letter-spacing: -.02em; margin-top: 22px; }
p { font-size: ${image.theme === 'boost' ? 27 : 30}px; line-height: 1.35; margin-top: 26px; color: ${dark ? '#bdb6ca' : '#4a4650'}; max-width: ${image.theme === 'boost' ? 540 : 860}px; }
.marks { position: absolute; right: 80px; bottom: 70px; display: flex; align-items: center; gap: 22px; }
.chip { display: inline-flex; background: #fffcf8; border-radius: 22px; padding: 14px 18px; box-shadow: 0 0 0 1px #d9d0c3; }
.x { font-size: 44px; font-weight: 300; color: ${image.theme === 'boost' ? '#ece8f2' : dark ? '#bdb6ca' : '#4a4650'}; }
.url { position: absolute; left: 80px; bottom: 76px; font-size: 26px; font-weight: 600; color: ${dark ? '#bdb6ca' : '#4a4650'}; }
</style></head><body><div class="bar"></div><div class="wrap"><div class="kicker">${image.kicker}</div><h1>${image.title}</h1><p>${image.text}</p></div><div class="marks">${marks}</div><div class="url">okkuva.fi</div></body></html>`
}

export async function renderOgImages({ outDir = path.join(root, 'public', 'og') } = {}) {
  mkdirSync(outDir, { recursive: true })
  const logo = dataUri('public/brand/okkuva-logo-480.webp', 'image/webp')
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
    const written = []
    for (const image of OG_IMAGES) {
      await page.setContent(html(image, logo), { waitUntil: 'load' })
      await page.evaluate(() => document.fonts.ready)
      const families = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family))
      if (!families.length) throw new Error(`og: brändifontit eivät latautuneet (${image.file})`)
      const file = path.join(outDir, `${image.file}.png`)
      await page.screenshot({ path: file, type: 'png' })
      written.push(file)
    }
    return written
  } finally {
    await browser.close()
  }
}

if (isMain(import.meta.url)) {
  const files = await renderOgImages()
  for (const f of files) console.log(`og: ${path.relative(root, f)}`)
}
