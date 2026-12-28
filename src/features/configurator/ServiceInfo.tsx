import { useState, type ReactNode } from 'react'
import { okkuvaInfo as o } from '../../content/copy/okkuva'
import { Icon } from '../../ui/Icon'
import { Sheet } from '../../ui/Sheet'
import styles from './ServiceInfo.module.css'

/**
 * Palvelutiedot kokoamissivulla (OP-32): erillisten esittelysivujen sisältö näytetään valintojen
 * yhteydessä – lyhyt "Mitä saat" -tieto ilmestyy, kun palvelu valitaan, ja tarkemmat tiedot avautuvat
 * "Lisätietoja"-painikkeesta modaalidialogiin (natiivi <dialog>, fokus palaa painikkeeseen).
 */
export function MoreInfo({ id, label, context, title, children }: { id: string; label: string; context?: string; title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className={styles.moreButton} onClick={() => setOpen(true)} aria-haspopup="dialog" id={`${id}-painike`}>
        <Icon name="info" size={18} /> {label}
        {context && <span className="sr-only">: {context}</span>}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={title} labelledBy={`${id}-otsikko`} variant="dialog">
        {children}
      </Sheet>
    </>
  )
}

function Ticks({ items }: { items: readonly string[] }) {
  return (
    <ul className={styles.ticks}>
      {items.map((x) => (
        <li key={x}>
          <Icon name="check" size={16} /> {x}
        </li>
      ))}
    </ul>
  )
}

type OkkuvaService = keyof typeof o.services

/** Ilmestyy valinnan alle, kun palvelu on valittu. */
export function SelectedInfo({ service }: { service: OkkuvaService }) {
  const s = o.services[service]
  return (
    <div className={styles.selected} id={`tiedot-${service}`}>
      <h3 className={styles.selectedTitle}>
        <Icon name="sparkle" size={16} /> {o.selectedTitle}
      </h3>
      <Ticks items={s.gets} />
      <p className={styles.note}>{s.detailsNote}</p>
    </div>
  )
}

/** Okkuvan palvelun "Lisätietoja"-painike ja dialogi: mitä, kenelle, hyödyt, mitä saat, vertailu, eteneminen. */
export function OkkuvaMoreInfo({ service }: { service: OkkuvaService }) {
  const s = o.services[service]
  return (
    <MoreInfo id={`lisatiedot-${service}`} label={o.moreButton} context={s.title} title={s.sheetTitle}>
      <div className={styles.sheetBody}>
        <p className="lead">{s.what}</p>
        <dl className={styles.facts}>
          <div>
            <dt>{o.labels.forWhom}</dt>
            <dd>{s.forWhom}</dd>
          </div>
          <div>
            <dt>{o.labels.benefits}</dt>
            <dd>
              <Ticks items={s.benefits} />
            </dd>
          </div>
          <div>
            <dt>{o.labels.gets}</dt>
            <dd>
              <Ticks items={s.gets} />
            </dd>
          </div>
        </dl>
        <p className={styles.note}>{s.detailsNote}</p>

        <h3 className={styles.sheetSubtitle}>{o.comparison.title}</h3>
        {/* Kapealla näytöllä taulukko vierii vaakasuunnassa: alue on kohdistettava (WCAG 2.1.1). */}
        <div className={styles.tableWrap} role="region" aria-label={`${o.comparison.title} – vierivä taulukko`} tabIndex={0}>
          <table className={styles.compare}>
            <thead>
              <tr>
                {o.comparison.columns.map((c, i) => (
                  <th key={i} scope="col">
                    {c || <span className="sr-only">Ominaisuus</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {o.comparison.rows.map(([label, a, b]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{a}</td>
                  <td>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className={styles.sheetSubtitle}>{o.process.title}</h3>
        <ol className={styles.process}>
          {o.process.steps.map(([title, text]) => (
            <li key={title}>
              <strong>{title}</strong> <span>{text}</span>
            </li>
          ))}
        </ol>
      </div>
    </MoreInfo>
  )
}

/** Kaupallisen yhteistyön lisälaskutuksen periaatteet laskurin yläpuolella. */
export function CollabPricingNotes() {
  return (
    <div className={styles.pricing}>
      <p>{o.pricing.lead}</p>
      <ul className={styles.notes}>
        {o.pricing.notes.map((n) => (
          <li key={n}>
            <Icon name="info" size={16} /> {n}
          </li>
        ))}
      </ul>
    </div>
  )
}
