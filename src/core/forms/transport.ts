/**
 * Lähetyskerros (Starter S9 laajennettuna, EMAIL_BACKEND.md §4–§6):
 *  - FORM_ENDPOINT + Turnstile → Apps Script: POST text/plain JSON (ei CORS-esitarkistusta),
 *    vain { ok: true } on onnistuminen, 25 s aikakatkaisu → epävarma tila, IN_PROGRESS → automaattinen
 *    uusinta 3 s välein enintään 3 kertaa, sama submissionId uusinnoissa (idempotenssi).
 *  - Ei endpointia (esikatselu / kehitys) → paikallinen esikatseluvastaaja: ajaa saman validoinnin ja
 *    hinnan uudelleenlaskennan kuin backend, EI lähetä mitään ja merkitsee tuloksen esikatseluksi.
 */
import { validateSlot } from '../../domain/booking/booking'
import { CATALOG_VERSION } from '../../domain/catalog/catalog'
import { isPathId } from '../../domain/catalog/catalog'
import { price } from '../../domain/pricing/price'
import { checkShape, validate } from '../../domain/selection/validate'
import { formatRequestId, validateContact, validateContactMessage } from '../../domain/submission/submission'
import { getTurnstileToken, loadTurnstile } from './turnstile'

export type BackendCode =
  | 'BAD_REQUEST'
  | 'SPAM_SUSPECTED'
  | 'TURNSTILE_FAILED'
  | 'RATE_LIMITED'
  | 'VALIDATION'
  | 'SELECTION_INVALID'
  | 'SLOT_INVALID'
  | 'PRICE_CHANGED'
  | 'CATALOG_VERSION'
  | 'QUOTA_EXCEEDED'
  | 'IN_PROGRESS'
  | 'MAIL_FAILED'
  | 'SERVER_ERROR'
  | 'CAPTCHA_UNAVAILABLE'

export type SubmitOutcome =
  | { type: 'ok'; requestId: string; confirmation: 'sent' | 'failed'; preview: boolean }
  | { type: 'error'; code: BackendCode; retryAfterSec?: number; fields?: Record<string, string>; reason?: string }
  | { type: 'uncertain' }

export interface RequestBody {
  kind: 'booking' | 'contact'
  schema: 1
  submissionId: string
  [key: string]: unknown
}

export interface Transport {
  kind: 'apps-script' | 'preview'
  /** Lataa Turnstilen lomakkeen ensimmäisessä vuorovaikutuksessa (Starter S10). */
  prepare(): void
  submit(body: RequestBody): Promise<SubmitOutcome>
}

export const TIMEOUT_MS = 25_000
export const SLOW_MS = 6_000
const KNOWN: ReadonlySet<string> = new Set([
  'BAD_REQUEST',
  'SPAM_SUSPECTED',
  'TURNSTILE_FAILED',
  'RATE_LIMITED',
  'VALIDATION',
  'SELECTION_INVALID',
  'SLOT_INVALID',
  'PRICE_CHANGED',
  'CATALOG_VERSION',
  'QUOTA_EXCEEDED',
  'IN_PROGRESS',
  'MAIL_FAILED',
  'SERVER_ERROR',
])

export interface AppsScriptOptions {
  endpoint: string
  siteKey: string
  fetchImpl?: typeof fetch
  getToken?: (siteKey: string, action: string) => Promise<string>
  sleep?: (ms: number) => Promise<void>
  timeoutMs?: number
}

