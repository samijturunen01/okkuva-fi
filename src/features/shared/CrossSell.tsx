import { Link } from 'react-router'
import { formatEuros } from '../../domain/pricing/money'
import { boostSaving } from '../../domain/pricing/price'
import { restingItems } from '../../domain/selection/describe'
import type { Selection } from '../../domain/selection/types'
import { crossSellCopy as t } from '../../content/copy/pricing'
import { HadesLockup, OkkuvaLogo } from '../../ui/Brand'
import { Icon } from '../../ui/Icon'
import styles from './Shared.module.css'

/**
 * Ristiinmyyntikortti (DESIGN_SYSTEM.md §6.7, TP-09): jaettu pinta (kerma + obsidiaani), lepäävät
 * valinnat ja laskettu säästö. Ei ponnahdusikkunoita; siirto vain painikkeesta (OP-17).
 */
export function CrossSell({ from, selection, onSwitch, href }: { from: 'okkuva' | 'hades'; selection?: Selection; onSwitch?: () => void; href?: string }) {
  const resting = selection ? restingItems(selection, from) : []
  const saving = selection ? boostSaving(selection) : 0
  const content = from === 'okkuva' ? t.okkuva : t.hades
  return (
    <aside className={styles.crossSell} aria-labelledby={`ristiinmyynti-${from}`}>
      {/* Brändipinnat logoineen (koriste – nimi on jo yläotsikossa "Okkuva × Hades Design"). */}
      <div className={styles.crossSplit} aria-hidden="true">
        <span data-surface="okkuva">
          <OkkuvaLogo width={96} alt="" />
        </span>
        <span data-surface="hades">
          <HadesLockup size={26} className={styles.crossHades} />
        </span>
      </div>
      <div className={styles.crossBody}>
        <p className="eyebrow">Kunnon boosti · Okkuva × Hades Design</p>
        <h2 className={styles.crossTitle} id={`ristiinmyynti-${from}`}>
          {content.title}
        </h2>
        <p className="muted">{content.text}</p>
        {resting.length > 0 && <p className={styles.resting}>{t.resting(resting.map((r) => r.label).join(', '))}</p>}
        {saving > 0 && <p className={styles.crossSaving}>{t.saving(formatEuros(saving))}</p>}
        {onSwitch ? (
          <button type="button" className={styles.crossButton} onClick={onSwitch}>
            {t.action} <Icon name="arrow-right" size={18} />
          </button>
        ) : (
          <Link className={styles.crossButton} to={href ?? '/kunnon-boosti'}>
            {t.action} <Icon name="arrow-right" size={18} />
          </Link>
        )}
      </div>
    </aside>
  )
}
