/**
 * Kirjoittaa staattisen HTML:n jokaiselle reitille (Starter S3 muokattuna, TP-10):
 *
 *   /                     → index.html
 *   /digimarkkinointi     → digimarkkinointi.html + digimarkkinointi/index.html
 *   tuntemattomat polut   → 404.html (HTTP 404; sovellus hydratoi 404-sivun)
 *   vanhat okkuva.fi-polut → meta refresh -ohjaussivut (SEO_ANALYTICS.md §4)
 *
 * Jokainen sivu saa oman <head>-osan, teeman (<html data-theme>) ja CSP-metan. Lisäksi robots.txt,
 * .nojekyll sekä tuotannossa sitemap.xml ja CNAME.
 */
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

const MARKERS = ['<!--head:start-->', '<!--head:end-->', '<!--app-->', '<!--csp-->', '<html lang="fi">']

async function write(file, content) {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, content)
}

const escapeXml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const filesFor = (p) => (p === '/' ? ['index.html'] : [`${p.slice(1)}.html`, `${p.slice(1)}/index.html`])

export function redirectPage({ to, label, siteUrl, basePath, production }) {
  const target = `${basePath}${to.replace(/^\//, '')}`
  const canonical = `${siteUrl}${to.replace(/^\//, '')}`
  return `<!doctype html>
<html lang="fi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex${production ? '' : ', nofollow'}" />
    <meta http-equiv="refresh" content="0; url=${escapeXml(target)}" />
    ${production ? `<link rel="canonical" href="${escapeXml(canonical)}" />` : ''}
    <title>Sivu on siirtynyt – ${escapeXml(label)}</title>
  </head>
  <body style="font-family:system-ui,sans-serif;background:#f5f0e8;color:#17151a;padding:2rem">
    <p>Sivu on siirtynyt: <a href="${escapeXml(target)}">${escapeXml(label)}</a></p>
  </body>
</html>
`
}

