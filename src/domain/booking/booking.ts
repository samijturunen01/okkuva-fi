/**
 * Palaveripyynnön aikamalli ja säännöt (BOOKING_REQUEST.md §2–§5, TP-17, OP-18, OP-19, OP-27).
 *
 * Päivämäärä = siviilipäivä 'YYYY-MM-DD', aloitusaika 'HH:00' – aina Suomen seinäkelloaikaa.
 * "Tänään Helsingissä" annetaan parametrina (selain: Intl, Apps Script: Utilities.formatDate),
 * joten säännöt ovat deterministisiä ja identtisiä molemmissa ympäristöissä. Päivälaskenta
 * tehdään Date.UTC-muodossa → riippumaton laitteen aikavyöhykkeestä ja kesäajasta.
 */
import { CATALOG, isPathId } from '../catalog/catalog'
import type { PathId } from '../catalog/types'

export const BOOKING_RULES = {
  timeZone: 'Europe/Helsinki',
  firstDayOffset: 1,
  lastDayOffset: 30,
  /** 0 = sunnuntai. Pyhäpäiviä ei estetä (OP-18). */
  closedWeekdays: [0] as readonly number[],
  startHours: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18] as readonly number[],
} as const

export interface Slot {
  date: string
  time: string
}

export type SlotErrorCode = 'SLOT_FORMAT' | 'SLOT_SUNDAY' | 'SLOT_TOO_SOON' | 'SLOT_TOO_LATE' | 'SLOT_TIME'

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const TIME_RE = /^(\d{2}):(\d{2})$/

const pad = (n: number) => String(n).padStart(2, '0')

/** 'YYYY-MM-DD' → { y, m, d }, tai null jos muoto tai päivä ei ole olemassa (esim. 2026-02-30). */
export function parseDate(value: unknown): { y: number; m: number; d: number } | null {
  if (typeof value !== 'string') return null
  const match = DATE_RE.exec(value)
  if (!match) return null
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const t = new Date(Date.UTC(y, m - 1, d))
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return null
  return { y, m, d }
}

function toDate(value: string): Date {
  const p = parseDate(value)
  if (!p) throw new Error(`Virheellinen päivämäärä: ${value}`)
  return new Date(Date.UTC(p.y, p.m - 1, p.d))
}

function fromDate(t: Date): string {
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`
}

export function addDays(date: string, n: number): string {
  const t = toDate(date)
  t.setUTCDate(t.getUTCDate() + n)
  return fromDate(t)
}

/** 0 = sunnuntai … 6 = lauantai. */
export function weekday(date: string): number {
  return toDate(date).getUTCDay()
}

/** Kuukauden ensimmäinen päivä 'YYYY-MM-01'. */
export function monthStart(date: string): string {
  return `${date.slice(0, 7)}-01`
}

export function addMonths(monthStartDate: string, n: number): string {
  const t = toDate(monthStartDate)
  return fromDate(new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + n, 1)))
}

export function daysInMonth(monthStartDate: string): number {
  const t = toDate(monthStartDate)
  return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate()
}

export interface WindowDate {
  date: string
  selectable: boolean
  reason?: 'sunday'
}

export interface BookingWindow {
  /** Ensimmäinen ja viimeinen valittava päivä. */
  first: string
  last: string
  /** Ikkunan päivät tänään + 1 … tänään + 30. */
  dates: WindowDate[]
}

export function bookingWindow(today: string): BookingWindow {
  const dates: WindowDate[] = []
  for (let i = BOOKING_RULES.firstDayOffset; i <= BOOKING_RULES.lastDayOffset; i++) {
    const date = addDays(today, i)
    const closed = BOOKING_RULES.closedWeekdays.includes(weekday(date))
    dates.push(closed ? { date, selectable: false, reason: 'sunday' } : { date, selectable: true })
  }
  const selectable = dates.filter((d) => d.selectable)
  return { first: selectable[0].date, last: selectable[selectable.length - 1].date, dates }
}

/** ['08:00', …, '18:00'] */
export function startTimes(): string[] {
  return BOOKING_RULES.startHours.map((h) => `${pad(h)}:00`)
}

/** meetingEnd('18:00', 90) → '19:30'. */
export function meetingEnd(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number)
  const total = h * 60 + m + minutes
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`
}

