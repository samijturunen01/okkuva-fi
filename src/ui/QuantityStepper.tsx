import { useId } from 'react'
import { Icon } from './Icon'
import styles from './QuantityStepper.module.css'

export interface QuantityStepperProps {
  label: string
  value: number
  min?: number
  max: number
  onChange: (value: number) => void
  /** Selite "/ 3 videota · 50 €/video". */
  unitHint?: string
  /** Rajalla näkyvä syy, esim. "Enintään valittu videomäärä (3)". */
  maxReason?: string
  /** Rivisumma valmiiksi muotoiltuna. */
  total?: string
  disabled?: boolean
  id?: string
}

/**
 * Määrävalitsin (§6.4): natiivi numerokenttä + −/+ -ikonipainikkeet (44 px). Rajalla painike on
 * aria-disabled ja syy näkyy vieressä; ↑/↓ toimivat natiivisti numerokentässä.
 */
export function QuantityStepper({ label, value, min = 0, max, onChange, unitHint, maxReason, total, disabled, id }: QuantityStepperProps) {
  const auto = useId().replace(/:/g, '')
  const inputId = id ?? `q${auto}`
  const hintId = `${inputId}-ohje`
  const atMin = value <= min
  const atMax = value >= max
  const set = (n: number) => {
    if (disabled) return
    const next = Math.max(min, Math.min(max, Math.trunc(n)))
    if (Number.isFinite(next) && next !== value) onChange(next)
  }
  return (
    <div className={styles.stepper}>
      <label className={styles.label} htmlFor={inputId}>
        {label}
      </label>
      <div className={styles.row}>
        <button
          type="button"
          className={styles.btn}
          aria-label={`Vähennä: ${label}`}
          aria-disabled={atMin || disabled || undefined}
          aria-controls={inputId}
          onClick={() => !atMin && set(value - 1)}
        >
          <Icon name="minus" size={18} />
        </button>
        <input
          id={inputId}
          className={styles.input}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={1}
          value={value}
          disabled={disabled}
          aria-describedby={hintId}
          onChange={(e) => {
            const n = e.currentTarget.valueAsNumber
            if (Number.isFinite(n)) set(n)
          }}
        />
        <button
          type="button"
          className={styles.btn}
          aria-label={`Lisää: ${label}`}
          aria-disabled={atMax || disabled || undefined}
          aria-controls={inputId}
          onClick={() => !atMax && set(value + 1)}
        >
          <Icon name="plus" size={18} />
        </button>
        {total && <span className={`${styles.total} tnum`}>{total}</span>}
      </div>
      <p className={styles.hint} id={hintId}>
        {unitHint}
        {atMax && maxReason && <span className={styles.reason}>{maxReason}</span>}
      </p>
    </div>
  )
}
