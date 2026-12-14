import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { useNavigate } from 'react-router'
import type { PageProps } from '../../app/pages'
import { formatSlotLong } from '../../domain/booking/booking'
import { PATH_NAMES } from '../../content/copy/common'
import { successCopy as t } from '../../content/copy/success'
import { getStore } from '../../state/ConfiguratorProvider'
import { STORAGE_KEYS, readReceipt } from '../../state/persistence'
import { noSubscribe } from '../../core/time'
import { ButtonLink } from '../../ui/Button'
import { Icon } from '../../ui/Icon'
import { Notice } from '../../ui/Notice'
import styles from './Success.module.css'

/** Onnistumisnäkymä (wireframe 05): pyydetty aika "ei vielä vahvistettu"; ilman kuittia → etusivu (TP-31). */
export default function SuccessPage({ route }: PageProps) {
  const navigate = useNavigate()
  // Kuitti luetaan selaimen istuntotallennuksesta vasta hydraation jälkeen (prerender: undefined).
  const raw = useSyncExternalStore(noSubscribe, () => getStore()?.get(STORAGE_KEYS.receipt) ?? null, () => undefined)
  const receipt = useMemo(() => {
    if (!raw) return null
    return readReceipt({ get: () => raw, set: () => undefined, remove: () => undefined })
  }, [raw])
  useEffect(() => {
    if (raw !== undefined && !receipt) navigate('/', { replace: true })
  }, [raw, receipt, navigate])
  return (
    <div className={`container ${styles.page}`} data-route={route.id}>
      <div className={styles.card} aria-busy={!receipt || undefined}>
        <span className={styles.check} aria-hidden="true">
          <Icon name="check" size={36} />
        </span>
        <h1 className={styles.title}>{t.title}</h1>
        {receipt && (
          <>
            {receipt.preview && <Notice tone="warning">{t.preview}</Notice>}
            <div className={styles.slot}>
              <p className={styles.slotTitle}>{t.slotTitle}</p>
              <p className={styles.slotValue}>{formatSlotLong(receipt.slot, receipt.durationMin)}</p>
              <p className="muted">
                {receipt.durationMin} min · {t.teams} · {PATH_NAMES[receipt.path]}
              </p>
            </div>
            <h2 className={styles.nextTitle}>{t.nextTitle}</h2>
            <ol className={styles.next}>
              {(receipt.confirmation === 'failed' ? [t.confirmationFailed, ...t.next.slice(1)] : t.next).map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
            <p className={styles.requestId}>
              {t.requestId}: <strong className="tnum">{receipt.requestId}</strong>
            </p>
          </>
        )}
        <ButtonLink to="/" arrow>
          {t.home}
        </ButtonLink>
      </div>
    </div>
  )
}
