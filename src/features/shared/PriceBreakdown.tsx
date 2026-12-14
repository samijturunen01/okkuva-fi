import type { ReactNode } from 'react'
import { formatEuros, spokenEuros } from '../../domain/pricing/money'
import type { PriceBreakdown as Breakdown, PriceLine } from '../../domain/pricing/price'
import { NOTE_TEXT, breakdownCopy as t } from '../../content/copy/pricing'
import { Icon } from '../../ui/Icon'
import { Skeleton } from '../../ui/Skeleton'
import styles from './Shared.module.css'

function Lines({ lines, title }: { lines: PriceLine[]; title: string }) {
  if (!lines.length) return null
  return (
    <div className={styles.lineGroup}>
      <p className={styles.groupLabel}>{title}</p>
      <ul className={styles.lines}>
        {lines.map((l) => (
          <li key={l.id} className={styles.line}>
            <span>{l.label}</span>
            <span className="tnum">{l.kind === 'monthly' ? `${formatEuros(l.totalCents)}/kk` : formatEuros(l.totalCents)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Hintaerittely (DESIGN_SYSTEM.md §6.5–§6.6, PRICING_ENGINE.md §8): rivit ryhmittäin, normaalihinta,
 * alennus euroina, kertaluonteinen yhteensä, kuukausimaksut erikseen ilman alennusta, ehdollinen
 * lisälaskutus erikseen ja huomautukset. Sama komponentti desktopin paneelissa, mobiilin
 * erittelyssä ja yhteenvedossa.
 */
export function PriceBreakdownView({
  breakdown,
  loading = false,
  variant = 'panel',
  showMeeting = true,
  calculatorHref,
  footer,
}: {
  breakdown: Breakdown
  loading?: boolean
  variant?: 'panel' | 'sheet' | 'summary'
  showMeeting?: boolean
  calculatorHref?: string
  footer?: ReactNode
}) {
  const b = breakdown
  const website = b.oneTime.lines.filter((l) => l.group === 'website')
  const okkuva = b.oneTime.lines.filter((l) => l.group === 'okkuva')
  const empty = !b.oneTime.lines.length && !b.monthly.lines.length
  const boost = b.path === 'boost'
  const d = b.oneTime.discount
  return (
    <div className={`${styles.breakdown} ${styles[variant]}`} aria-busy={loading || undefined}>
      {loading ? (
        <div className={styles.skeletons}>
          <Skeleton height={14} width="70%" />
          <Skeleton height={14} width="55%" />
          <Skeleton height={36} width="60%" />
        </div>
      ) : empty ? (
        <p className={styles.empty}>{t.empty}</p>
      ) : (
        <>
          <Lines lines={website} title={t.groups.website} />
          <Lines lines={okkuva} title={t.groups.okkuva} />
          {b.oneTime.lines.length > 0 && (
            <div className={styles.totals}>
              {boost && (
                <>
                  <p className={styles.line}>
                    <span>{t.normal}</span>
                    <span className="tnum">{formatEuros(b.oneTime.subtotalCents)}</span>
                  </p>
                  {d.applied ? (
                    <p className={`${styles.line} ${styles.discount}`}>
                      <span>{t.discount}</span>
                      <span className="tnum" aria-hidden="true">
                        {formatEuros(-d.amountCents)}
                      </span>
                      <span className="sr-only">alennus {spokenEuros(d.amountCents)}</span>
                    </p>
                  ) : (
                    <p className={`${styles.line} ${styles.inactive}`}>
                      <span>{t.discountInactive}</span>
                    </p>
                  )}
                </>
              )}
              <p className={styles.total}>
                <span>{t.oneTimeTotal}</span>
                <span className={styles.totalValue}>
                  <strong className="tnum" aria-hidden="true">
                    {formatEuros(b.oneTime.totalCents)}
                  </strong>
                  <span className={styles.vat} aria-hidden="true">
                    {' '}
                    + alv
                  </span>
                  <span className="sr-only">{spokenEuros(b.oneTime.totalCents)} plus alv</span>
                </span>
              </p>
              {d.applied && <p className={styles.savings}>{t.savings(formatEuros(d.amountCents))}</p>}
            </div>
          )}
          {b.monthly.lines.length > 0 && (
            <div className={styles.monthly}>
              <Lines lines={b.monthly.lines} title={t.groups.monthly} />
              <p className={styles.monthlyTotal}>
                <span>{t.monthlyTotal}</span>
                <span>
                  <strong className="tnum">{formatEuros(b.monthly.totalCents)}/kk</strong> + alv · {t.noDiscount}
                </span>
              </p>
            </div>
          )}
          {b.contingent.videos.length > 0 && (
            <div className={styles.contingent}>
              <p className={styles.contingentTitle}>{t.contingentTitle}</p>
              <p>{t.contingentText(b.contingent.videos.map((v) => v.label).join(', '))}</p>
              {b.contingent.videos.length > 1 && <p className={styles.contingentMax}>{t.contingentMax(formatEuros(b.contingent.maxTotalCents))}</p>}
              {calculatorHref && (
                <a className={styles.inlineLink} href={calculatorHref}>
                  {t.contingentHow}
                </a>
              )}
            </div>
          )}
          {b.notes.length > 0 && (
            <ul className={styles.notes}>
              {b.notes.map((n) => (
                <li key={n}>
                  <Icon name="info" size={16} /> {NOTE_TEXT[n]}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      {showMeeting && <p className={styles.meeting}>{t.meeting(b.meetingMinutes)}</p>}
      {footer}
    </div>
  )
}
