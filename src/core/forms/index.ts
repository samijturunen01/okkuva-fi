import { FORM_ENDPOINT, TURNSTILE_SITE_KEY, isProduction } from '../runtime'
import { helsinkiTodayForTransport } from './today'
import { createAppsScriptTransport, createPreviewTransport, type Transport } from './transport'

let transport: Transport | null = null

/**
 * Tämän buildin lähetyskerros: Apps Script, jos endpoint ja Turnstile on asetettu; esikatselussa
 * muuten paikallinen esikatseluvastaaja. Tuotannossa ilman asetuksia ei koskaan teeskennellä
 * onnistumista – pyyntö epäonnistuu ja asiakkaalle näytetään sähköpostiosoite (verify-deploy estää
 * tällaisen julkaisun).
 */
export function getTransport(): Transport {
  if (transport) return transport
  if (FORM_ENDPOINT && TURNSTILE_SITE_KEY) transport = createAppsScriptTransport({ endpoint: FORM_ENDPOINT, siteKey: TURNSTILE_SITE_KEY })
  else if (!isProduction) transport = createPreviewTransport(helsinkiTodayForTransport)
  else transport = { kind: 'apps-script', prepare() {}, submit: async () => ({ type: 'error', code: 'SERVER_ERROR' }) }
  return transport
}
