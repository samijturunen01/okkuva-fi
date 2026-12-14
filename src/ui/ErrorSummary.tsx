import { forwardRef, type MouseEvent } from 'react'
import { Icon } from './Icon'
import styles from './ErrorSummary.module.css'

export interface SummaryError {
  /** Kohde-elementin id (kenttä tai valintaryhmä). */
  target: string
  message: string
}

/**
 * Virheyhteenveto (Starter S8, §6.11): role="alert", otsikko "Tarkista seuraavat kohdat", linkit
 * kenttiin. Kutsuja siirtää fokuksen yhteenvetoon (ref).
 */
export const ErrorSummary = forwardRef<HTMLDivElement, { errors: SummaryError[]; title?: string; id?: string }>(function ErrorSummary(
  { errors, title = 'Tarkista seuraavat kohdat', id = 'virheyhteenveto' },
  ref,
) {
  if (!errors.length) return null
  const jump = (event: MouseEvent<HTMLAnchorElement>, target: string) => {
    const el = document.getElementById(target)
    if (!el) return
    event.preventDefault()
    el.scrollIntoView({ block: 'center' })
    const focusable = el.matches('input, select, textarea, button, a[href]') ? el : el.querySelector<HTMLElement>('input, select, textarea, button, a[href], [tabindex]')
    ;(focusable ?? el).focus({ preventScroll: true })
  }
  return (
    <div ref={ref} id={id} className={styles.summary} role="alert" tabIndex={-1} aria-labelledby={`${id}-otsikko`}>
      <p className={styles.title} id={`${id}-otsikko`}>
        <Icon name="error" size={20} /> {title}
      </p>
      <ul className={styles.list}>
        {errors.map((e) => (
          <li key={e.target + e.message}>
            <a href={`#${e.target}`} onClick={(ev) => jump(ev, e.target)}>
              {e.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
})
