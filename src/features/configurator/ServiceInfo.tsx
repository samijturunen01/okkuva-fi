import { useState, type ReactNode } from 'react'
import { boostInfo as bi } from '../../content/copy/boost'
import { okkuvaInfo as o } from '../../content/copy/okkuva'
import { formatEuros } from '../../domain/pricing/money'
import { price } from '../../domain/pricing/price'
import { defaultSelection } from '../../domain/selection/defaults'
import { Badge } from '../../ui/Badge'
import { Icon } from '../../ui/Icon'
import { Sheet } from '../../ui/Sheet'
import styles from './ServiceInfo.module.css'

/**
 * Palvelutiedot kokoamissivulla (OP-32): erillisten esittelysivujen sisältö näytetään valintojen
 * yhteydessä – lyhyt "Mitä saat" -tieto ilmestyy, kun palvelu valitaan, ja tarkemmat tiedot avautuvat
 * "Lisätietoja"-painikkeesta modaalidialogiin (natiivi <dialog>, fokus palaa painikkeeseen).
 */
export function MoreInfo({ id, label, context, title, tone, children }: { id: string; label: string; context?: string; title: string; tone?: 'accent'; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className={tone === 'accent' ? `${styles.moreButton} ${styles.moreAccent}` : styles.moreButton} onClick={() => setOpen(true)} aria-haspopup="dialog" id={`${id}-painike`}>
        <Icon name="info" size={18} /> {label}
        {context && <span className="sr-only">: {context}</span>}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={title} labelledBy={`${id}-otsikko`} variant="dialog">
        {children}
      </Sheet>
    </>
  )
}

function Ticks({ items, crosses = false }: { items: readonly string[]; crosses?: boolean }) {
  return (
    <ul className={crosses ? styles.crosses : styles.ticks}>
      {items.map((x) => (
        <li key={x}>
          <Icon name={crosses ? 'minus' : 'check'} size={16} /> {x}
        </li>
      ))}
    </ul>
  )
}

function Steps({ steps }: { steps: ReadonlyArray<readonly [string, string]> }) {
  return (
    <ol className={styles.process}>
      {steps.map(([title, text]) => (
        <li key={title}>
          <strong>{title}</strong> <span>{text}</span>
        </li>
      ))}
    </ol>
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
      {'detailsNote' in s && <p className={styles.note}>{s.detailsNote}</p>}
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
        {'detailsNote' in s && <p className={styles.note}>{s.detailsNote}</p>}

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
        <Steps steps={o.process.steps} />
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

/** Testitapaus P-B01 hinnoittelumoottorilla (ei kovakoodattuja summia). */
function boostExample() {
  const s = defaultSelection()
  s.website.type = 'multi-page'
  s.website.shop = true
  s.payments = { card: true, bank: true }
  s.care = true
  s.ugc.videos = 3
  return price(s, 'boost')
}

/** Kunnon boostin "Lisätietoja"-painike ja dialogi: toiminta, esimerkkilaskelma, mihin alennus koskee, kenelle (OP-33). */
export function BoostMoreInfo() {
  const b = boostExample()
  const e = bi.example
  return (
    <MoreInfo id="lisatiedot-boost" label={bi.moreButton} title={bi.sheetTitle}>
      <div className={styles.sheetBody}>
        <h3 className={styles.sheetSubtitle}>{bi.how.title}</h3>
        <Steps steps={bi.how.steps} />

        <h3 className={styles.sheetSubtitle}>{e.title}</h3>
        <div className={styles.example}>
          <Badge tone="outline">{e.label}</Badge>
          <p className={styles.note}>{e.caption}</p>
          <dl className={styles.exampleList}>
            <div>
              <dt>{e.normal}</dt>
              <dd className="tnum">{formatEuros(b.oneTime.subtotalCents)}</dd>
            </div>
            <div className={styles.exampleDiscount}>
              <dt>{e.discount}</dt>
              <dd className="tnum">{formatEuros(-b.oneTime.discount.amountCents)}</dd>
            </div>
            <div className={styles.exampleTotal}>
              <dt>{e.total}</dt>
              <dd className="tnum">{formatEuros(b.oneTime.totalCents)} + alv</dd>
            </div>
            <div>
              <dt>{e.monthly}</dt>
              <dd className="tnum">
                {formatEuros(b.monthly.totalCents)}/kk + alv <span className={styles.note}>· {e.monthlyNote}</span>
              </dd>
            </div>
          </dl>
        </div>

        <div className={styles.twoLists}>
          <div>
            <h3 className={styles.sheetSubtitle}>{bi.applies.title}</h3>
            <Ticks items={bi.applies.items} />
          </div>
          <div>
            <h3 className={styles.sheetSubtitle}>{bi.notApplies.title}</h3>
            <Ticks items={bi.notApplies.items} crosses />
          </div>
        </div>

        <h3 className={styles.sheetSubtitle}>{bi.forWhom.title}</h3>
        <Ticks items={bi.forWhom.items} />
        <p className={styles.note}>{bi.meeting}</p>
      </div>
    </MoreInfo>
  )
}