export function createAppsScriptTransport(o: AppsScriptOptions): Transport {
  const doFetch = o.fetchImpl ?? ((...a: Parameters<typeof fetch>) => fetch(...a))
  const token = o.getToken ?? ((key, action) => getTurnstileToken(key, action, 'fi'))
  const sleep = o.sleep ?? ((ms) => new Promise<void>((r) => setTimeout(r, ms)))
  const timeoutMs = o.timeoutMs ?? TIMEOUT_MS

  const once = async (body: RequestBody): Promise<SubmitOutcome> => {
    let turnstileToken: string
    try {
      turnstileToken = await token(o.siteKey, body.kind)
    } catch {
      return { type: 'error', code: 'CAPTCHA_UNAVAILABLE' }
    }
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const response = await doFetch(o.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ ...body, turnstileToken }),
        redirect: 'follow',
        signal: controller.signal,
      })
      const data = (await response.json().catch(() => null)) as Record<string, unknown> | null
      if (!data) return { type: 'uncertain' }
      if (data.ok === true && typeof data.requestId === 'string') {
        return { type: 'ok', requestId: data.requestId, confirmation: data.confirmation === 'failed' ? 'failed' : 'sent', preview: false }
      }
      const code = typeof data.code === 'string' && KNOWN.has(data.code) ? (data.code as BackendCode) : 'SERVER_ERROR'
      return {
        type: 'error',
        code,
        retryAfterSec: typeof data.retryAfterSec === 'number' ? data.retryAfterSec : undefined,
        fields: typeof data.fields === 'object' && data.fields !== null ? (data.fields as Record<string, string>) : undefined,
        reason: typeof data.reason === 'string' ? data.reason : undefined,
      }
    } catch {
      // Aikakatkaisu tai verkkovirhe ilman vastausta: lähetys on voinut onnistua (§6.2).
      return { type: 'uncertain' }
    } finally {
      clearTimeout(timer)
    }
  }

  return {
    kind: 'apps-script',
    prepare() {
      loadTurnstile(o.siteKey).catch(() => undefined)
    },
    async submit(body) {
      let result = await once(body)
      for (let i = 0; i < 3 && result.type === 'error' && result.code === 'IN_PROGRESS'; i++) {
        await sleep(3_000)
        result = await once(body)
      }
      return result
    },
  }
}

/**
 * Esikatseluvastaaja: sama validointi ja hinnan uudelleenlaskenta kuin Apps Scriptissä (domain-ydin),
 * mutta mitään ei lähetetä. Käytössä vain, kun FORM_ENDPOINT puuttuu (ei koskaan tuotannossa –
 * verify-deploy estää tuotantojulkaisun ilman endpointia).
 */
export function createPreviewTransport(today: () => string, random: () => number = Math.random): Transport {
  return {
    kind: 'preview',
    prepare() {},
    async submit(body) {
      await new Promise((r) => setTimeout(r, 700))
      const id = formatRequestId(today(), Array.from({ length: 5 }, () => Math.floor(random() * 32)))
      if (body.kind === 'contact') {
        const c = validateContactMessage(body.contact)
        return c.ok ? { type: 'ok', requestId: id, confirmation: 'sent', preview: true } : { type: 'error', code: 'VALIDATION', fields: c.errors as Record<string, string> }
      }
      if (body.catalogVersion !== CATALOG_VERSION) return { type: 'error', code: 'CATALOG_VERSION' }
      const contact = validateContact(body.contact)
      if (!contact.ok) return { type: 'error', code: 'VALIDATION', fields: contact.errors as Record<string, string> }
      const shape = checkShape(body.selection)
      if (!isPathId(body.path) || !shape.ok || !validate(shape.selection, body.path).valid) return { type: 'error', code: 'SELECTION_INVALID' }
      const slot = validateSlot(body.slot, today(), body.path)
      if (!slot.ok) return { type: 'error', code: 'SLOT_INVALID', reason: slot.code }
      const b = price(shape.selection, body.path)
      const client = body.client as { oneTimeCents?: number; monthlyCents?: number } | undefined
      if (client?.oneTimeCents !== b.oneTime.totalCents || client?.monthlyCents !== b.monthly.totalCents) return { type: 'error', code: 'PRICE_CHANGED' }
      return { type: 'ok', requestId: id, confirmation: 'sent', preview: true }
    },
  }
}

/** UUID lähetyksen idempotenssiavaimeksi (EMAIL_BACKEND.md §5). */
export function newSubmissionId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  const b = Array.from({ length: 16 }, () => Math.floor(Math.random() * 256))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const h = b.map((x) => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}
