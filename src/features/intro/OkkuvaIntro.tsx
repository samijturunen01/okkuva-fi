import { useRef } from 'react'
import type { PageProps } from '../../app/pages'
import { CATALOG } from '../../domain/catalog/catalog'
import { formatEuros } from '../../domain/pricing/money'
import { ugcPackageEconomics } from '../../domain/pricing/price'
import { okkuvaIntro as t } from '../../content/copy/okkuva'
import { REFERENCES } from '../../content/references/references'
import { forPath, visible } from '../../content/references/filters'
import { SITE_MODE } from '../../core/runtime'
import { useConfiguratorContext } from '../../state/ConfiguratorProvider'
import { OkkuvaLogo } from '../../ui/Brand'
import { ButtonLink } from '../../ui/Button'
import { Icon } from '../../ui/Icon'
import { ReferenceShowcase } from '../references/ReferenceShowcase'
import { CrossSell } from '../shared/CrossSell'
import { ViewsCalculator } from '../shared/ViewsCalculator'
import { FinalCta, IntroHero, ProcessSteps, Section, StickyCta } from './IntroParts'
import styles from './Intro.module.css'

const CONFIGURE = '/digimarkkinointi/valitse'

function ServiceCard({ id, s, price, href }: { id: string; s: (typeof t.services)['ugc'] | (typeof t.services)['collab']; price: React.ReactNode; href: string }) {
  return (
    <article className={styles.serviceCard} aria-labelledby={`${id}-otsikko`}>
      <p className="eyebrow">{s.kicker}</p>
      <h3 id={`${id}-otsikko`} className={styles.serviceTitle}>
        {s.title}
      </h3>
      <p>{s.what}</p>
      <dl className={styles.facts}>
        <div>
          <dt>Kenelle</dt>
          <dd>{s.forWhom}</dd>
        </div>
        <div>
          <dt>Hyödyt</dt>
          <dd>
            <ul className={styles.ticks}>
              {s.benefits.map((b) => (
                <li key={b}>
                  <Icon name="check" size={16} /> {b}
                </li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt>Mitä saat</dt>
          <dd>
            <ul className={styles.ticks}>
              {s.gets.map((b) => (
                <li key={b}>
                  <Icon name="check" size={16} /> {b}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
      <p className={styles.servicePrice}>{price}</p>
      <p className={styles.detailNote}>{s.detailsNote}</p>
      <ButtonLink to={href} variant="secondary" arrow>
        {s.choose}
      </ButtonLink>
    </article>
  )
}

/** Vaihe 2 – Okkuva (wireframe 02a, UX_FLOW.md §3.1). */
export default function OkkuvaIntro({ route }: PageProps) {
  const ctaRef = useRef<HTMLDivElement>(null)
  const { state } = useConfiguratorContext()
  const refs = forPath(visible(REFERENCES, SITE_MODE), 'okkuva')
  const pack = (n: 1 | 3 | 5) => ugcPackageEconomics(n)
  return (
    <div className={`container ${styles.page}`} data-route={route.id}>
      <IntroHero
        path="okkuva"
        back={t.back}
        brand={<OkkuvaLogo width={112} eager />}
        eyebrow={t.eyebrow}
        title={t.title}
        lead={t.lead}
        cta={t.cta}
        configureHref={CONFIGURE}
        ctaRef={ctaRef}
      />

      <section className={styles.services} aria-labelledby="palvelut-otsikko">
        {/* Otsikkohierarkia h1 → h2 → h3 (Lighthouse heading-order); kortit ovat jo näkyvästi palveluita. */}
        <h2 id="palvelut-otsikko" className="sr-only">
          Palvelut
        </h2>
        <ServiceCard
          id="palvelu-ugc"
          s={t.services.ugc}
          href={`${CONFIGURE}?avaa=ugc`}
          price={
            <>
              1 video {formatEuros(pack(1).packCents)} · 3 videota {formatEuros(pack(3).packCents)} · 5 videota {formatEuros(pack(5).packCents)} <span className={styles.vat}>+ alv</span>
              <span className={styles.perVideo}>
                {formatEuros(pack(3).perVideoCents)}/video (säästät {formatEuros(pack(3).savingCents)}) · {formatEuros(pack(5).perVideoCents)}/video (säästät {formatEuros(pack(5).savingCents)})
              </span>
            </>
          }
        />
        <ServiceCard
          id="palvelu-yhteistyo"
          s={t.services.collab}
          href={`${CONFIGURE}?avaa=yhteistyo`}
          price={
            <>
              Aloitusmaksu {formatEuros(CATALOG.items['collab-interview'].unitCents)} / video <span className={styles.vat}>+ alv</span>
              <span className={styles.perVideo}>+ mahdollinen lisälaskutus 0–300 € / video näyttökertojen mukaan</span>
            </>
          }
        />
      </section>

      <Section id="vertailu" title={t.comparison.title}>
        {/* Kapealla näytöllä taulukko vierii vaakasuunnassa: alue on kohdistettava, jotta sen voi vierittää näppäimistöllä (WCAG 2.1.1). */}
        <div className={styles.tableWrap} role="region" aria-label={`${t.comparison.title} – vierivä taulukko`} tabIndex={0}>
          <table className={styles.compare}>
            <thead>
              <tr>
                {t.comparison.columns.map((c, i) => (
                  <th key={i} scope="col">
                    {c || <span className="sr-only">Ominaisuus</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {t.comparison.rows.map(([label, a, b]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{a}</td>
                  <td>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="hinnoittelu" title={t.pricing.title} lead={t.pricing.lead}>
        <div className={styles.pricingGrid}>
          <ul className={styles.notesList}>
            {t.pricing.notes.map((n) => (
              <li key={n}>
                <Icon name="info" size={18} /> {n}
              </li>
            ))}
          </ul>
          <ViewsCalculator id="laskuri" />
        </div>
      </Section>

      <ReferenceShowcase groups={refs} heading={t.references.heading} intro={t.references.intro} id="tyonaytteet" context="kaupallinen-yhteistyo" />

      <Section id="prosessi" title={t.process.title}>
        <ProcessSteps steps={t.process.steps} />
      </Section>

      <div className={styles.crossWrap}>
        <CrossSell from="okkuva" selection={state.restored ? state.selection : undefined} href="/kunnon-boosti" />
      </div>

      <FinalCta href={CONFIGURE} label={t.finalCta} />
      <StickyCta target={ctaRef} href={CONFIGURE} label={t.cta} />
    </div>
  )
}
