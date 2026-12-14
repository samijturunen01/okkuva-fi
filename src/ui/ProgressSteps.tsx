import { Link } from 'react-router'
import { Icon } from './Icon'
import styles from './ProgressSteps.module.css'

export interface ProgressStep {
  label: string
  /** Valmiin vaiheen linkki. */
  to?: string
  status: 'done' | 'current' | 'upcoming'
  /** Lisätieto, esim. valitun polun nimi vaiheessa 1 ("Kunnon boosti – vaihda"). */
  detail?: string
}

/**
 * Etenemispalkki (§6.9, TP-30): <nav aria-label="Ostopolun vaiheet">, aria-current="step".
 * Valmiit vaiheet ovat linkkejä. Mobiilissa tiivis muoto "Vaihe 3/4 · Kokoa paketti".
 */
export function ProgressSteps({ steps }: { steps: ProgressStep[] }) {
  const currentIndex = steps.findIndex((s) => s.status === 'current')
  const current = steps[currentIndex]
  return (
    <nav className={styles.nav} aria-label="Ostopolun vaiheet">
      <ol className={styles.list}>
        {steps.map((step, i) => {
          const content = (
            <>
              <span className={styles.dot} aria-hidden="true">
                {step.status === 'done' ? <Icon name="check" size={14} /> : i + 1}
              </span>
              <span className={styles.text}>
                <span className={styles.label}>
                  <span className="sr-only">Vaihe {i + 1}: </span>
                  {step.label}
                  {step.status === 'done' && <span className="sr-only"> (valmis)</span>}
                </span>
                {step.detail && <span className={styles.detail}>{step.detail}</span>}
              </span>
            </>
          )
          return (
            <li key={step.label} className={styles.item} data-status={step.status}>
              {step.status === 'done' && step.to ? (
                <Link className={styles.link} to={step.to}>
                  {content}
                </Link>
              ) : (
                <span className={styles.link} aria-current={step.status === 'current' ? 'step' : undefined}>
                  {content}
                </span>
              )}
            </li>
          )
        })}
      </ol>
      {current && (
        <p className={styles.compact} aria-hidden="true">
          <span>
            Vaihe {currentIndex + 1}/{steps.length} · <strong>{current.label}</strong>
          </span>
          <span className={styles.dots}>
            {steps.map((s) => (
              <i key={s.label} data-status={s.status} />
            ))}
          </span>
        </p>
      )}
    </nav>
  )
}
