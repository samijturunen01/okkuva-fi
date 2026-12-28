/**
 * Reittirekisterin tyypit ja puhtaat apufunktiot (Starter S4 muokattuna, STATE_MANAGEMENT.md §6.1):
 * ei navigaatiopakkoa, uudet kentät theme, pathId, step, guard, analyticsName.
 * Puhdasta dataa ja logiikkaa – Playwright ja Node voivat tuoda tämän.
 */
import type { PathId } from '../../domain/catalog/types'

export type Theme = 'duo' | 'okkuva' | 'hades'
/** Ostopolun vaihe: 1 palvelu (etusivu), 2 kokoa, 3 varaa (OP-33). */
export type Step = 1 | 2 | 3

export interface JsonLdContext {
  url: string
  siteUrl: string
  route: AppRouteDef
}

export interface AppRouteDef {
  /** Pysyvä tunniste; myös sivukomponenttien avain (src/app/pages.ts). */
  id: string
  /** Polku ilman base pathia, esim. "/digimarkkinointi/valitse". */
  path: string
  /** <title> sellaisenaan (≤ 65 merkkiä indeksoitavilla). */
  title: string
  /** Meta description (70–160 merkkiä indeksoitavilla). */
  description: string
  theme: Theme
  /** Ostopolun polku. */
  pathId?: PathId
  /** Ostopolun vaihe 1–3. */
  step?: Step
  /** Vaihesuoja (STATE_MANAGEMENT.md §6.2). */
  guard?: 'validSelection' | 'receipt'
  /** Analytiikan sivunimi ilman parametreja (SEO_ANALYTICS.md §8.3). */
  analyticsName: string
  /** false → aina noindex, ei sitemapissa. Oletus true. */
  indexable?: boolean
  /** Jakokuva public/-kansiossa (1200 × 630). */
  ogImage?: string
  /** Murupolun nimi (JSON-LD). */
  breadcrumbLabel?: string
  /** Sivukohtainen rakenteinen data – vain todennetuista faktoista. */
  jsonLd?: (ctx: JsonLdContext) => object[]
  /** Vain development- ja preview-buildeissa (esim. /_design). */
  devOnly?: boolean
  /** "notFound" = ainoa 404-sivu. */
  kind?: 'page' | 'notFound'
}

