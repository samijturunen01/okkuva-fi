/**
 * <head>-tagit reittirekisteristä ja site.config.ts:stä (Starter S5 muokattuna, SEO_ANALYTICS.md §2,
 * §6–§7). Sama puhdas funktio tuottaa prerenderöidyn HTML:n ja selaimen reitinvaihdot (HeadManager).
 *
 * development / preview: noindex, nofollow kaikilla sivuilla, ei canonicalia (TP-25).
 * production: index, follow indeksoitavilla; noindex, follow muilla; canonical ilman kyselyä.
 */
import type { SiteConfig, SiteMode } from '../../../site.config'
import { ancestorsOf, isIndexable, type AppRouteDef, type Theme } from '../routing/registry'
import { breadcrumbJsonLd, siteJsonLd } from './jsonld'

export interface HeadTag {
  tag: 'meta' | 'link' | 'script'
  attrs: Record<string, string>
  children?: string
}

export interface HeadInput {
  route: AppRouteDef
  routes: readonly AppRouteDef[]
  site: SiteConfig
  mode: SiteMode
  siteUrl: string
}

export interface HeadResult {
  title: string
  robots: string
  canonical: string | null
  theme: Theme
  tags: HeadTag[]
}

export const THEME_COLOR: Readonly<Record<Theme, string>> = { duo: '#f5f0e8', okkuva: '#fffcf8', hades: '#09080d' }

export function robotsFor(route: AppRouteDef, mode: SiteMode): string {
  if (mode !== 'production') return 'noindex, nofollow'
  return isIndexable(route) ? 'index, follow' : 'noindex, follow'
}

export function pageUrl(path: string, siteUrl: string): string {
  return path === '/' ? siteUrl : `${siteUrl}${path.replace(/^\/+/, '')}`
}

export function buildHead({ route, routes, site, mode, siteUrl }: HeadInput): HeadResult {
  const notFound = route.kind === 'notFound'
  const robots = robotsFor(route, mode)
  const url = notFound ? null : pageUrl(route.path, siteUrl)
  const canonical = mode === 'production' && url ? url : null
  const tags: HeadTag[] = []
  const meta = (attrs: Record<string, string>) => tags.push({ tag: 'meta', attrs })

  meta({ name: 'description', content: route.description })
  meta({ name: 'robots', content: robots })
  meta({ name: 'theme-color', content: THEME_COLOR[route.theme] })
  if (canonical) tags.push({ tag: 'link', attrs: { rel: 'canonical', href: canonical } })

  const image = route.ogImage ? pageUrl(`/${route.ogImage}`, siteUrl) : ''
  meta({ property: 'og:type', content: 'website' })
  meta({ property: 'og:locale', content: 'fi_FI' })
  meta({ property: 'og:site_name', content: site.name })
  meta({ property: 'og:title', content: route.title })
  meta({ property: 'og:description', content: route.description })
  if (url) meta({ property: 'og:url', content: url })
  if (image) {
    meta({ property: 'og:image', content: image })
    meta({ property: 'og:image:width', content: '1200' })
    meta({ property: 'og:image:height', content: '630' })
    meta({ property: 'og:image:alt', content: site.seo.ogImageAlt })
  }
  meta({ name: 'twitter:card', content: image ? 'summary_large_image' : 'summary' })

  // Rakenteinen data vain indeksoitaville sivuille (SEO_ANALYTICS.md §3).
  const jsonLd: object[] = []
  if (url && isIndexable(route)) {
    jsonLd.push(siteJsonLd(site, siteUrl))
    if (route.path !== '/') {
      const trail = [...ancestorsOf(routes, route), route]
      jsonLd.push(breadcrumbJsonLd(trail.map((r) => ({ name: r.path === '/' ? 'Etusivu' : (r.breadcrumbLabel ?? r.title), url: pageUrl(r.path, siteUrl) }))))
    }
    if (route.jsonLd) jsonLd.push(...route.jsonLd({ url, siteUrl, route }))
  }
  for (const data of jsonLd) {
    tags.push({ tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(data).replace(/</g, '\\u003c') })
  }
  return { title: route.title, robots, canonical, theme: route.theme, tags }
}

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
export const escapeHtml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Sarjallistaa tagit prerenderöityyn HTML:ään. data-head: HeadManager korvaa ne reitinvaihdossa. */
export function renderHeadTags(result: HeadResult): string {
  const lines = [`<title>${escapeHtml(result.title)}</title>`]
  for (const t of result.tags) {
    const attrs = Object.entries({ ...t.attrs, 'data-head': '' })
      .map(([k, v]) => (v === '' ? k : `${k}="${escapeAttr(v)}"`))
      .join(' ')
    lines.push(t.tag === 'script' ? `<script ${attrs}>${t.children ?? ''}</script>` : `<${t.tag} ${attrs} />`)
  }
  return lines.join('\n    ')
}

export interface CspInput {
  siteUrl: string
  formEndpoint: string
  mediaBaseUrl: string
}

/**
 * Content-Security-Policy meta-tagina (GitHub Pages ei salli vastausotsakkeita, TP-24,
 * SECURITY_PRIVACY.md §4). Ei inline-skriptejä. frame-ancestors ei toimi metana (jäännösriski T12).
 */
export function contentSecurityPolicy({ siteUrl, formEndpoint, mediaBaseUrl }: CspInput): string {
  const origin = (u: string) => {
    try {
      return new URL(u).origin
    } catch {
      return ''
    }
  }
  const media = mediaBaseUrl ? ` ${origin(mediaBaseUrl)}` : ''
  const form = formEndpoint && !/^https:\/\/script\.google(usercontent)?\.com$/.test(origin(formEndpoint)) ? ` ${origin(formEndpoint)}` : ''
  const directives = [
    "default-src 'self'",
    "script-src 'self' https://challenges.cloudflare.com",
    'frame-src https://challenges.cloudflare.com',
    `connect-src 'self' https://script.google.com https://script.googleusercontent.com${form}`,
    `img-src 'self' data:${media}`,
    `media-src 'self'${media}`,
    "font-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ]
  if (siteUrl.startsWith('https://')) directives.push('upgrade-insecure-requests')
  return directives.join('; ')
}
