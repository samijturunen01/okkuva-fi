/**
 * Lähetyksen kenttäsäännöt ja pyynnön skeema (TP-32, EMAIL_BACKEND.md §3–§4, BOOKING_REQUEST.md §4.4).
 * Samat säännöt selaimessa ja Apps Scriptissä (TP-05).
 */

export type FieldErrorCode = 'REQUIRED' | 'TOO_SHORT' | 'TOO_LONG' | 'INVALID_EMAIL' | 'INVALID_PHONE' | 'INVALID_URL' | 'INVALID_OPTION'

export interface BookingContact {
  company: string
  name: string
  email: string
  phone: string
  website: string
  message: string
}

export type ContactTopic = 'custom-video' | 'series-sponsorship' | 'other'

export interface ContactMessage {
  topic: ContactTopic
  name: string
  company: string
  email: string
  phone: string
  message: string
}

export const CONTACT_TOPICS: readonly ContactTopic[] = ['custom-video', 'series-sponsorship', 'other']

export const TOPIC_LABELS: Readonly<Record<ContactTopic, string>> = {
  'custom-video': 'Räätälöity videotuotanto',
  'series-sponsorship': 'Videosarjan sponsorointi',
  other: 'Muu asia',
}

export const FIELD_LIMITS = {
  company: { min: 2, max: 120 },
  name: { min: 2, max: 80 },
  email: { max: 120 },
  phone: { min: 6, max: 30, minDigits: 6 },
  website: { max: 200 },
  message: { max: 2000 },
  contactMessage: { min: 10, max: 2000 },
} as const

export type FieldErrors<K extends string> = Partial<Record<K, FieldErrorCode>>

export interface ContactValidation<T, K extends string> {
  ok: boolean
  errors: FieldErrors<K>
  /** Siivotut ja normalisoidut arvot. */
  value: T
}

/** Poistaa ohjausmerkit (paitsi rivinvaihdot viestissä) ja turhat välit reunoilta. */
// eslint-disable-next-line no-control-regex -- ohjausmerkkien poisto on tämän funktion tarkoitus
const CONTROL_MULTILINE = /[\u0000-\u0009\u000b-\u001f\u007f]/g
// eslint-disable-next-line no-control-regex -- ks. yllä
const CONTROL_SINGLE = /[\u0000-\u001f\u007f]/g

export function cleanText(value: unknown, multiline = false): string {
  if (typeof value !== 'string') return ''
  const stripped = multiline
    ? value.replace(/\r\n?/g, '\n').replace(CONTROL_MULTILINE, '')
    : value.replace(CONTROL_SINGLE, ' ')
  return stripped.replace(/[ \t]+/g, (m) => (multiline ? m : ' ')).trim()
}

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i
const PHONE_RE = /^[0-9+\-() ]+$/
const HOST_RE = /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i

export function isEmail(value: string): boolean {
  return EMAIL_RE.test(value)
}

/**
 * Nykyisen sivuston osoite: https://… tai pelkkä verkkotunnus → normalisoitu https://-muoto.
 * null = virheellinen. Ei URL-rajapintaa (puuttuu Apps Scriptistä).
 */