const PATH_RE = /^\/(?:_?[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?$/
const ID_RE = /^[a-z][a-z0-9-]*$/

/** "/palvelut/" → "/palvelut", "" → "/" (kysely, ankkuri ja loppukauttaviivat pois). */
export function normalizePath(pathname: string): string {
  const path = (pathname.split(/[?#]/)[0] ?? '').replace(/\/{2,}/g, '/').replace(/\/+$/, '')
  return path || '/'
}

/** Poistaa base pathin ("/repo/") selaimen polusta. */
export function stripBase(pathname: string, basePath: string): string {
  const base = basePath.replace(/\/$/, '')
  if (base && (pathname === base || pathname.startsWith(`${base}/`))) return pathname.slice(base.length) || '/'
  return pathname
}

export function isIndexable(route: AppRouteDef): boolean {
  return route.kind !== 'notFound' && route.indexable !== false && !route.devOnly
}

export function pageRoutes<T extends AppRouteDef>(routes: readonly T[]): T[] {
  return routes.filter((r) => r.kind !== 'notFound')
}

export function notFoundRoute<T extends AppRouteDef>(routes: readonly T[]): T {
  const route = routes.find((r) => r.kind === 'notFound')
  if (!route) throw new Error('Reittirekisterissä ei ole notFound-reittiä.')
  return route
}

/** Reitit, jotka kuuluvat tähän buildiin (devOnly vain development/preview). */
export function routesForMode<T extends AppRouteDef>(routes: readonly T[], mode: string): T[] {
  return routes.filter((r) => !r.devOnly || mode !== 'production')
}

/** Kirjainkoko merkitsee kuten GitHub Pagesissa: "/Digimarkkinointi" on 404. */
export function matchRoute<T extends AppRouteDef>(routes: readonly T[], pathname: string): T | null {
  const path = normalizePath(pathname)
  return pageRoutes(routes).find((r) => r.path === path) ?? null
}

/** Ostopolun reitti: polku + vaihe → reitti. */
export function stepRoute<T extends AppRouteDef>(routes: readonly T[], pathId: PathId, step: Step): T | undefined {
  return routes.find((r) => r.pathId === pathId && r.step === step)
}

/** Murupolun esivanhemmat (etusivu + olemassa olevat yläpolut). */
export function ancestorsOf<T extends AppRouteDef>(routes: readonly T[], route: T): T[] {
  const chain: T[] = []
  const home = matchRoute(routes, '/')
  if (home && route.path !== '/') chain.push(home)
  const segments = route.path.split('/').filter(Boolean)
  for (let i = 1; i < segments.length; i++) {
    const parent = matchRoute(routes, `/${segments.slice(0, i).join('/')}`)
    if (parent) chain.push(parent)
  }
  return chain
}

export interface LegacyRedirect {
  from: string
  to: string
  label: string
}

/** Tarkistaa rekisterin; heittää yhden virheen kaikista ongelmista (build ja testit epäonnistuvat). */
export function validateRoutes(routes: readonly AppRouteDef[], redirects: readonly LegacyRedirect[] = []): string[] {
  const problems: string[] = []
  const ids = new Set<string>()
  const paths = new Set<string>()
  const titles = new Map<string, string>()
  for (const r of routes) {
    const where = `reitti "${r.id}"`
    if (!ID_RE.test(r.id)) problems.push(`${where}: tunniste a–z, 0–9, "-"`)
    if (ids.has(r.id)) problems.push(`${where}: kaksoistunniste`)
    ids.add(r.id)
    if (!r.title.trim()) problems.push(`${where}: tyhjä title`)
    if (!r.description.trim()) problems.push(`${where}: tyhjä description`)
    if (!r.analyticsName.trim()) problems.push(`${where}: tyhjä analyticsName`)
    if ((r.step !== undefined) !== (r.pathId !== undefined) && r.step !== 1) problems.push(`${where}: step ja pathId kuuluvat yhteen`)
    if (r.kind === 'notFound') continue
    if (!PATH_RE.test(r.path)) problems.push(`${where}: polku "${r.path}" ei kelpaa`)
    if (paths.has(r.path)) problems.push(`${where}: kaksoispolku "${r.path}"`)
    paths.add(r.path)
    if (isIndexable(r)) {
      const other = titles.get(r.title)
      if (other) problems.push(`${where}: title sama kuin reitillä "${other}"`)
      titles.set(r.title, r.id)
      if (r.title.length > 65) problems.push(`${where}: title yli 65 merkkiä`)
      if (r.description.length < 70 || r.description.length > 160) problems.push(`${where}: description ei ole 70–160 merkkiä (${r.description.length})`)
    }
  }
  if (routes.filter((r) => r.kind === 'notFound').length !== 1) problems.push('täsmälleen yksi notFound-reitti')
  if (!routes.some((r) => r.path === '/' && r.kind !== 'notFound')) problems.push('etusivu "/" puuttuu')
  for (const redirect of redirects) {
    if (paths.has(redirect.from)) problems.push(`ohjaus "${redirect.from}" on myös reitti`)
    if (!paths.has(redirect.to)) problems.push(`ohjauksen "${redirect.from}" kohde "${redirect.to}" ei ole reitti`)
    if (redirects.some((x) => x.from === redirect.to)) problems.push(`ohjauksen "${redirect.from}" kohde on itse ohjaus`)
  }
  return problems
}

export function defineRoutes(routes: readonly AppRouteDef[], redirects: readonly LegacyRedirect[]): readonly AppRouteDef[] {
  const problems = validateRoutes(routes, redirects)
  if (problems.length) throw new Error(`Virheellinen reittirekisteri (src/routes.ts):\n- ${problems.join('\n- ')}`)
  return routes
}
