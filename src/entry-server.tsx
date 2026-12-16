/**
 * Prerenderöinnin sisääntulo – scripts/build.mjs kääntää tämän SSR-bundleksi samalla Vite-
 * konfiguraatiolla kuin asiakasbundlen, ja scripts/prerender.mjs käyttää sitä buildin aikana.
 * Ei koskaan selaimeen.
 */
import { StrictMode } from 'react'
import { prerenderToNodeStream } from 'react-dom/static'
import { StaticRouter } from 'react-router'
import { site } from '../site.config'
import { App } from './app/App'
import { PAGE_FILES, PAGES } from './app/pages'
import { buildHead, contentSecurityPolicy, renderHeadTags } from './core/seo/head'
import { isIndexable, notFoundRoute, pageRoutes, type AppRouteDef } from './core/routing/registry'
import { BASE_PATH, FORM_ENDPOINT, MEDIA_BASE_URL, ROUTES, SITE_MODE, SITE_URL } from './core/runtime'
import { LEGACY_REDIRECTS } from './routes'
import { REFERENCES } from './content/references/references'
import { visible } from './content/references/filters'

export const build = { mode: SITE_MODE, siteUrl: SITE_URL, basePath: BASE_PATH }
export { site, isIndexable, notFoundRoute, pageRoutes, LEGACY_REDIRECTS }
export const routes = ROUTES
export const pageFiles = PAGE_FILES

/** Polku, jota mikään reitti ei vastaa – 404.html. */
export const NOT_FOUND_PATH = '/__ei-loydy__'

export async function render(path: string): Promise<string> {
  await Promise.all(Object.values(PAGES).map((p) => p.preload()))
  const basename = BASE_PATH.replace(/\/$/, '') || '/'
  const location = `${basename === '/' ? '' : basename}${path}`
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <StaticRouter location={location} basename={basename}>
        <App />
      </StaticRouter>
    </StrictMode>,
  )
  const chunks: Buffer[] = []
  for await (const chunk of prelude) chunks.push(Buffer.from(chunk))
  return Buffer.concat(chunks).toString('utf8')
}

export function headFor(route: AppRouteDef): { html: string; theme: string; robots: string; canonical: string | null } {
  const head = buildHead({ route, routes: ROUTES, site, mode: SITE_MODE, siteUrl: SITE_URL })
  return { html: renderHeadTags(head), theme: head.theme, robots: head.robots, canonical: head.canonical }
}

export const csp = contentSecurityPolicy({ siteUrl: SITE_URL, formEndpoint: FORM_ENDPOINT, mediaBaseUrl: MEDIA_BASE_URL })

/** Tämän buildin näkyvien referenssien mediat (tuotanto: vain julkaistut, R2/R10) – build.mjs kopioi vain nämä. */
export const mediaKeys: Array<{ key: string; kind: 'image' | 'video' }> = visible(REFERENCES, SITE_MODE).flatMap((r) => [
  ...(r.media.images ?? []).map((i) => ({ key: i.key, kind: 'image' as const })),
  ...(r.media.video ? [{ key: r.media.video.key, kind: 'video' as const }] : []),
])
export const mediaBaseUrl = MEDIA_BASE_URL
