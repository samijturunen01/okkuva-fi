/**
 * Analytiikka-adapteri (SEO_ANALYTICS.md §8, TP-21, Starter S24 muokattuna).
 *
 * TASO 0 (julkaisu): `site.analytics.provider = 'none'` → track() ei lähetä mitään eikä lataa
 * yhtään skriptiä. Liiketoiminnan mittari kulkee lähetyksen mukana backendiin (alkuperämetatieto:
 * aloitussivu, viittaava verkkotunnus, UTM, polunvaihdot – EMAIL_BACKEND.md §8.1).
 *
 * TASO 1 (valmiina, pois päältä – G-N10): kun omistajat valitsevat työkalun, lisätään sen adapteri
 * ADAPTERS-tauluun ja `provider`-arvo site.config.ts:ään. Lähetys vaatii silloin
 *   1. tuotantobuildin, 2. valitun adapterin, 3. suostumuksen (jos requireConsent, oletus true).
 * Ominaisuudet kulkevat aina sallintalistan läpi (events.ts) – ei henkilötietoja.
 */
import { site } from '../../../site.config'
import { getConsent, type Consent } from './consent'
import { sanitize, type AnalyticsEvent, type EventProps } from './events'

export { valueBand, type AnalyticsEvent, type EventProps } from './events'

export interface AnalyticsAdapter {
  send(event: AnalyticsEvent, props: EventProps): void
}

/** Tason 1 adapterit tarjoajan mukaan. Tyhjä = taso 0 (ei tarjoajaa valittu). */
const ADAPTERS: Partial<Record<string, () => Promise<AnalyticsAdapter>>> = {}

export interface AnalyticsGate {
  production: boolean
  provider: string
  adapterAvailable: boolean
  requireConsent: boolean
  consent: Consent
}

/** Puhdas portti – yksikkötestattu kaikilla yhdistelmillä. */
export function analyticsAllowed(g: AnalyticsGate): boolean {
  if (!g.production || g.provider === 'none' || !g.adapterAvailable) return false
  return !g.requireConsent || g.consent === 'granted'
}

const isProductionBuild = typeof __SITE_MODE__ !== 'undefined' && __SITE_MODE__ === 'production'

/** Kehitystä ja testejä varten: viimeisimmät (puhdistetut) tapahtumat, ei koskaan lähetetä. */
export const debugLog: Array<{ event: AnalyticsEvent; props: EventProps }> = []

let adapter: Promise<AnalyticsAdapter> | null = null

export function track(event: AnalyticsEvent, props: EventProps = {}): void {
  const clean = sanitize(event, props)
  if (!isProductionBuild) {
    debugLog.push({ event, props: clean })
    if (debugLog.length > 50) debugLog.shift()
  }
  const load = ADAPTERS[site.analytics.provider]
  const gate: AnalyticsGate = {
    production: isProductionBuild,
    provider: site.analytics.provider,
    adapterAvailable: Boolean(load),
    requireConsent: site.analytics.requireConsent,
    consent: getConsent(),
  }
  if (!load || !analyticsAllowed(gate)) return
  adapter ??= load()
  void adapter.then((a) => a.send(event, clean)).catch(() => undefined)
}
