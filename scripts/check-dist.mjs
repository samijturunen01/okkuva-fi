/**
 * Valmiin buildin staattinen laaduntarkistus (Starter S15 muokattuna; TESTING.md §8, §10).
 * Ajetaan `npm run build`in jälkeen ja CI:ssä. Tilakohtainen (development/preview/production).
 *
 * Virheet: prerender-merkinnät jäljellä · undefined/NaN/[object Object] · title, description,
 * <html lang> tai data-theme puuttuu · ei täsmälleen yhtä <h1>:tä · title/description-duplikaatit
 * indeksoitavilla · rikkinäiset sisäiset linkit, kuvat tai assetit · <img> ilman alt-tekstiä ·
 * target=_blank ilman noopeneria · virheellinen JSON-LD · robots/canonical väärin tilaan nähden ·
 * ohjaussivujen kohteet · sitemap/robots/CNAME/.nojekyll/404 · CSP-meta puuttuu · tuotannossa
 * paikkamerkkejä ("[KUVA:", "Oikeudet vahvistamatta", "Esikatselu") · useampi fetchpriority="high" ·
 * og:image puuttuu tai ei ole 1200 × 630 PNG.
 *
 *   node scripts/check-dist.mjs [--dir dist]
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { resolveBuild } from '../src/config/build.ts'
import { isMain } from './lib/is-main.mjs'

export function checkDist({ dir, mode, basePath, siteUrl, cname }) {
  const errors = []
  const warnings = []
  const base = basePath
  const production = mode === 'production'

  if (!existsSync(dir)) return { errors: [`${dir} puuttuu – aja npm run build`], warnings, pages: 0 }

  const htmlFiles = (d = dir, prefix = '') =>
    readdirSync(d).flatMap((name) => {
      const full = path.join(d, name)
      const rel = prefix ? `${prefix}/${name}` : name
      if (statSync(full).isDirectory()) return ['assets', 'media', 'og', 'brand'].includes(name) && !prefix ? [] : htmlFiles(full, rel)
      return name.endsWith('.html') ? [rel] : []
    })

  const existsExact = (rel) => {
    let current = dir
    for (const segment of rel.split('/').filter(Boolean)) {
      if (!existsSync(current) || !readdirSync(current).includes(segment)) return false
      current = path.join(current, segment)
    }
    return statSync(current).isFile()
  }
  const resolves = (sitePath) => {
    const clean = decodeURIComponent(sitePath.split(/[?#]/)[0]).replace(/^\/+/, '')
    if (clean === '') return existsSync(path.join(dir, 'index.html'))
    return [clean, `${clean.replace(/\/$/, '')}.html`, `${clean.replace(/\/$/, '')}/index.html`].some(existsExact)
  }
  const local = (href) => {
    const p = href.split(/[?#]/)[0]
    if (p === base.replace(/\/$/, '')) return '/'
    return p.startsWith(base) ? `/${p.slice(base.length)}` : null
  }
  const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]
  const all = (html, re) => [...html.matchAll(re)].map((m) => m[0])

  const files = htmlFiles()
  const titles = new Map()
  const descriptions = new Map()
  let indexable = 0
  const ogChecked = new Set()

  for (const file of files) {
    const html = readFileSync(path.join(dir, file), 'utf8')
    const where = file
    const primary = !file.endsWith('/index.html')
    const redirect = /<meta http-equiv="refresh"/.test(html)
    const body = html.slice(html.indexOf('<body'))
    const robots = attr(html.match(/<meta[^>]*name="robots"[^>]*>/)?.[0] ?? '', 'content') ?? ''
    const canonical = attr(html.match(/<link[^>]*rel="canonical"[^>]*>/)?.[0] ?? '', 'href')

    if (redirect) {
      const target = attr(html.match(/<meta http-equiv="refresh"[^>]*>/)?.[0] ?? '', 'content')?.replace(/^0; url=/, '') ?? ''
      if (!robots.startsWith('noindex')) errors.push(`${where}: ohjaussivu ilman noindexiä`)
      const p = local(target)
      if (!p || !resolves(p)) errors.push(`${where}: ohjauksen kohde ${target} ei ole olemassa`)
      if (production && !canonical?.startsWith(siteUrl)) errors.push(`${where}: ohjaussivulta puuttuu canonical`)
      if (!body.includes(`href="${target}"`)) errors.push(`${where}: ohjaussivulta puuttuu näkyvä linkki`)
      continue
    }

    if (html.includes('<!--app-->') || html.includes('<!--head:start-->') || html.includes('<!--csp-->')) errors.push(`${where}: prerender-merkintöjä jäljellä`)
    if (/>\s*(undefined|null|NaN|\[object Object\])\s*</.test(body)) errors.push(`${where}: renderöi undefined/null/NaN/[object Object]`)
    if (!/<meta http-equiv="Content-Security-Policy"/.test(html)) errors.push(`${where}: CSP-meta puuttuu`)
    if (!/<meta name="referrer" content="strict-origin-when-cross-origin"/.test(html)) errors.push(`${where}: referrer-meta puuttuu`)

    const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim()
    if (!title) errors.push(`${where}: <title> puuttuu`)
    const description = attr(html.match(/<meta[^>]*name="description"[^>]*>/)?.[0] ?? '', 'content')
    if (!description) errors.push(`${where}: meta description puuttuu`)
    if (!/<html lang="fi" data-theme="(duo|okkuva|hades)">/.test(html)) errors.push(`${where}: <html lang="fi" data-theme> puuttuu`)

    const h1 = (body.match(/<h1[\s>]/g) ?? []).length
    if (h1 !== 1) errors.push(`${where}: ${h1} <h1>-elementtiä (pitää olla täsmälleen 1)`)

    if (!production) {
      if (robots !== 'noindex, nofollow') errors.push(`${where}: esikatselusivu ilman "noindex, nofollow"`)
      if (canonical) errors.push(`${where}: esikatselusivulla ei saa olla canonicalia`)
    } else {
      if (/\[KUVA:|Oikeudet vahvistamatta|Esikatselu – ei julkaistu/.test(body)) errors.push(`${where}: tuotantosivulla paikkamerkki tai esikatselumerkintä`)
      if (file === '404.html') {
        if (!robots.startsWith('noindex')) errors.push(`${where}: 404-sivun on oltava noindex`)
      } else {
        if (!canonical?.startsWith(siteUrl)) errors.push(`${where}: canonical "${canonical}" ei ole osoitteessa ${siteUrl}`)
        else if (canonical.includes('?')) errors.push(`${where}: canonical sisältää kyselyn`)
        if (robots.startsWith('index') && primary) indexable++
      }
    }
    if (primary && file !== '404.html' && robots.startsWith('index')) {
      if (title) titles.set(title, [...(titles.get(title) ?? []), file])
      if (description) descriptions.set(description, [...(descriptions.get(description) ?? []), file])
      if (title && title.length > 65) errors.push(`${where}: title ${title.length} merkkiä (≤ 65)`)
      if (description && (description.length < 70 || description.length > 160)) errors.push(`${where}: description ${description.length} merkkiä (70–160)`)
    }

    for (const json of [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1])) {
      try {
        JSON.parse(json)
      } catch {
        errors.push(`${where}: virheellinen JSON-LD`)
      }
    }
    if (/<script(?![^>]*\s(src|type="application\/ld\+json"))[^>]*>/.test(html.replace(/<script[^>]*type="module"[^>]*src="[^"]*"[^>]*><\/script>/g, ''))) {
      errors.push(`${where}: inline-skripti (CSP script-src ei salli)`)
    }

    for (const tag of all(body, /<a\s[^>]*>/g)) {
      const href = attr(tag, 'href') ?? ''
      if (/target="_blank"/.test(tag) && !/rel="[^"]*noopener/.test(tag)) errors.push(`${where}: target=_blank ilman rel="noopener": ${href}`)
      if (!href.startsWith('/') || href.startsWith('//')) continue
      const p = local(href)
      if (p === null) errors.push(`${where}: linkki base pathin ulkopuolelle ${href}`)
      else if (!resolves(p)) errors.push(`${where}: rikkinäinen linkki ${href}`)
    }
    for (const tag of all(body, /<img\s[^>]*>/g)) {
      if (!/\salt="/.test(tag)) errors.push(`${where}: <img> ilman alt-tekstiä: ${tag.slice(0, 80)}…`)
      const src = attr(tag, 'src') ?? ''
      if (src.startsWith('/') && !resolves(local(src) ?? src)) errors.push(`${where}: kuva puuttuu ${src}`)
    }
    if (all(body, /fetchpriority="high"/g).length > 1) errors.push(`${where}: useampi fetchpriority="high"-kuva`)
    const ogImage = attr(html.match(/<meta[^>]*property="og:image"[^>]*>/)?.[0] ?? '', 'content')
    if (ogImage) {
      if (!ogImage.startsWith(siteUrl)) errors.push(`${where}: og:image ${ogImage} ei ole osoitteessa ${siteUrl}`)
      else {
        const rel = ogImage.slice(siteUrl.length).replace(/^\/+/, '')
        if (!existsExact(rel)) errors.push(`${where}: og:image puuttuu ${rel}`)
        else if (!ogChecked.has(rel)) {
          ogChecked.add(rel)
          const png = readFileSync(path.join(dir, rel))
          const ok = png.subarray(1, 4).toString('latin1') === 'PNG' && png.readUInt32BE(16) === 1200 && png.readUInt32BE(20) === 630
          if (!ok) errors.push(`${rel}: OG-kuvan on oltava 1200 × 630 PNG`)
        }
      }
    }
    for (const tag of all(html, /<(?:link|script)\s[^>]*(?:href|src)="\/[^"]*"[^>]*>/g)) {
      const ref = attr(tag, 'href') ?? attr(tag, 'src') ?? ''
      const p = local(ref)
      if (p && !resolves(p)) errors.push(`${where}: puuttuva tiedosto ${ref}`)
    }
  }

  for (const [title, list] of titles) if (list.length > 1) errors.push(`title-duplikaatti "${title}": ${list.join(', ')}`)
  for (const [d, list] of descriptions) if (list.length > 1) errors.push(`description-duplikaatti "${d.slice(0, 40)}…": ${list.join(', ')}`)

  if (!existsSync(path.join(dir, '404.html'))) errors.push('404.html puuttuu')
  if (!existsSync(path.join(dir, '.nojekyll'))) errors.push('.nojekyll puuttuu')
  if (!existsSync(path.join(dir, 'robots.txt'))) errors.push('robots.txt puuttuu')
  const sitemap = path.join(dir, 'sitemap.xml')
  if (production) {
    if (!existsSync(sitemap)) errors.push('sitemap.xml puuttuu tuotantobuildista')
    else {
      const locs = (readFileSync(sitemap, 'utf8').match(/<loc>/g) ?? []).length
      if (locs !== indexable) errors.push(`sitemap.xml: ${locs} osoitetta, indeksoitavia sivuja ${indexable}`)
    }
    if (!readFileSync(path.join(dir, 'robots.txt'), 'utf8').includes(`Sitemap: ${siteUrl}sitemap.xml`)) errors.push('robots.txt: Sitemap-rivi puuttuu')
    if (cname && readFileSync(path.join(dir, 'CNAME'), 'utf8').trim() !== cname) errors.push('CNAME ei vastaa tuotannon domainia')
  } else {
    if (existsSync(sitemap)) errors.push('esikatselubuildissa ei saa olla sitemap.xml:ää')
    if (existsSync(path.join(dir, 'CNAME'))) errors.push('esikatselubuildissa ei saa olla CNAMEa')
  }
  return { errors, warnings, pages: files.length }
}

if (isMain(import.meta.url)) {
  const i = process.argv.indexOf('--dir')
  try {
    process.loadEnvFile('.env')
  } catch {
    /* ei .env-tiedostoa */
  }
  const build = resolveBuild(process.env)
  const dir = path.resolve(i > -1 ? process.argv[i + 1] : build.outDir)
  const { errors, warnings, pages } = checkDist({ dir, mode: build.mode, basePath: build.basePath, siteUrl: build.siteUrl, cname: build.cname })
  for (const w of warnings) console.warn(`varoitus  ${w}`)
  if (errors.length) {
    for (const e of errors) console.error(`virhe     ${e}`)
    console.error(`\ncheck-dist: ${errors.length} virhettä (${pages} HTML-tiedostoa, ${build.mode})`)
    process.exit(1)
  }
  console.log(`check-dist: OK – ${pages} HTML-tiedostoa (${build.mode}), ${warnings.length} varoitusta`)
}
