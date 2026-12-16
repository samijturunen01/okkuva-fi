/**
 * Apps Script -backend Node-hiekkalaatikossa Google-palveluiden valeolioilla (EMAIL_BACKEND.md §14,
 * Starterin Code.test.ts-malli). Ajaa oikean generated/Core.js + Config.js + RateLimit.js +
 * Templates.js + Code.js -yhdistelmän ilman käyttöönottoa.
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { describe, expect, it, vi } from 'vitest'

const FILES = ['generated/Core.js', 'Config.js', 'RateLimit.js', 'Templates.js', 'Code.js']
const SOURCE = FILES.map((f) => readFileSync(`apps-script/${f}`, 'utf8')).join('\n;\n')
const NOW = Date.parse('2026-12-14T10:00:00+02:00')

interface Mail {
  to: string
  subject: string
  body: string
  htmlBody?: string
  replyTo?: string
  name?: string
}

function formatDate(d: Date, _tz: string, pattern: string): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Helsinki', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(d)
      .map((p) => [p.type, p.value]),
  )
  return pattern
    .replace('yyyy', parts.year)
    .replace('MM', parts.month)
    .replace('dd', parts.day)
    .replace('HH', parts.hour)
    .replace(/(^|[^M])M(?!M)/, `$1${Number(parts.month)}`)
    .replace(/(^|[^d])d(?!d)/, `$1${Number(parts.day)}`)
    .replace(/(^|[^H])H(?!H)/, `$1${Number(parts.hour)}`)
    .replace('mm', parts.minute)
}

interface Options {
  props?: Record<string, string>
  verify?: Record<string, unknown>
  quota?: number
  failMail?: (m: Mail, n: number) => boolean
  now?: number
}

function load(o: Options = {}) {
  const props: Record<string, string> = o.props ?? { TURNSTILE_SECRET: 'SALA-9137', TO_EMAIL: 'okkuva@example.test', MODE: 'production', ALLOWED_HOSTNAMES: 'okkuva.fi,www.okkuva.fi' }
  const cache = new Map<string, string>()
  const sent: Mail[] = []
  let quota = o.quota ?? 100
  let calls = 0
  const now = o.now ?? NOW
  class FixedDate extends Date {
    constructor(...args: unknown[]) {
      if (args.length === 0) super(now)
      else super(...(args as [number]))
    }
    static now() {
      return now
    }
  }
  const fetch = vi.fn(() => ({ getContentText: () => JSON.stringify(o.verify ?? { success: true, action: 'booking', hostname: 'okkuva.fi' }), getResponseCode: () => 200 }))
  const context: Record<string, unknown> = {
    Date: FixedDate,
    console: { info() {}, warn() {}, error() {}, log() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k: string) => props[k] ?? null }) },
    CacheService: { getScriptCache: () => ({ get: (k: string) => cache.get(k) ?? null, put: (k: string, v: string) => void cache.set(k, v), remove: (k: string) => void cache.delete(k) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    UrlFetchApp: { fetch },
    MailApp: {
      getRemainingDailyQuota: () => quota,
      sendEmail: (m: Mail) => {
        calls++
        if (o.failMail?.(m, calls)) throw new Error('mail failed')
        quota--
        sent.push(m)
      },
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' },
      Charset: { UTF_8: 'utf8' },
      computeDigest: (_a: string, v: string) => Array.from(createHash('sha256').update(v).digest()).map((b) => (b > 127 ? b - 256 : b)),
      formatDate,
      getUuid: () => '7f3c1a2b-0000-4000-8000-000000000000',
    },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t: string) => ({ setMimeType: () => ({ body: JSON.parse(t) }) }) },
  }
  vm.createContext(context)
  vm.runInContext(SOURCE, context)
  const call = (name: string, arg?: unknown) => {
    const out = (context[name] as (a: unknown) => unknown)(arg)
    return (typeof out === 'object' && out !== null && 'body' in out ? (out as { body: Record<string, unknown> }).body : out) as Record<string, unknown>
  }
  const post = (body: unknown) => call('doPost', { postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } })
  return { post, call, sent, fetch, cache }
}

const P_B01 = {
  website: { type: 'multi-page', booking: false, shop: true, extraLanguages: 0, analytics: false },
  payments: { card: true, bank: true },
  care: true,
  ugc: { videos: 3, danielCount: 0, adRightsCount: 0 },
  collab: { interview: { selected: false, rights: false }, destination: { selected: false, rights: false } },
}

const MARK = {
  company: 'MERKKI-YRITYS-7731',
  name: 'MERKKI-NIMI-7731',
  email: 'merkki7731@example.test',
  phone: '040 777 7731',
  website: 'merkki-7731.example',
  message: 'MERKKI-VIESTI-7731 <script>alert(1)</script> "lainaus"',
}

let seq = 0
function booking(over: Record<string, unknown> = {}) {
  seq++
  return {
    kind: 'booking',
    schema: 1,
    submissionId: `3f1c2a4e-8f0b-4c8e-9d7a-${String(seq).padStart(12, '0')}`,
    catalogVersion: '2026-12-v1',
    path: 'boost',
    selection: P_B01,
    slot: { date: '2026-12-16', time: '10:00' },
    contact: { ...MARK },
    client: { oneTimeCents: 164000, monthlyCents: 9500 },
    meta: { elapsedMs: 84000, landingPath: '/digimarkkinointi', referrerHost: 'instagram.com', utm: { source: 'instagram' }, pathSwitches: 1 },
    hp: '',
    turnstileToken: 'synteettinen-token',
    ...over,
  }
}

describe('Apps Script -backend', () => {
  it('terveystarkistus ei paljasta asetuksia', () => {
    const h = load().call('doGet', { parameter: { health: '1' } })
    expect(h).toMatchObject({ ok: true, mode: 'production', catalogVersions: ['2026-12-v1'] })
    expect(String(h.coreHash)).toMatch(/^[0-9a-f]{64}$/)
    expect(JSON.stringify(h)).not.toMatch(/SALA-9137|okkuva@example/)
  })

  it('P-B01: kaksi viestiä oikeassa järjestyksessä, palvelimen hinnat, Reply-To', () => {
    const b = load()
    const res = b.post(booking())
    expect(res).toMatchObject({ ok: true, confirmation: 'sent' })
    expect(String(res.requestId)).toMatch(/^OKH-261214-[0-9A-HJKMNP-TV-Z]{5}$/)
    expect(b.sent).toHaveLength(2)
    const [notify, confirm] = b.sent
    expect(notify.to).toBe('okkuva@example.test')
    expect(notify.replyTo).toBe(MARK.email)
    expect(notify.subject).toBe(`Palaveripyyntö · Kunnon boosti · ke 16.12. klo 10.00 · ${MARK.company} [${res.requestId}]`)
    for (const s of ['2 050 €', '−410 €', '1 640 € + alv', '95 €/kk + alv', 'ke 16.12.2026 klo 10.00–11.30', '90 min', MARK.phone, 'Hinnasto 2026-12-v1', 'utm_source=instagram']) {
      expect(notify.body).toContain(s)
    }
    expect(confirm.to).toBe(MARK.email)
    expect(confirm.replyTo).toBe('okkuvalle@gmail.com')
    expect(confirm.subject).toBe('Palaveripyyntösi on vastaanotettu – Okkuva × Hades Design')
    expect(confirm.body).toContain('keskiviikko 16. joulukuuta 2026 klo 10.00–11.30 (Suomen aikaa)')
    expect(confirm.body).toContain('1 640 € + alv')
  })

  it('TP-19: asiakasvahvistus ei sisällä yhtäkään asiakkaan kirjoittamaa arvoa', () => {
    const b = load()
    b.post(booking())
    const confirm = b.sent[1]
    const all = `${confirm.subject}\n${confirm.body}\n${confirm.htmlBody}`
    for (const v of [MARK.company, MARK.name, MARK.phone, MARK.website, 'MERKKI-VIESTI', '7731']) expect(all).not.toContain(v)
  })

  it('escape: Okkuvan viestin HTML ei sisällä raakaa <script>-tagia; otsikossa ei rivinvaihtoja', () => {
    const b = load()
    b.post(booking({ contact: { ...MARK, company: 'Pahis\nBcc: x@y.z Oy' } }))
    expect(b.sent[0].htmlBody).toContain('&lt;script&gt;')
    expect(b.sent[0].htmlBody).not.toContain('<script>alert')
    expect(b.sent[0].subject).not.toMatch(/[\r\n]/)
  })

  it('roskapostisuoja: honeypot ja liian nopea täyttö → SPAM_SUSPECTED ilman Turnstilea ja viestejä', () => {
    const b = load()
    expect(b.post(booking({ hp: 'http://spam' }))).toEqual({ ok: false, code: 'SPAM_SUSPECTED' })
    expect(b.post(booking({ meta: { elapsedMs: 1200 } }))).toEqual({ ok: false, code: 'SPAM_SUSPECTED' })
    expect(b.fetch).not.toHaveBeenCalled()
    expect(b.sent).toHaveLength(0)
  })

  it('Turnstile: epäonnistuminen, väärä action ja väärä hostname → TURNSTILE_FAILED, ei MailAppia', () => {
    for (const verify of [{ success: false, 'error-codes': ['timeout-or-duplicate'] }, { success: true, action: 'contact', hostname: 'okkuva.fi' }, { success: true, action: 'booking', hostname: 'evil.example' }]) {
      const b = load({ verify })
      expect(b.post(booking())).toEqual({ ok: false, code: 'TURNSTILE_FAILED' })
      expect(b.sent).toHaveLength(0)
    }
    expect(load({ verify: { success: false, 'error-codes': ['invalid-input-secret'] } }).post(booking())).toEqual({ ok: false, code: 'SERVER_ERROR' })
    expect(load({ props: { TO_EMAIL: 'x@y.z' } }).post(booking())).toEqual({ ok: false, code: 'SERVER_ERROR' })
  })

  it('idempotenssi: sama submissionId → yksi viestipari ja sama tulos; käsittelyssä → IN_PROGRESS', () => {
    const b = load()
    const req = booking()
    const first = b.post(req)
    const second = b.post(req)
    expect(second).toEqual(first)
    expect(b.sent).toHaveLength(2)
    b.cache.set('sub:3f1c2a4e-8f0b-4c8e-9d7a-999999999999', 'processing')
    expect(b.post(booking({ submissionId: '3f1c2a4e-8f0b-4c8e-9d7a-999999999999' }))).toEqual({ ok: false, code: 'IN_PROGRESS' })
  })

  it('nopeusrajat: jäähy 120 s samalle osoitteelle, 3 / 6 h ja 20 / h kaikille', () => {
    const b = load()
    expect(b.post(booking()).ok).toBe(true)
    expect(b.post(booking())).toMatchObject({ ok: false, code: 'RATE_LIMITED', retryAfterSec: 120 })
    // 3 / 6 h: poistetaan jäähyt välissä
    const b2 = load()
    for (let i = 0; i < 3; i++) {
      expect(b2.post(booking()).ok).toBe(true)
      for (const k of [...b2.cache.keys()]) if (k.startsWith('rl:c:')) b2.cache.delete(k)
    }
    expect(b2.post(booking())).toMatchObject({ ok: false, code: 'RATE_LIMITED' })
    // globaali 20 / h
    const b3 = load()
    const hourKey = [...b3.cache.keys()].find((k) => k.startsWith('rl:g:'))
    expect(hourKey).toBeUndefined()
    b3.cache.set(`rl:g:${formatDate(new Date(NOW), '', 'yyyyMMddHH')}`, '20')
    expect(b3.post(booking())).toMatchObject({ ok: false, code: 'RATE_LIMITED' })
    expect(b3.sent).toHaveLength(0)
  })

  it('kiintiö: alle 2 → QUOTA_EXCEEDED ennen kumpaakaan viestiä; ≤ 10 → varoitus ilmoitukseen', () => {
    const low = load({ quota: 1 })
    expect(low.post(booking())).toEqual({ ok: false, code: 'QUOTA_EXCEEDED' })
    expect(low.sent).toHaveLength(0)
    const two = load({ quota: 2 })
    expect(two.post(booking()).ok).toBe(true)
    expect(two.sent[0].body).toContain('VAROITUS: kiintiö vähissä')
    const plenty = load({ quota: 100 })
    plenty.post(booking())
    expect(plenty.sent[0].body).toContain('Päivän lähetyskiintiötä jäljellä: 98')
  })

  it('osittainen onnistuminen: vahvistus epäonnistuu → ok + confirmation failed + lisäviesti Okkuvalle', () => {
    const b = load({ failMail: (m) => m.to === MARK.email })
    const res = b.post(booking())
    expect(res).toMatchObject({ ok: true, confirmation: 'failed' })
    expect(b.sent.map((m) => m.to)).toEqual(['okkuva@example.test', 'okkuva@example.test'])
    expect(b.sent[1].subject).toContain('Asiakasvahvistus epäonnistui')
  })

  it('ilmoitus epäonnistuu → MAIL_FAILED, ei vahvistusta, uusinta mahdollinen samalla tunnisteella', () => {
    let failNotify = true
    const b = load({ failMail: (m) => failNotify && m.to === 'okkuva@example.test' })
    const req = booking()
    expect(b.post(req)).toEqual({ ok: false, code: 'MAIL_FAILED' })
    expect(b.sent).toHaveLength(0)
    // Nopeusrajaa ei kirjata epäonnistuneesta ilmoituksesta → välitön uusinta onnistuu.
    expect([...b.cache.keys()].filter((k) => k.startsWith('rl:'))).toEqual([])
    failNotify = false
    expect(b.post(req).ok).toBe(true)
    expect(b.sent).toHaveLength(2)
  })

  it('validoinnit: yhteystiedot, valinnat, palaveriaika, hinta ja hinnastoversio – ei viestejä', () => {
    const cases: Array<[Record<string, unknown>, Record<string, unknown>]> = [
      [{ contact: { ...MARK, email: 'ei-osoite' } }, { code: 'VALIDATION', fields: { email: 'INVALID_EMAIL' } }],
      [{ path: 'okkuva' }, { code: 'SELECTION_INVALID', errors: ['SELECTION_NOT_PROJECTED'] }],
      [{ selection: { ...P_B01, ugc: { videos: 0, danielCount: 0, adRightsCount: 0 } } }, { code: 'SELECTION_INVALID', errors: ['BUNDLE_OKKUVA_REQUIRED'] }],
      [{ selection: { ...P_B01, ugc: { videos: 2, danielCount: 0, adRightsCount: 0 } } }, { code: 'SELECTION_INVALID' }],
      [{ path: 'bundle' }, { code: 'SELECTION_INVALID', errors: ['INVALID_PATH'] }],
      [{ slot: { date: '2026-12-20', time: '10:00' } }, { code: 'SLOT_INVALID', reason: 'SLOT_SUNDAY' }],
      [{ slot: { date: '2026-12-14', time: '10:00' } }, { code: 'SLOT_INVALID', reason: 'SLOT_TOO_SOON' }],
      [{ client: { oneTimeCents: 1, monthlyCents: 9500 } }, { code: 'PRICE_CHANGED' }],
      [{ catalogVersion: '2025-01-v0' }, { code: 'CATALOG_VERSION' }],
    ]
    for (const [over, expected] of cases) {
      const b = load()
      expect(b.post(booking(over))).toMatchObject({ ok: false, ...expected })
      expect(b.sent).toHaveLength(0)
    }
    expect(load().post('ei json')).toEqual({ ok: false, code: 'BAD_REQUEST' })
    expect(load().post({ kind: 'booking' })).toEqual({ ok: false, code: 'BAD_REQUEST' })
  })

  it('PRICE_CHANGED palauttaa palvelimen erittelyn', () => {
    const res = load().post(booking({ client: { oneTimeCents: 1, monthlyCents: 9500 } }))
    expect((res.breakdown as { oneTime: { totalCents: number } }).oneTime.totalCents).toBe(164000)
  })

  it('testiprojekti: TEST_REDIRECT_TO ohjaa kaikki viestit ja otsikoihin [TESTI]', () => {
    const b = load({ props: { TURNSTILE_SECRET: 's', TO_EMAIL: 'okkuva@example.test', MODE: 'test', ALLOWED_HOSTNAMES: 'localhost', TEST_REDIRECT_TO: 'kehittaja@example.test' }, verify: { success: true, action: 'booking', hostname: 'localhost' } })
    expect(b.post(booking()).ok).toBe(true)
    expect(b.sent.map((m) => m.to)).toEqual(['kehittaja@example.test', 'kehittaja@example.test'])
    expect(b.sent.every((m) => m.subject.startsWith('[TESTI] '))).toBe(true)
  })

  it('sendTestEmail: molemmat pohjat vain TO_EMAILiin, [KOEVIESTI]-merkintä, ei nopeusrajoja', () => {
    const b = load()
    const id = b.call('sendTestEmail') as unknown as string
    expect(id).toMatch(/^OKH-261214-/)
    expect(b.sent.map((m) => m.to)).toEqual(['okkuva@example.test', 'okkuva@example.test'])
    expect(b.sent.every((m) => m.subject.startsWith('[KOEVIESTI] '))).toBe(true)
    expect(b.sent[0].body).toContain('1 640 € + alv')
    expect(b.sent[0].body).toContain('ti 15.12.2026 klo 10.00–11.30')
    expect([...b.cache.keys()]).toEqual([])
  })

  it('muu yhteydenotto (kind: contact): aihe luetteloarvona, vahvistuksessa ei viestiä', () => {
    const b = load({ verify: { success: true, action: 'contact', hostname: 'okkuva.fi' } })
    const res = b.post({
      kind: 'contact',
      schema: 1,
      submissionId: '3f1c2a4e-8f0b-4c8e-9d7a-777777777777',
      contact: { topic: 'series-sponsorship', name: MARK.name, company: MARK.company, email: MARK.email, phone: '', message: 'MERKKI-VIESTI-7731 pitkä viesti' },
      meta: { elapsedMs: 9000 },
      hp: '',
      turnstileToken: 't',
    })
    expect(res).toMatchObject({ ok: true, confirmation: 'sent' })
    expect(b.sent[0].subject).toBe(`Yhteydenotto · Videosarjan sponsorointi · ${MARK.company} [${res.requestId}]`)
    expect(b.sent[1].body).toContain('Videosarjan sponsorointi')
    expect(`${b.sent[1].body}${b.sent[1].htmlBody}`).not.toMatch(/MERKKI|7731/)
    expect(load({ verify: { success: true, action: 'contact', hostname: 'okkuva.fi' } }).post({ kind: 'contact', schema: 1, submissionId: '3f1c2a4e-8f0b-4c8e-9d7a-777777777778', contact: { topic: 'x' }, meta: { elapsedMs: 9000 }, turnstileToken: 't' })).toMatchObject({ ok: false, code: 'VALIDATION' })
  })
})
