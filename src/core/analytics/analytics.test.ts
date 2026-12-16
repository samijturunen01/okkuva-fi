/**
 * Analytiikka (TESTING.md §4.7, SEO_ANALYTICS.md §8.3–§8.4): sallintalista pudottaa kaiken
 * ylimääräisen ja henkilötiedot; portti sallii lähetyksen vain tuotannossa, valitulla tarjoajalla
 * ja suostumuksella; taso 0 (provider 'none') ei lähetä mitään.
 */
import { describe, expect, it } from 'vitest'
import { site } from '../../../site.config'
import { EVENT_SCHEMA, sanitize, valueBand } from './events'
import { analyticsAllowed, debugLog, track } from './index'

describe('analytiikka', () => {
  it('sallintalista: vain tapahtuman avaimet ja luetteloarvot', () => {
    expect(sanitize('path_select', { path: 'boost', source: 'home', email: 'maija@example.fi', extra: 'x' })).toEqual({ path: 'boost', source: 'home' })
    expect(sanitize('path_select', { path: 'maija@example.fi', source: 'home' })).toEqual({ source: 'home' })
    expect(sanitize('slot_select', { weekday: 3, hour: 10, date: '2026-12-16' })).toEqual({ weekday: 3, hour: 10 })
    expect(sanitize('slot_select', { weekday: 3.5, hour: -1 })).toEqual({})
    expect(sanitize('booking_success', { path: 'boost', bundle: 'true', duration: 90, confirmation: 'sent', value_band: '1000–1999', requestId: 'OKH-261214-7F3KQ' })).toEqual({ path: 'boost', duration: 90, confirmation: 'sent', value_band: '1000–1999' })
    expect(sanitize('page_view', { page: '/kunnon-boosti/valitse?ugc=3', step: 3 })).toEqual({ step: 3 })
  })

  it('henkilötiedot eivät läpäise yhtään tapahtumaa', () => {
    const personal = { name: 'Maija Meikäläinen', email: 'maija@example.fi', phone: '040 123 4567', company: 'Esimerkki Oy', message: 'Hei', requestId: 'OKH-261214-7F3KQ', date: '2026-12-16', url: '/x?y=1' }
    for (const event of Object.keys(EVENT_SCHEMA) as Array<keyof typeof EVENT_SCHEMA>) {
      const keys = Object.keys(EVENT_SCHEMA[event])
      const props = Object.fromEntries(keys.map((k) => [k, personal.email]))
      const out = JSON.stringify(sanitize(event, { ...personal, ...props }))
      expect(out, event).not.toMatch(/@|Maija|040|Esimerkki|OKH-|2026-|\?/)
    }
  })

  it('arvoluokat (value_band)', () => {
    expect([0, 49_999, 50_000, 99_999, 164_000, 200_000, 399_999, 400_000].map(valueBand)).toEqual(['<500', '<500', '500–999', '500–999', '1000–1999', '2000–3999', '2000–3999', '≥4000'])
  })

  it('portti: tuotanto + tarjoaja + adapteri + suostumus', () => {
    const base = { production: true, provider: 'x', adapterAvailable: true, requireConsent: true, consent: 'granted' as const }
    expect(analyticsAllowed(base)).toBe(true)
    expect(analyticsAllowed({ ...base, production: false })).toBe(false)
    expect(analyticsAllowed({ ...base, provider: 'none' })).toBe(false)
    expect(analyticsAllowed({ ...base, adapterAvailable: false })).toBe(false)
    expect(analyticsAllowed({ ...base, consent: 'unknown' })).toBe(false)
    expect(analyticsAllowed({ ...base, consent: 'denied' })).toBe(false)
    expect(analyticsAllowed({ ...base, requireConsent: false, consent: 'unknown' })).toBe(true)
  })

  it('taso 0 julkaisussa: provider none, suostumus oletuksena vaadittu; track ei kaadu eikä lähetä', () => {
    expect(site.analytics).toEqual({ provider: 'none', requireConsent: true })
    expect(() => track('booking_submit', { path: 'boost', email: 'x@y.z' })).not.toThrow()
    expect(debugLog.at(-1)).toEqual({ event: 'booking_submit', props: { path: 'boost' } })
  })
})
