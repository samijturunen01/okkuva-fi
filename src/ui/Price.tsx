import styles from './Price.module.css'

/**
 * Hinnan esitys: tasavälinumerot, "+ alv" pienellä. Arvo annetaan valmiiksi muotoiltuna
 * (domain-ydin muotoilee – ui/ ei riipu domainista). spoken = ruudunlukijalle luettava muoto.
 */
export function Price({ value, suffix = '+ alv', size = 'default', spoken, className }: { value: string; suffix?: string; size?: 'default' | 'xl'; spoken?: string; className?: string }) {
  return (
    <span className={[styles.price, size === 'xl' && styles.xl, className].filter(Boolean).join(' ')}>
      <span className={styles.value} aria-hidden={spoken ? true : undefined}>
        {value}
      </span>
      {suffix && (
        <span className={styles.suffix} aria-hidden={spoken ? true : undefined}>
          {' '}
          {suffix}
        </span>
      )}
      {spoken && <span className="sr-only">{spoken}</span>}
    </span>
  )
}
