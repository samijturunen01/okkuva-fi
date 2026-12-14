import { describe, expect, it } from 'vitest'
import {
  cleanText,
  formatRequestId,
  isRequestId,
  normalizeWebsite,
  parseEnvelope,
  sanitizeMeta,
  validateContact,
  validateContactMessage,
} from './submission'

const good = { company: 'Esimerkki Oy', name: 'Maija Meikäläinen', email: 'Maija@Example.fi', phone: '040 123 4567', website: '', message: '' }

describe('validateContact (TP-32)', () => {
  it('kelvolliset arvot ja normalisointi', () => {
    const r = validateContact({ ...good, website: 'example.fi', message: ' Hei\r\nrivi 2 ' })
    expect(r.ok).toBe(true)
    expect(r.value.email).toBe('maija@example.fi')
    expect(r.value.website).toBe('https://example.fi')
    expect(r.value.message).toBe('Hei\nrivi 2')
  })
  it('pakolliset kentät', () => {
    expect(validateContact({}).errors).toEqual({ company: 'REQUIRED', name: 'REQUIRED', email: 'REQUIRED', phone: 'REQUIRED' })
    expect(validateContact(null).ok).toBe(false)
  })
  it('pituusrajat', () => {
    const r = validateContact({ ...good, company: 'A', name: 'x'.repeat(81), email: `${'a'.repeat(120)}@x.fi`, message: 'x'.repeat(2001), website: `${'a'.repeat(200)}.fi` })
    expect(r.errors).toEqual({ company: 'TOO_SHORT', name: 'TOO_LONG', email: 'TOO_LONG', message: 'TOO_LONG', website: 'TOO_LONG' })
    expect(validateContact({ ...good, company: 'x'.repeat(121) }).errors.company).toBe('TOO_LONG')
  })
  it('sähköposti ja puhelin', () => {
    expect(validateContact({ ...good, email: 'maija@' }).errors.email).toBe('INVALID_EMAIL')
    expect(validateContact({ ...good, email: 'a b@x.fi' }).errors.email).toBe('INVALID_EMAIL')
    for (const phone of ['+358 (40) 123-4567', '0401234567']) expect(validateContact({ ...good, phone }).ok).toBe(true)
    for (const phone of ['12345', '040 abc 4567', '++--()  12']) expect(validateContact({ ...good, phone }).errors.phone).toBe('INVALID_PHONE')
    expect(validateContact({ ...good, phone: '0'.repeat(31) }).errors.phone).toBe('TOO_LONG')
  })
  it('sivuston osoite', () => {
    expect(normalizeWebsite('https://www.example.fi/palvelut')).toBe('https://www.example.fi/palvelut')
    expect(normalizeWebsite('http://example.fi/')).toBe('http://example.fi')
    expect(normalizeWebsite('Example.fi?x=1')).toBe('https://example.fi?x=1')
    expect(normalizeWebsite('')).toBe('')
    for (const bad of ['ftp://example.fi', 'javascript:alert(1)', 'localhost', 'https://user:pw@example.fi', 'http://[::1', 'esimerkki']) {
      expect(normalizeWebsite(bad), bad).toBeNull()
    }
    expect(validateContact({ ...good, website: 'ei osoite' }).errors.website).toBe('INVALID_URL')
  })
  it('ohjausmerkit poistetaan', () => {
    expect(cleanText('Esimerkki\u0000 Oy\nX')).toBe('Esimerkki Oy X')
    expect(cleanText('a\u0007b\n\n c', true)).toBe('ab\n\n c')
    expect(cleanText(42)).toBe('')
  })
})

describe('validateContactMessage (kind: contact)', () => {
  const msg = { topic: 'custom-video', name: 'Matti', email: 'matti@example.fi', message: 'Hei, haluaisin kysyä videosta.' }
  it('kelvollinen', () => {
    expect(validateContactMessage(msg)).toMatchObject({ ok: true, errors: {} })
  })
  it('virheet', () => {
    expect(validateContactMessage({ ...msg, topic: 'spam', message: 'lyhyt', company: 'X', phone: '12' }).errors).toEqual({
      topic: 'INVALID_OPTION',
      message: 'TOO_SHORT',
      company: 'TOO_SHORT',
      phone: 'INVALID_PHONE',
    })
    expect(validateContactMessage(undefined).errors).toMatchObject({ topic: 'REQUIRED', name: 'REQUIRED', email: 'REQUIRED', message: 'REQUIRED' })
    expect(validateContactMessage({ ...msg, topic: '' }).errors.topic).toBe('REQUIRED')
  })
})

describe('pyyntötunniste (TP-34)', () => {
  it('muoto', () => {
    const id = formatRequestId('2026-12-14', [7, 15, 3, 19, 23])
    expect(id).toBe('OKH-261214-7F3KQ')
    expect(isRequestId(id)).toBe(true)
    expect(isRequestId('OKH-261214-7F3KI')).toBe(false)
    expect(formatRequestId('2026-12-14', [32, 63, -1, 1.9, 0])).toBe('OKH-261214-0Z110')
  })
})

describe('pyyntökirje', () => {
  const body = (o: Record<string, unknown> = {}) =>
    JSON.stringify({ kind: 'booking', schema: 1, submissionId: '3f1c2a4e-8f0b-4c8e-9d7a-2b6f0e1c9a55', turnstileToken: 't', hp: '', meta: {}, ...o })
  it('kelvollinen', () => {
    const r = parseEnvelope(body())
    expect(r.ok && r.envelope.kind).toBe('booking')
  })
  it('virheelliset → BAD_REQUEST', () => {
    for (const raw of [
      '',
      'x'.repeat(20_001),
      '{',
      '[]',
      'null',
      42,
      body({ kind: 'order' }),
      body({ schema: 2 }),
      body({ submissionId: 'abc' }),
      body({ turnstileToken: 1 }),
    ]) {
      expect(parseEnvelope(raw)).toEqual({ ok: false, code: 'BAD_REQUEST' })
    }
  })
  it('hp puuttuu → tyhjä', () => {
    const raw = JSON.parse(body())
    delete raw.hp
    const r = parseEnvelope(JSON.stringify(raw))
    expect(r.ok && r.envelope.hp).toBe('')
  })
  it('sanitizeMeta pudottaa kaiken muun kuin sallitun', () => {
    expect(
      sanitizeMeta({
        elapsedMs: 84_000.7,
        landingPath: '/digimarkkinointi',
        referrerHost: 'Instagram.com',
        utm: { source: 'Instagram', medium: 'x@y.fi', campaign: 'a'.repeat(51) },
        pathSwitches: 1,
        email: 'maija@example.fi',
      }),
    ).toEqual({ elapsedMs: 84_000, landingPath: '/digimarkkinointi', referrerHost: 'instagram.com', utm: { source: 'instagram' }, pathSwitches: 1 })
    expect(sanitizeMeta(null)).toEqual({ elapsedMs: 0, landingPath: '', referrerHost: '', utm: {}, pathSwitches: 0 })
    expect(sanitizeMeta({ landingPath: 'https://evil', pathSwitches: -2, utm: 'x' })).toMatchObject({ landingPath: '', pathSwitches: 0, utm: {} })
  })
})
