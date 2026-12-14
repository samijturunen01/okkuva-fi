import { forwardRef, useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { Icon } from './Icon'
import styles from './Field.module.css'

interface FieldBase {
  label: string
  hint?: string
  error?: string
  optional?: boolean
  /** Merkkilaskuri tästä pituudesta alkaen (viesti: 1 800). */
  counterFrom?: number
}

type InputProps = FieldBase & { multiline?: false } & InputHTMLAttributes<HTMLInputElement>
type TextareaProps = FieldBase & { multiline: true } & TextareaHTMLAttributes<HTMLTextAreaElement>

/**
 * Lomakekenttä (§6.11): näkyvä label kentän yläpuolella, "(valinnainen)" labelissa, ohje labelin
 * alla, virhe kentän alla ikoneineen; aria-invalid ja aria-describedby.
 */
export const Field = forwardRef<HTMLInputElement & HTMLTextAreaElement, InputProps | TextareaProps>(function Field(props, ref) {
  const { label, hint, error, optional, counterFrom, multiline, id, ...rest } = props
  const auto = useId().replace(/:/g, '')
  const fieldId = id ?? `f${auto}`
  const hintId = hint ? `${fieldId}-ohje` : undefined
  const errorId = error ? `${fieldId}-virhe` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined
  const length = typeof rest.value === 'string' ? rest.value.length : 0
  const max = rest.maxLength
  return (
    <div className={styles.field} data-invalid={error ? true : undefined}>
      <label className={styles.label} htmlFor={fieldId}>
        {label}
        {optional && <span className={styles.optional}> (valinnainen)</span>}
      </label>
      {hint && (
        <p className={styles.hint} id={hintId}>
          {hint}
        </p>
      )}
      {multiline ? (
        <textarea ref={ref} id={fieldId} className={`${styles.control} ${styles.textarea}`} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)} />
      ) : (
        <input ref={ref} id={fieldId} className={styles.control} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...(rest as InputHTMLAttributes<HTMLInputElement>)} />
      )}
      {counterFrom !== undefined && max && length >= counterFrom && (
        <p className={styles.counter} aria-live="polite">
          {length} / {max} merkkiä
        </p>
      )}
      {error && (
        <p className={styles.error} id={errorId}>
          <Icon name="error" size={16} /> {error}
        </p>
      )}
    </div>
  )
})
