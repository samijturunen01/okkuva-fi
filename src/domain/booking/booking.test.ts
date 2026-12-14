/**
 * Palaverikalenterin säännöt – BOOKING_REQUEST.md §7 (B-01…B-18). "Tänään" injektoidaan, joten
 * testit eivät riipu koneen kellosta eivätkä aikavyöhykkeestä.
 */
import { describe, expect, it } from 'vitest'
import {
  addDays,
  addMonths,
  bookingWindow,
  daysInMonth,
  formatDateLong,
  formatSlotLong,
  formatSlotShort,
  formatSlotSubject,
  formatTimeRange,
  meetingEnd,
  meetingMinutesFor,
  monthStart,
  parseDate,
  startTimes,
  validateSlot,
  weekday,
} from './booking'

const selectable = (today: string) => bookingWindow(today).dates.filter((d) => d.selectable).map((d) => d.date)
const code = (date: string, time: string, today: string) => {
  const r = validateSlot({ date, time }, today, 'boost')
  return r.ok ? 'OK' : r.code
}

describe('ikkuna (B-01…B-09)', () => {
  it('B-01 ma 14.12.2026', () => {
    const w = bookingWindow('2026-12-14')
    expect([w.first, w.last]).toEqual(['2026-12-15', '2027-01-13'])
    expect(selectable('2026-12-14')).toHaveLength(26)
    expect(w.dates.filter((d) => !d.selectable).map((d) => [d.date, d.reason])).toEqual([
      ['2026-12-20', 'sunday'],
      ['2026-12-27', 'sunday'],
      ['2027-01-03', 'sunday'],
      ['2027-01-10', 'sunday'],
    ])
  })
  it('B-02 arkipyhät valittavissa (OP-18)', () => {
    const s = selectable('2026-12-14')
    for (const d of ['2026-12-24', '2026-12-25', '2026-12-26', '2027-01-01', '2027-01-06']) expect(s).toContain(d)
  })
  it('B-03 la 19.12.2026', () => {
    const w = bookingWindow('2026-12-19')
    expect([w.first, w.last, selectable('2026-12-19').length]).toEqual(['2026-12-21', '2027-01-18', 25])
  })
  it('B-04 vuodenvaihde to 31.12.2026', () => {
    const w = bookingWindow('2026-12-31')
    expect([w.first, w.last]).toEqual(['2027-01-01', '2027-01-30'])
  })
  it('B-05 helmikuu la 30.1.2027', () => {
    const w = bookingWindow('2027-01-30')
    expect([w.first, w.last, selectable('2027-01-30').length]).toEqual(['2027-02-01', '2027-03-01', 25])
  })
  it('B-06 kesäajan alku', () => {
    const w = bookingWindow('2027-02-27')
    expect([w.first, w.last]).toEqual(['2027-03-01', '2027-03-29'])
    expect(w.dates.find((d) => d.date === '2027-03-28')?.selectable).toBe(false)
    expect(code('2027-03-27', '08:00', '2027-02-27')).toBe('OK')
    expect(code('2027-03-29', '09:00', '2027-02-27')).toBe('OK')
  })
  it('B-07 kesäajan loppu', () => {
    const w = bookingWindow('2027-10-30')
    expect(w.dates.find((d) => d.date === '2027-10-31')?.selectable).toBe(false)
    expect(w.last).toBe('2027-11-29')
  })
  it('B-08 karkauspäivä', () => {
    expect(selectable('2028-02-28')).toContain('2028-02-29')
    expect(bookingWindow('2028-02-28').last).toBe('2028-03-29')
  })
  it('B-09 joulu 2027 ja ikkunan viimeinen sunnuntai', () => {
    const w = bookingWindow('2027-12-24')
    expect([w.first, w.last]).toEqual(['2027-12-25', '2028-01-22'])
    expect(w.dates.at(-1)).toEqual({ date: '2028-01-23', selectable: false, reason: 'sunday' })
  })
})

describe('aloitusajat ja kestot (B-10, B-11)', () => {
  it('B-10', () => {
    expect(startTimes()).toEqual(['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'])
    expect(code('2026-12-16', '07:00', '2026-12-14')).toBe('SLOT_TIME')
    expect(code('2026-12-16', '19:00', '2026-12-14')).toBe('SLOT_TIME')
    expect(code('2026-12-16', '08:30', '2026-12-14')).toBe('SLOT_TIME')
    expect(code('2026-12-16', '8:00', '2026-12-14')).toBe('SLOT_FORMAT')
  })
  it('B-11 klo 18.00 päättyy polun keston mukaan', () => {
    expect(formatTimeRange('18:00', meetingMinutesFor('okkuva'))).toBe('18.00–18.30')
    expect(formatTimeRange('18:00', meetingMinutesFor('hades'))).toBe('18.00–19.00')
    expect(formatTimeRange('18:00', meetingMinutesFor('boost'))).toBe('18.00–19.30')
    expect(meetingEnd('09:00', 30)).toBe('09:30')
  })
})

