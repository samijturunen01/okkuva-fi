import { formatSlotLong, formatTimeRange, startTimes, type Slot } from '../../domain/booking/booking'
import { bookingCopy as t } from '../../content/copy/booking'
import styles from './Booking.module.css'

/**
 * Aloitusajat natiiveina radiopainikkeina (BOOKING_REQUEST.md §4.2): 8.00–18.00 tunnin välein,
 * teksti näyttää koko välin polun keston mukaan (bundle 18.00 → 18.00–19.30).
 */
export function TimeSlots({ date, time, minutes, onSelect, disabled }: { date: string | null; time: string | null; minutes: number; onSelect: (time: string) => void; disabled?: boolean }) {
  const off = !date || disabled
  return (
    <fieldset className={styles.times} aria-describedby={off ? 'ajat-ohje' : undefined}>
      <legend className={styles.legend}>{t.timesLegend}</legend>
      {!date && (
        <p className={styles.hint} id="ajat-ohje">
          {t.pickDayFirst}
        </p>
      )}
      <div className={styles.timeGrid}>
        {startTimes().map((s) => (
          <label key={s} className={styles.timePill} data-checked={time === s || undefined} data-disabled={off || undefined}>
            <input type="radio" name="aloitusaika" value={s} checked={time === s} disabled={off} onChange={() => onSelect(s)} />
            <span className="tnum">{formatTimeRange(s, minutes)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function SlotSummary({ slot, minutes, outsideHelsinki }: { slot: Slot | null; minutes: number; outsideHelsinki: boolean }) {
  return (
    <div className={styles.picked}>
      <p aria-live="polite" aria-atomic="true" className={styles.pickedText}>
        {slot ? t.picked(formatSlotLong(slot, minutes)) : t.noneYet}
      </p>
      <p className={styles.pickedMeta}>{t.duration(minutes)}</p>
      <p className={styles.pickedMeta}>
        {t.timezone}
        {outsideHelsinki && <strong> {t.otherTimezone}</strong>}
      </p>
    </div>
  )
}
