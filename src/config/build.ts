/**
 * Build-aikainen asetusten ratkaisu (tila, base path, absoluuttinen URL, CNAME ja julkiset
 * integraatioarvot) site.config.ts:stä ja ympäristömuuttujista. Pohja: Starter S2/S6
 * (src/config/build.ts), muokattu kolmelle tilalle (ARCHITECTURE.md §8, TP-25).
 *
 * Käyttävät vite.config.ts, playwright.config.ts ja Node-skriptit. Selainkoodi saa ratkaistut
 * arvot käännösaikaisina vakioina (defineConstants). Node tuo tiedoston suoraan (type stripping).
 */
import { site, type SiteMode } from '../../site.config.ts'

export type BuildEnv = Record<string, string | undefined>

export interface ResolvedBuild {
  mode: SiteMode
  /** Viten base path, alkaa ja päättyy "/". */
  basePath: string
  /** Absoluuttinen osoite, josta build tarjoillaan (päättyy base pathiin). */
  siteUrl: string
  outDir: string
  /** GitHub Pagesin custom domain (CNAME), vain tuotannossa. */
  cname: string | null
  /** Apps Script -käyttöönoton URL (julkinen). Tyhjä = paikallinen esikatseluvastaaja. */
  formEndpoint: string
  /** Turnstilen julkinen sivuavain. */
  turnstileSiteKey: string
  /** Median perusosoite (TP-16). Tyhjä = sama origin. */
  mediaBaseUrl: string
}

/** Paikallisen GitHub Pages -tyylisen palvelimen portti (serve-dist, Playwright). */
export const DEFAULT_PORT = 4351

export function normalizeBase(value: string): string {
  const trimmed = value.trim().replace(/^\/+|\/+$/g, '')
  return trimmed ? `/${trimmed}/` : '/'
}

export function parseMode(value: string): SiteMode {
  if (value === 'development' || value === 'preview' || value === 'production') return value
  throw new Error(`Tuntematon SITE_MODE "${value}". Käytä development, preview tai production.`)
}

function parseUrl(value: string, what: string): URL {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('protocol')
    return url
  } catch {
    throw new Error(`${what} on oltava absoluuttinen http(s)-osoite, saatiin "${value}".`)
  }
}

function parseMediaBase(value: string): string {
  if (!value) return ''
  const url = parseUrl(value, 'MEDIA_BASE_URL')
  return url.href.endsWith('/') ? url.href : `${url.href}/`
}

const isLocalHost = (host: string) => host === 'localhost' || host === '127.0.0.1'

export function resolveBuild(env: BuildEnv = process.env, fallbackMode: SiteMode = site.defaultMode): ResolvedBuild {
  const clean = (v: string | undefined) => (v ?? '').trim()
  const mode = parseMode(clean(env.SITE_MODE) || fallbackMode)
  const outDir = clean(env.OUT_DIR) || 'dist'
  const formEndpoint = clean(env.FORM_ENDPOINT)
  if (formEndpoint) parseUrl(formEndpoint, 'FORM_ENDPOINT')
  const turnstileSiteKey = clean(env.TURNSTILE_SITE_KEY)
  const mediaBaseUrl = parseMediaBase(clean(env.MEDIA_BASE_URL))

  if (mode === 'production') {
    const raw = clean(env.SITE_URL) || site.deployment.productionUrl
    const url = parseUrl(raw, 'SITE_URL / deployment.productionUrl')
    const basePath = normalizeBase(env.BASE_PATH ?? url.pathname)
    const host = url.hostname
    return {
      mode,
      basePath,
      siteUrl: url.origin + basePath,
      outDir,
      cname: host.endsWith('.github.io') || isLocalHost(host) ? null : host,
      formEndpoint,
      turnstileSiteKey,
      mediaBaseUrl,
    }
  }

  // development / preview: oletuksena paikallinen palvelin; esikatselu github.io:ssa SITE_URLilla.
  let basePath: string
  let siteUrl: string
  if (clean(env.SITE_URL)) {
    const url = parseUrl(clean(env.SITE_URL), 'SITE_URL')
    basePath = normalizeBase(env.BASE_PATH ?? url.pathname)
    siteUrl = url.origin + basePath
  } else {
    basePath = normalizeBase(env.BASE_PATH ?? '/')
    siteUrl = `http://127.0.0.1:${DEFAULT_PORT}${basePath}`
  }
  return { mode, basePath, siteUrl, outDir, cname: null, formEndpoint, turnstileSiteKey, mediaBaseUrl }
}

/** Sovelluksen käännösaikaiset vakiot (src/vite-env.d.ts). */
export function defineConstants(build: ResolvedBuild): Record<string, string> {
  return {
    __SITE_MODE__: JSON.stringify(build.mode),
    __SITE_URL__: JSON.stringify(build.siteUrl),
    __FORM_ENDPOINT__: JSON.stringify(build.formEndpoint),
    __TURNSTILE_SITE_KEY__: JSON.stringify(build.turnstileSiteKey),
    __MEDIA_BASE_URL__: JSON.stringify(build.mediaBaseUrl),
  }
}
