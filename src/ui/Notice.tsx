import type { ReactNode } from 'react'
import { Icon, type IconName } from './Icon'
import styles from './Notice.module.css'

export type NoticeTone = 'info' | 'success' | 'warning' | 'danger'

const ICONS: Record<NoticeTone, IconName> = { info: 'info', success: 'check', warning: 'warning', danger: 'error' }

/** Ilmoitus (§6.11): aina ikoni + teksti; toiminnot (esim. Kumoa) actions-kohdassa. */
export function Notice({
  tone = 'info',
  title,
  children,
  actions,
  className,
  id,
  role,
}: {
  tone?: NoticeTone
  title?: ReactNode
  children?: ReactNode
  actions?: ReactNode
  className?: string
  id?: string
  role?: 'status' | 'alert'
}) {
  return (
    <div className={[styles.notice, styles[tone], className].filter(Boolean).join(' ')} id={id} role={role}>
      <span className={styles.icon} aria-hidden="true">
        <Icon name={ICONS[tone]} size={16} />
      </span>
      <div className={styles.body}>
        {title && <p className={styles.title}>{title}</p>}
        {children && <div className={styles.text}>{children}</div>}
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </div>
  )
}
