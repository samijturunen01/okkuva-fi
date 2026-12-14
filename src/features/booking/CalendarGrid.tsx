import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import {
  MONTHS_NOMINATIVE,
  WEEKDAYS_LONG,
  addDays,
  addMonths,
  bookingWindow,
  daysInMonth,
  formatDateLong,
  monthStart,
  parseDate,
  weekday,
} from '../../domain/booking/booking'
import { bookingCopy as t } from '../../content/copy/booking'
import { Icon } from '../../ui/Icon'
import styles from './Booking.module.css'

interface Props {
  today: string
  selected: string | null
  onSelect: (date: string) => void
  disabled?: boolean
  headingId?: string
}

/**
 * Kuukausiruudukko WAI-ARIA APG -mallilla (TP-17, BOOKING_REQUEST.md §4.1): roving tabindex,
 * nuolet (päivä/viikko), Home/End (viikon alku/loppu), PageUp/PageDown (kuukausi), Enter/välilyönti
 * valitsee. Estetyt päivät ovat kohdistettavissa mutta eivät valittavissa, ja nimi kertoo syyn.
 * Ikkuna huomisesta +30 päivää; sunnuntait estetty; pyhät sallittu (OP-18, OP-19).
 */
export function CalendarGrid({ today, selected, onSelect, disabled = false, headingId = 'kalenteri-otsikko' }: Props) {
  const win = useMemo(() => bookingWindow(today), [today])
  const selectable = useMemo(() => new Set(win.dates.filter((d) => d.selectable).map((d) => d.date)), [win])
  const firstDate = win.dates[0].date
  const lastDate = win.dates[win.dates.length - 1].date
  const minMonth = monthStart(firstDate)
  const maxMonth = monthStart(lastDate)
  const [month, setMonth] = useState(() => monthStart(selected && selectable.has(selected) ? selected : win.first))
  const [focusDate, setFocusDate] = useState(() => (selected && selectable.has(selected) ? selected : win.first))
  const gridRef = useRef<HTMLTableElement>(null)
  const shouldFocus = useRef(false)

  // Uusi "tänään" (esim. palautuksen jälkeen) → pysytään ikkunassa.
  const clampedFocus = focusDate < firstDate ? firstDate : focusDate > lastDate ? lastDate : focusDate
  const visibleMonth = month < minMonth ? minMonth : month > maxMonth ? maxMonth : month

  useEffect(() => {
    if (!shouldFocus.current) return
    shouldFocus.current = false
    gridRef.current?.querySelector<HTMLElement>(`[data-date="${clampedFocus}"]`)?.focus()
  }, [clampedFocus, visibleMonth])

  const moveTo = (date: string) => {
    const d = date < firstDate ? firstDate : date > lastDate ? lastDate : date
    setFocusDate(d)
    setMonth(monthStart(d))
    shouldFocus.current = true
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTableCellElement>, date: string) => {
    const wd = (weekday(date) + 6) % 7 // ma = 0
    const map: Record<string, () => void> = {
      ArrowLeft: () => moveTo(addDays(date, -1)),
      ArrowRight: () => moveTo(addDays(date, 1)),
      ArrowUp: () => moveTo(addDays(date, -7)),
      ArrowDown: () => moveTo(addDays(date, 7)),
      Home: () => moveTo(addDays(date, -wd)),
      End: () => moveTo(addDays(date, 6 - wd)),
      PageUp: () => {
        const target = addMonths(monthStart(date), -1)
        if (target >= minMonth) moveTo(sameDayIn(target, date))
      },
      PageDown: () => {
        const target = addMonths(monthStart(date), 1)
        if (target <= maxMonth) moveTo(sameDayIn(target, date))
      },
      Enter: () => selectable.has(date) && !disabled && onSelect(date),
      ' ': () => selectable.has(date) && !disabled && onSelect(date),
    }
    const action = map[e.key]
    if (action) {
      e.preventDefault()
      action()
    }
  }

  // Ruudukon rivit: maanantaista alkavat viikot.
  const first = parseDate(visibleMonth)!
  const lead = (weekday(visibleMonth) + 6) % 7
  const total = daysInMonth(visibleMonth)
  const cells: Array<string | null> = [...Array(lead).fill(null), ...Array.from({ length: total }, (_, i) => `${visibleMonth.slice(0, 8)}${String(i + 1).padStart(2, '0')}`)]
  while (cells.length % 7) cells.push(null)
  const rows = Array.from({ length: cells.length / 7 }, (_, r) => cells.slice(r * 7, r * 7 + 7))
  const monthLabel = `${MONTHS_NOMINATIVE[first.m - 1].replace(/^./, (c) => c.toUpperCase())} ${first.y}`
  const focusInMonth = monthStart(clampedFocus) === visibleMonth ? clampedFocus : (cells.find((c) => c && c >= firstDate && c <= lastDate) ?? clampedFocus)

  return (
    <div className={styles.calendar}>
      <div className={styles.calHead}>
        <button
          type="button"
          className={styles.navBtn}
          aria-label={t.prevMonth}
          disabled={visibleMonth <= minMonth}
          onClick={() => setMonth(addMonths(visibleMonth, -1))}
        >
          <Icon name="chevron-left" size={20} />
        </button>
        <p className={styles.monthLabel} id={`${headingId}-kk`} aria-live="polite">
          {monthLabel}
        </p>
        <button
          type="button"
          className={styles.navBtn}
          aria-label={t.nextMonth}
          disabled={visibleMonth >= maxMonth}
          onClick={() => setMonth(addMonths(visibleMonth, 1))}
        >
          <Icon name="chevron-right" size={20} />
        </button>
      </div>
      <table ref={gridRef} className={styles.grid} role="grid" aria-labelledby={`${headingId}-kk`} aria-describedby={`${headingId}-ohje`}>
        <thead>
          <tr>
            {t.weekdays.map(([abbr, full]) => (
              <th key={abbr} scope="col" abbr={full}>
                {abbr}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((date, c) => {
                if (!date) return <td key={c} className={styles.blank} />
                const inWindow = date >= firstDate && date <= lastDate
                const ok = selectable.has(date) && !disabled
                const isToday = date === today
                const isSelected = date === selected
                const reason = isToday ? `${t.today} – ${t.notSelectable}` : !ok ? t.notSelectable : ''
                const label = `${WEEKDAYS_LONG[weekday(date)]} ${formatDateLong(date).replace(/ \d{4}$/, '')}${reason ? ` – ${reason}` : ''}`
                return (
                  <td
                    key={date}
                    role="gridcell"
                    data-date={date}
                    className={styles.day}
                    data-state={isSelected ? 'selected' : isToday ? 'today' : ok ? 'available' : 'disabled'}
                    data-sunday={weekday(date) === 0 || undefined}
                    tabIndex={inWindow && date === focusInMonth ? 0 : -1}
                    aria-selected={isSelected}
                    aria-disabled={!ok || undefined}
                    aria-label={label}
                    onClick={() => {
                      if (!inWindow) return
                      setFocusDate(date)
                      if (ok) onSelect(date)
                    }}
                    onKeyDown={(e) => onKeyDown(e, date)}
                  >
                    <span aria-hidden="true">{Number(date.slice(8))}</span>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="sr-only" id={`${headingId}-ohje`}>
        {t.gridHelp}
      </p>
    </div>
  )
}

/** Sama päivämäärä toisessa kuukaudessa (rajattuna kuukauden pituuteen). */
function sameDayIn(targetMonth: string, from: string): string {
  const day = Math.min(Number(from.slice(8)), daysInMonth(targetMonth))
  return `${targetMonth.slice(0, 8)}${String(day).padStart(2, '0')}`
}