export async function prerender({ entry, distDir, log = console.log }) {
  const { render, headFor, routes, site, build, pageRoutes, notFoundRoute, isIndexable, NOT_FOUND_PATH, LEGACY_REDIRECTS, csp, pageFiles } = entry
  const template = await readFile(path.join(distDir, 'index.html'), 'utf8')
  for (const marker of MARKERS) {
    if (!template.includes(marker)) throw new Error(`index.html: merkintä ${marker} puuttuu`)
  }

  const assets = await readdir(path.join(distDir, 'assets')).catch(() => [])
  const fontPreloads = site.performance.preloadFonts
    .map((source) => {
      const file = assets.find((f) => f.endsWith('.woff2') && new RegExp(source).test(f))
      if (!file) log(`varoitus: preloadFonts-kuviota ${source} vastaavaa fonttia ei löytynyt`)
      return file
    })
    .filter(Boolean)
    .map((file) => `<link rel="preload" href="${build.basePath}assets/${file}" as="font" type="font/woff2" crossorigin />`)
  const cspTag = `<meta http-equiv="Content-Security-Policy" content="${escapeXml(csp)}" />`

  // Reitin oma CSS ja JS-chunk suoraan HTML:ään (ei tyylitöntä ensipiirtoa, ei CLS:ää). Viten manifest:
  // sivun lähdetiedosto → css + staattiset importit rekursiivisesti. Templaatissa jo olevat ohitetaan.
  const manifestFile = path.join(distDir, '.vite', 'manifest.json')
  const manifest = JSON.parse(await readFile(manifestFile, 'utf8').catch(() => '{}'))
  const routeAssets = (routeId) => {
    const css = new Set()
    const js = new Set()
    const visit = (key, top) => {
      const chunk = manifest[key]
      if (!chunk) return
      if (!top && js.has(chunk.file)) return
      js.add(chunk.file)
      for (const c of chunk.css ?? []) css.add(c)
      for (const i of chunk.imports ?? []) visit(i, false)
    }
    const file = pageFiles?.[routeId]
    if (file) visit(file, true)
    if (file && !manifest[file]) log(`varoitus: ${file} puuttuu Viten manifestista`)
    const already = (f) => template.includes(`/${f}"`)
    return [
      ...[...css].filter((f) => !already(f)).map((f) => `<link rel="stylesheet" crossorigin href="${build.basePath}${f}">`),
      ...[...js].filter((f) => !already(f)).map((f) => `<link rel="modulepreload" crossorigin href="${build.basePath}${f}">`),
    ].join('\n    ')
  }

  const pageHtml = async (route, location) => {
    const body = await render(location)
    const head = headFor(route)
    return template
      .replace('<html lang="fi">', `<html lang="fi" data-theme="${head.theme}">`)
      .replace('<!--csp-->', () => cspTag)
      .replace(/<!--head:start-->[\s\S]*?<!--head:end-->/, () => [...fontPreloads, head.html].join('\n    '))
      .replace('<!--app-->', () => body)
      .replace('</head>', () => `  ${routeAssets(route.id)}\n  </head>`)
  }

  const pages = pageRoutes(routes)
  for (const route of pages) {
    const html = await pageHtml(route, route.path)
    for (const file of filesFor(route.path)) await write(path.join(distDir, file), html)
  }
  await write(path.join(distDir, '404.html'), await pageHtml(notFoundRoute(routes), NOT_FOUND_PATH))

  const production = build.mode === 'production'
  for (const redirect of LEGACY_REDIRECTS) {
    const html = redirectPage({ ...redirect, siteUrl: build.siteUrl, basePath: build.basePath, production })
    for (const file of filesFor(redirect.from)) await write(path.join(distDir, file), html)
  }

  const url = (p) => (p === '/' ? build.siteUrl : `${build.siteUrl}${p.slice(1)}`)
  if (production) {
    const lastmod = new Date().toISOString().slice(0, 10)
    const entries = pages.filter(isIndexable).map((r) => `  <url>\n    <loc>${escapeXml(url(r.path))}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
    await write(path.join(distDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`)
    await write(path.join(distDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${build.siteUrl}sitemap.xml\n`)
    const host = new URL(build.siteUrl).hostname
    if (!host.endsWith('.github.io') && host !== 'localhost' && host !== '127.0.0.1') await write(path.join(distDir, 'CNAME'), `${host}\n`)
  } else {
    await write(
      path.join(distDir, 'robots.txt'),
      'User-agent: *\nAllow: /\n\n# Esikatselu – ei virallinen sivusto. Indeksointi sallitaan, jotta hakukoneet lukevat\n# jokaisen sivun <meta name="robots" content="noindex, nofollow">.\n',
    )
  }
  await write(path.join(distDir, '.nojekyll'), '')
  await rm(path.join(distDir, '.vite'), { recursive: true, force: true })

  // Mediat: vain tämän buildin näkyvien referenssien tiedostot (tuotannossa vahvistamattomia ei kopioida).
  let copied = 0
  if (!entry.mediaBaseUrl) {
    for (const { key, kind } of entry.mediaKeys) {
      const [dir, prefix] = kind === 'video' ? [key, ''] : key.split('/')
      const from = path.join(process.cwd(), 'media', dir)
      const files = await readdir(from).catch(() => [])
      for (const file of files.filter((f) => (kind === 'video' ? true : f.startsWith(`${prefix}-`)))) {
        await mkdir(path.join(distDir, 'media', dir), { recursive: true })
        await copyFile(path.join(from, file), path.join(distDir, 'media', dir, file))
        copied++
      }
    }
  }
  log(`Prerenderöity ${pages.length} reittiä + 404.html + ${LEGACY_REDIRECTS.length} ohjaussivua, ${copied} mediatiedostoa (${build.mode}) → ${build.siteUrl}`)
}
