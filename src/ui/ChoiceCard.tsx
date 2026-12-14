import { useId, type ChangeEvent, type ReactNode } from 'react'
import { Icon } from './Icon'
import styles from './ChoiceCard.module.css'

export interface ChoiceCardProps {
  type: 'radio' | 'checkbox'
  name: string
  value?: string
  checked: boolean
  onChange: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void
  title: ReactNode
  /** Hinta valmiiksi muotoiltuna, esim. "550 €". */
  price?: ReactNode
  /** Hinnan jälkiliite, esim. "+ alv" tai "/kk + alv". */
  priceSuffix?: string
  description?: ReactNode
  /** Merkit kortin sisällä (esim. "183,33 €/video", "Säästät 50 €"). */
  meta?: ReactNode
  /** "Suosittu" – osa saavutettavaa nimeä, ei esivalintaa (OP-08, R-G13). */
  recommended?: string
  /** Sisäkkäiset lisävalinnat – näkyvät vain valittuna. */
  children?: ReactNode
  /** Estetty ennen hydraatiota (Starter S8). */
  disabled?: boolean
  id?: string
  describedBy?: string
  size?: 'default' | 'compact'
}

/**
 * Valintakortti (DESIGN_SYSTEM.md §6.3): natiivi radio/checkbox + label koko kortin alueella.
 * Valittu tila = väri + reunus + valintamerkki + sana "Valittu" (WCAG 1.4.1).
 */
export function ChoiceCard({
  type,
  name,
  value,
  checked,
  onChange,
  title,
  price,
  priceSuffix = '+ alv',
  description,
  meta,
  recommended,
  children,
  disabled,
  id,
  describedBy,
  size = 'default',
}: ChoiceCardProps) {
  const autoId = useId()
  const inputId = id ?? `c${autoId.replace(/:/g, '')}`
  const descId = description ? `${inputId}-kuvaus` : undefined
  return (
    <div className={[styles.card, size === 'compact' && styles.compact, recommended && styles.hasBadge].filter(Boolean).join(' ')} data-checked={checked || undefined}>
      {recommended && (
        <span className={styles.badge} aria-hidden="true">
          {recommended}
        </span>
      )}
      <label className={styles.main} htmlFor={inputId}>
        <input
          id={inputId}
          className={styles.input}
          type={type}
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          aria-describedby={[descId, describedBy].filter(Boolean).join(' ') || undefined}
          onChange={(e) => onChange(e.currentTarget.checked, e)}
        />
        <span className={[styles.indicator, type === 'checkbox' && styles.box].filter(Boolean).join(' ')} aria-hidden="true">
          <Icon name="check" size={14} className={styles.check} />
        </span>
        <span className={styles.title}>
          {title}
          {recommended && <span className="sr-only">, {recommended.toLowerCase()}</span>}
        </span>
        {price !== undefined && (
          <span className={styles.price}>
            <span className="tnum">{price}</span>
            {priceSuffix && <span className={styles.vat}> {priceSuffix}</span>}
          </span>
        )}
        {(description || meta) && (
          <span className={styles.desc}>
            {description && <span id={descId}>{description}</span>}
            {meta && <span className={styles.meta}>{meta}</span>}
          </span>
        )}
        <span className={styles.state} aria-hidden="true">
          {checked ? 'Valittu' : ''}
        </span>
      </label>
      {checked && children && <div className={styles.nested}>{children}</div>}
    </div>
  )
}