describe('validateSlot (B-12…B-16)', () => {
  it('B-12', () => {
    const t = '2026-12-14'
    expect(code('2026-12-14', '10:00', t)).toBe('SLOT_TOO_SOON')
    expect(code('2026-12-13', '10:00', t)).toBe('SLOT_TOO_SOON')
    expect(code('2027-01-14', '10:00', t)).toBe('SLOT_TOO_LATE')
    expect(code('2026-12-20', '10:00', t)).toBe('SLOT_SUNDAY')
    expect(code('2026-13-01', '10:00', t)).toBe('SLOT_FORMAT')
    expect(code('2026-02-30', '10:00', t)).toBe('SLOT_FORMAT')
    expect(code('16.12.2026', '10:00', t)).toBe('SLOT_FORMAT')
    expect(code('2026-12-15', '10:00', t)).toBe('OK')
    expect(code('2027-01-13', '18:00', t)).toBe('OK')
  })
  it('B-13 keskiyön kilpatilanne: palvelimen päivä ratkaisee', () => {
    expect(code('2026-12-15', '10:00', '2026-12-15')).toBe('SLOT_TOO_SOON')
  })
  it('B-16 vanhentunut tallennettu aika', () => {
    expect(code('2026-12-15', '10:00', '2026-12-16')).toBe('SLOT_TOO_SOON')
  })
  it('muototarkistukset', () => {
    expect(validateSlot(null, '2026-12-14')).toEqual({ ok: false, code: 'SLOT_FORMAT' })
    expect(validateSlot('2026-12-16', '2026-12-14')).toEqual({ ok: false, code: 'SLOT_FORMAT' })
    expect(validateSlot({ date: '2026-12-16', time: 10 }, '2026-12-14')).toEqual({ ok: false, code: 'SLOT_FORMAT' })
    expect(validateSlot({ date: '2026-12-16', time: '10:00' }, '2026-12-14', 'bundle')).toEqual({ ok: false, code: 'SLOT_FORMAT' })
    expect(validateSlot({ date: '2026-12-16', time: '10:00' }, '2026-12-14')).toEqual({ ok: true })
  })
})

describe('B-18 generoitu 2026–2030', () => {
  it('jokaiselle päivälle 30 kalenteripäivän ikkuna, ei sunnuntaita, ensimmäinen ≥ tänään + 1', () => {
    for (let today = '2026-01-01'; today <= '2030-12-31'; today = addDays(today, 1)) {
      const w = bookingWindow(today)
      expect(w.dates).toHaveLength(30)
      expect(w.dates[0].date).toBe(addDays(today, 1))
      expect(w.dates.some((d) => d.selectable && weekday(d.date) === 0)).toBe(false)
      expect(w.first > today).toBe(true)
      expect(validateSlot({ date: w.first, time: '08:00' }, today).ok).toBe(true)
      expect(validateSlot({ date: w.last, time: '18:00' }, today).ok).toBe(true)
    }
  })
})

describe('muotoilu ja apufunktiot', () => {
  it('formatSlotShort / Long / Subject', () => {
    const slot = { date: '2026-12-16', time: '10:00' }
    expect(formatSlotShort(slot, 90)).toBe('ke 16.12.2026 klo 10.00–11.30')
    expect(formatSlotLong(slot, 90)).toBe('keskiviikko 16. joulukuuta 2026 klo 10.00–11.30 (Suomen aikaa)')
    expect(formatSlotSubject(slot)).toBe('ke 16.12. klo 10.00')
    expect(formatSlotShort({ date: '2026-12-15', time: '09:00' }, 30)).toBe('ti 15.12.2026 klo 9.00–9.30')
    expect(formatDateLong('2027-01-01')).toBe('1. tammikuuta 2027')
  })
  it('kuukausiapurit', () => {
    expect(monthStart('2026-12-14')).toBe('2026-12-01')
    expect(addMonths('2026-12-01', 1)).toBe('2027-01-01')
    expect(addMonths('2027-01-01', -1)).toBe('2026-12-01')
    expect(daysInMonth('2028-02-01')).toBe(29)
    expect(daysInMonth('2027-02-01')).toBe(28)
  })
  it('parseDate', () => {
    expect(parseDate('2026-12-14')).toEqual({ y: 2026, m: 12, d: 14 })
    expect(parseDate('2026-2-14')).toBeNull()
    expect(parseDate(20261214)).toBeNull()
    expect(() => addDays('2026-02-30', 1)).toThrow()
  })
})