export function normalizeWebsite(value: string): string | null {
  const v = value.trim()
  if (!v) return ''
  const m = /^(https?:\/\/)?([^/?#\s]+)([/?#]\S*)?$/i.exec(v)
  if (!m) return null
  const host = m[2]
  if (host.includes('@') || !HOST_RE.test(host)) return null
  const rest = m[3] ?? ''
  return `${(m[1] ?? 'https://').toLowerCase()}${host.toLowerCase()}${rest === '/' ? '' : rest}`
}

function lengthCheck(value: string, min: number, max: number, required: boolean): FieldErrorCode | undefined {
  if (!value) return required ? 'REQUIRED' : undefined
  if (value.length < min) return 'TOO_SHORT'
  if (value.length > max) return 'TOO_LONG'
  return undefined
}

function phoneCheck(value: string, required: boolean): FieldErrorCode | undefined {
  if (!value) return required ? 'REQUIRED' : undefined
  const digits = value.replace(/\D/g, '').length
  if (value.length > FIELD_LIMITS.phone.max) return 'TOO_LONG'
  if (!PHONE_RE.test(value) || digits < FIELD_LIMITS.phone.minDigits || value.length < FIELD_LIMITS.phone.min) return 'INVALID_PHONE'
  return undefined
}

function emailCheck(value: string): FieldErrorCode | undefined {
  if (!value) return 'REQUIRED'
  if (value.length > FIELD_LIMITS.email.max) return 'TOO_LONG'
  return isEmail(value) ? undefined : 'INVALID_EMAIL'
}

const compact = <K extends string>(errors: Record<K, FieldErrorCode | undefined>): FieldErrors<K> =>
  Object.fromEntries(Object.entries(errors).filter(([, v]) => v !== undefined)) as FieldErrors<K>

/** Palaveripyynnön yhteystiedot: 4 pakollista + 2 valinnaista (R-M9, R-M10, TP-32). */
export function validateContact(input: unknown): ContactValidation<BookingContact, keyof BookingContact> {
  const raw = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>
  const value: BookingContact = {
    company: cleanText(raw.company),
    name: cleanText(raw.name),
    email: cleanText(raw.email).toLowerCase(),
    phone: cleanText(raw.phone),
    website: cleanText(raw.website),
    message: cleanText(raw.message, true),
  }
  const site = normalizeWebsite(value.website)
  const errors = compact<keyof BookingContact>({
    company: lengthCheck(value.company, FIELD_LIMITS.company.min, FIELD_LIMITS.company.max, true),
    name: lengthCheck(value.name, FIELD_LIMITS.name.min, FIELD_LIMITS.name.max, true),
    email: emailCheck(value.email),
    phone: phoneCheck(value.phone, true),
    website: value.website.length > FIELD_LIMITS.website.max ? 'TOO_LONG' : site === null ? 'INVALID_URL' : undefined,
    message: value.message.length > FIELD_LIMITS.message.max ? 'TOO_LONG' : undefined,
  })
  if (site) value.website = site
  return { ok: Object.keys(errors).length === 0, errors, value }
}

/** Muu yhteydenotto (kind: contact, TP-22): aihe, nimi, sähköposti, valinnainen yritys ja puhelin, viesti 10–2 000. */
export function validateContactMessage(input: unknown): ContactValidation<ContactMessage, keyof ContactMessage> {
  const raw = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>
  const topic = CONTACT_TOPICS.includes(raw.topic as ContactTopic) ? (raw.topic as ContactTopic) : null
  const value: ContactMessage = {
    topic: topic ?? 'other',
    name: cleanText(raw.name),
    company: cleanText(raw.company),
    email: cleanText(raw.email).toLowerCase(),
    phone: cleanText(raw.phone),
    message: cleanText(raw.message, true),
  }
  const errors = compact<keyof ContactMessage>({
    topic: topic ? undefined : raw.topic === undefined || raw.topic === '' ? 'REQUIRED' : 'INVALID_OPTION',
    name: lengthCheck(value.name, FIELD_LIMITS.name.min, FIELD_LIMITS.name.max, true),
    company: lengthCheck(value.company, FIELD_LIMITS.company.min, FIELD_LIMITS.company.max, false),
    email: emailCheck(value.email),
    phone: phoneCheck(value.phone, false),
    message: lengthCheck(value.message, FIELD_LIMITS.contactMessage.min, FIELD_LIMITS.contactMessage.max, true),
  })
  return { ok: Object.keys(errors).length === 0, errors, value }
}

// ---------------------------------------------------------------------------------------------
// Pyyntötunniste (TP-34): OKH-YYMMDD-XXXXX (Helsingin päiväys + 5 merkkiä Crockford base32).

export const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'

/** randomInts: viisi kokonaislukua (0–31 käytetään modulo 32). */
export function formatRequestId(today: string, randomInts: readonly number[]): string {
  const ymd = today.replace(/-/g, '').slice(2)
  const suffix = randomInts
    .slice(0, 5)
    .map((n) => CROCKFORD[Math.abs(Math.trunc(n)) % 32])
    .join('')
  return `OKH-${ymd}-${suffix}`
}

export function isRequestId(value: unknown): boolean {
  return typeof value === 'string' && /^OKH-\d{6}-[0-9A-HJKMNP-TV-Z]{5}$/.test(value)
}

// ---------------------------------------------------------------------------------------------
// Pyyntökirje (EMAIL_BACKEND.md §4.1) – kuoren muototarkistus ennen putken muita vaiheita.

export const REQUEST_SCHEMA = 1
export const MAX_BODY_BYTES = 20_000
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export interface RequestMeta {
  elapsedMs: number
  landingPath: string
  referrerHost: string
  utm: { source?: string; medium?: string; campaign?: string }
  pathSwitches: number
}

export interface RequestEnvelope {
  kind: 'booking' | 'contact'
  schema: 1
  submissionId: string
  hp: string
  turnstileToken: string
  meta: RequestMeta
  body: Record<string, unknown>
}

const UTM_RE = /^[a-z0-9_-]{1,50}$/
const HOST_ONLY_RE = /^[a-z0-9.-]{0,253}$/i
const PATH_RE = /^\/[a-z0-9/_-]{0,80}$/i

/** Siivoaa alkuperämetatiedon (taso 0, ei henkilötietoja – STATE_MANAGEMENT.md §5.1). */
export function sanitizeMeta(input: unknown): RequestMeta {
  const m = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>
  const utmIn = (typeof m.utm === 'object' && m.utm !== null ? m.utm : {}) as Record<string, unknown>
  const utm: RequestMeta['utm'] = {}
  for (const key of ['source', 'medium', 'campaign'] as const) {
    const v = typeof utmIn[key] === 'string' ? (utmIn[key] as string).toLowerCase() : ''
    if (UTM_RE.test(v)) utm[key] = v
  }
  const num = (v: unknown, max: number) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(Math.trunc(v), max) : 0)
  const str = (v: unknown, re: RegExp) => (typeof v === 'string' && re.test(v) ? v : '')
  return {
    elapsedMs: num(m.elapsedMs, 86_400_000),
    landingPath: str(m.landingPath, PATH_RE),
    referrerHost: str(m.referrerHost, HOST_ONLY_RE).toLowerCase(),
    utm,
    pathSwitches: num(m.pathSwitches, 99),
  }
}

export type EnvelopeResult = { ok: true; envelope: RequestEnvelope } | { ok: false; code: 'BAD_REQUEST' }

/** Jäsentää ja tarkistaa pyynnön rungon (vaihe 1). */
export function parseEnvelope(raw: unknown): EnvelopeResult {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > MAX_BODY_BYTES) return { ok: false, code: 'BAD_REQUEST' }
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return { ok: false, code: 'BAD_REQUEST' }
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return { ok: false, code: 'BAD_REQUEST' }
  const d = data as Record<string, unknown>
  if (d.kind !== 'booking' && d.kind !== 'contact') return { ok: false, code: 'BAD_REQUEST' }
  if (d.schema !== REQUEST_SCHEMA) return { ok: false, code: 'BAD_REQUEST' }
  if (typeof d.submissionId !== 'string' || !UUID_RE.test(d.submissionId)) return { ok: false, code: 'BAD_REQUEST' }
  if (typeof d.turnstileToken !== 'string' || d.turnstileToken.length > 4096) return { ok: false, code: 'BAD_REQUEST' }
  const hp = typeof d.hp === 'string' ? d.hp : ''
  return {
    ok: true,
    envelope: {
      kind: d.kind,
      schema: REQUEST_SCHEMA,
      submissionId: d.submissionId.toLowerCase(),
      hp,
      turnstileToken: d.turnstileToken,
      meta: sanitizeMeta(d.meta),
      body: d,
    },
  }
}
