import { useRef } from 'react'
import { Link } from 'react-router'
import type { PageProps } from '../../app/pages'
import { defaultSelection } from '../../domain/selection/defaults'
import { formatEuros } from '../../domain/pricing/money'
import { price } from '../../domain/pricing/price'
import { boostIntro as t } from '../../content/copy/boost'
import { REFERENCES } from '../../content/references/references'
import { forPath, visible } from '../../content/references/filters'
import { SITE_MODE } from '../../core/runtime'
import { HadesMark, OkkuvaLogo } from '../../ui/Brand'
import { Badge } from '../../ui/Badge'
import { Icon } from '../../ui/Icon'
import { ReferenceShowcase } from '../references/ReferenceShowcase'
import { FinalCta, IntroHero, ProcessSteps, Section, StickyCta } from './IntroParts'
import styles from './Intro.module.css'

const CONFIGURE = '/kunnon-boosti/valitse'

/** Testitapaus P-B01 hinnoittelumoottorilla (ei kovakoodattuja summia). */
function exampleBreakdown() {
  const s = defaultSelection()
  s.website.type = 'multi-page'
  s.website.shop = true
  s.payments = { card: true, bank: true }
  s.care = true
  s.ugc.videos = 3
  return price(s, 'boost')
}

/** Vaihe 2 – Kunnon boosti (wireframe 02c, UX_FLOW.md §3.3). */
export default function BoostIntro({ route }: PageProps) {
  const ctaRef = useRef<HTMLDivElement>(null)
  const b = exampleBreakdown()
  const refs = forPath(visible(REFERENCES, SITE_MODE), 'boost')
  return (
    <div className={`container ${styles.page}`} data-route={route.id}>
      <IntroHero
        path="boost"
        back={t.back}
        brand={
          <span className={styles.duoBrand} aria-hidden="true">
            <span data-surface="okkuva">
              <OkkuvaLogo width={84} alt="" eager />
            </span>
            <span className={styles.duoTimes}>×</span>
            <span data-surface="hades">
              <HadesMark size={34} />
            </span>
          </span>
        }
        eyebrow={t.eyebrow}
        title={<span className="display-okkuva">{t.title}</span>}
        lead={t.lead}
        cta={t.cta}
        configureHref={CONFIGURE}
        ctaRef={ctaRef}
        aside={
          <div className={styles.brandPanels}>
            <div className={styles.brandPanel} data-surface="okkuva">
              <OkkuvaLogo width={96} alt="Okkuva" />
              <p className={`${styles.panelTitle} display-okkuva`}>{t.panels.okkuva.title}</p>
              <p>{t.panels.okkuva.text}</p>
              <Link to="/digimarkkinointi">{t.panels.okkuva.link}</Link>
            </div>
            <div className={styles.brandPanel} data-surface="hades">
              <HadesMark size={36} title="Hades Design" />
              <p className={`${styles.panelTitle} display-hades`}>{t.panels.hades.title}</p>
              <p>{t.panels.hades.text}</p>
              <Link to="/verkkosivut">{t.panels.hades.link}</Link>
            </div>
          </div>
        }
      />

      <Section id="nain-se-toimii" title={t.how.title}>
        <ProcessSteps steps={t.how.steps} />
      </Section>

      <Section id="esimerkki" title={t.example.title}>
        <div className={styles.exampleCard}>
          <Badge tone="outline">{t.example.label}</Badge>
          <p className="muted">{t.example.caption}</p>
          <dl className={styles.exampleList}>
            <div>
              <dt>{t.example.normal}</dt>
              <dd className="tnum">{formatEuros(b.oneTime.subtotalCents)}</dd>
            </div>
            <div className={styles.exampleDiscount}>
              <dt>{t.example.discount}</dt>
              <dd className="tnum">{formatEuros(-b.oneTime.discount.amountCents)}</dd>
            </div>
            <div className={styles.exampleTotal}>
              <dt>{t.example.total}</dt>
              <dd className="tnum">{formatEuros(b.oneTime.totalCents)} + alv</dd>
            </div>
            <div>
              <dt>{t.example.monthly}</dt>
              <dd className="tnum">
                {formatEuros(b.monthly.totalCents)}/kk + alv <span className="muted small">· {t.example.monthlyNote}</span>
              </dd>
            </div>
          </dl>
        </div>
      </Section>

      <Section id="alennus" title="Mihin alennus koskee">
        <div className={styles.twoLists}>
          <div>
            <h3 className={styles.listTitle}>{t.applies.title}</h3>
            <ul className={styles.ticks}>
              {t.applies.items.map((x) => (
                <li key={x}>
                  <Icon name="check" size={16} /> {x}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className={styles.listTitle}>{t.notApplies.title}</h3>
            <ul className={styles.crosses}>
              {t.notApplies.items.map((x) => (
                <li key={x}>
                  <Icon name="minus" size={16} /> {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section id="kenelle" title={t.forWhom.title}>
        <ul className={styles.ticks}>
          {t.forWhom.items.map((x) => (
            <li key={x}>
              <Icon name="check" size={16} /> {x}
            </li>
          ))}
        </ul>
      </Section>

      <ReferenceShowcase groups={refs} heading={t.references.heading} intro={t.references.intro} id="tyonaytteet" />

      <FinalCta href={CONFIGURE} label={t.finalCta} note={t.meeting} />
      <StickyCta target={ctaRef} href={CONFIGURE} label={t.cta} />
    </div>
  )
}