export type SlotValidation = { ok: true } | { ok: false; code: SlotErrorCode }

/** Sama tarkistus selaimessa ja backendissä (R-M11). */
export function validateSlot(slot: unknown, today: string, path?: unknown): SlotValidation {
  if (path !== undefined && !isPathId(path)) return { ok: false, code: 'SLOT_FORMAT' }
  if (typeof slot !== 'object' || slot === null) return { ok: false, code: 'SLOT_FORMAT' }
  const { date, time } = slot as Record<string, unknown>
  if (!parseDate(date) || typeof time !== 'string' || !TIME_RE.test(time)) return { ok: false, code: 'SLOT_FORMAT' }
  const [h, m] = time.split(':').map(Number)
  if (m !== 0 || !BOOKING_RULES.startHours.includes(h)) return { ok: false, code: 'SLOT_TIME' }
  const d = date as string
  if (d < addDays(today, BOOKING_RULES.firstDayOffset)) return { ok: false, code: 'SLOT_TOO_SOON' }
  if (d > addDays(today, BOOKING_RULES.lastDayOffset)) return { ok: false, code: 'SLOT_TOO_LATE' }
  if (BOOKING_RULES.closedWeekdays.includes(weekday(d))) return { ok: false, code: 'SLOT_SUNDAY' }
  return { ok: true }
}

export const WEEKDAYS_SHORT = ['su', 'ma', 'ti', 'ke', 'to', 'pe', 'la'] as const
export const WEEKDAYS_LONG = ['sunnuntai', 'maanantai', 'tiistai', 'keskiviikko', 'torstai', 'perjantai', 'lauantai'] as const
export const MONTHS_NOMINATIVE = [
  'tammikuu', 'helmikuu', 'maaliskuu', 'huhtikuu', 'toukokuu', 'kesäkuu',
  'heinäkuu', 'elokuu', 'syyskuu', 'lokakuu', 'marraskuu', 'joulukuu',
] as const
export const MONTHS_PARTITIVE = [
  'tammikuuta', 'helmikuuta', 'maaliskuuta', 'huhtikuuta', 'toukokuuta', 'kesäkuuta',
  'heinäkuuta', 'elokuuta', 'syyskuuta', 'lokakuuta', 'marraskuuta', 'joulukuuta',
] as const

/** '10:00' → '10.00', '09:00' → '9.00'. */
export function formatTime(time: string): string {
  const [h, m] = time.split(':')
  return `${Number(h)}.${m}`
}

/** '10.00–11.30' */
export function formatTimeRange(time: string, minutes: number): string {
  return `${formatTime(time)}–${formatTime(meetingEnd(time, minutes))}`
}

/** '16.12.2026' */
export function formatDateNumeric(date: string): string {
  const p = parseDate(date)!
  return `${p.d}.${p.m}.${p.y}`
}

/** '16. joulukuuta 2026' */
export function formatDateLong(date: string): string {
  const p = parseDate(date)!
  return `${p.d}. ${MONTHS_PARTITIVE[p.m - 1]} ${p.y}`
}

/** 'ke 16.12.2026 klo 10.00–11.30' */
export function formatSlotShort(slot: Slot, minutes: number): string {
  return `${WEEKDAYS_SHORT[weekday(slot.date)]} ${formatDateNumeric(slot.date)} klo ${formatTimeRange(slot.time, minutes)}`
}

/** 'keskiviikko 16. joulukuuta 2026 klo 10.00–11.30 (Suomen aikaa)' */
export function formatSlotLong(slot: Slot, minutes: number): string {
  return `${WEEKDAYS_LONG[weekday(slot.date)]} ${formatDateLong(slot.date)} klo ${formatTimeRange(slot.time, minutes)} (Suomen aikaa)`
}

/** Sähköpostin otsikkoon: 'ke 16.12. klo 10.00' */
export function formatSlotSubject(slot: Slot): string {
  const p = parseDate(slot.date)!
  return `${WEEKDAYS_SHORT[weekday(slot.date)]} ${p.d}.${p.m}. klo ${formatTime(slot.time)}`
}

export function meetingMinutesFor(path: PathId): 30 | 60 | 90 {
  return CATALOG.meetingMinutes[path]
}
