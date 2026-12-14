/**
 * Selain- ja prerender-koodin näkymä asetuksiin: tila ja URL ovat käännösaikaisia vakioita
 * (vite.config.ts), joten tilakohtaiset koodipolut karsiutuvat buildista.
 * ÄLÄ tuo tätä src/routes.ts:stä (Playwright ja Node lataavat rekisterin ilman vakioita).
 */
import { site } from '../../site.config'
import { routes } from '../routes'
import { routesForMode } from './routing/registry'

export { site }

export const SITE_MODE = __SITE_MODE__
export const isProduction = __SITE_MODE__ === 'production'
export const isPreview = __SITE_MODE__ !== 'production'

/** Sivuston juuren absoluuttinen osoite (päättyy "/"). */
export const SITE_URL = __SITE_URL__
/** Julkaisun base path ("/" tai "/okkuva-fi/"). */
export const BASE_PATH = import.meta.env.BASE_URL
export const FORM_ENDPOINT = __FORM_ENDPOINT__
export const TURNSTILE_SITE_KEY = __TURNSTILE_SITE_KEY__
export const MEDIA_BASE_URL = __MEDIA_BASE_URL__

/** Tämän buildin reitit (devOnly-reitit vain development/preview). */
export const ROUTES = routesForMode(routes, SITE_MODE)

/** public/-kansion tiedosto base pathin kanssa: asset('og/duo.png') → /okkuva-fi/og/duo.png */
export function asset(path: string): string {
  return `${BASE_PATH}${path.replace(/^\/+/, '')}`
}

/** Mediatiedoston osoite (TP-16): MEDIA_BASE_URL tai sama origin. */
export function mediaUrl(key: string): string {
  const clean = key.replace(/^\/+/, '')
  return MEDIA_BASE_URL ? `${MEDIA_BASE_URL}${clean}` : asset(clean)
}
