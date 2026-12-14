import { useRef } from 'react'
import type { PageProps } from '../../app/pages'
import { CATALOG } from '../../domain/catalog/catalog'
import { formatEuros } from '../../domain/pricing/money'
import { RECOMMENDED } from '../../content/copy/common'
import { hadesIntro as t } from '../../content/copy/hades'
import { REFERENCES } from '../../content/references/references'
import { forPath, visible } from '../../content/references/filters'
import { SITE_MODE } from '../../core/runtime'
import { useConfiguratorContext } from '../../state/ConfiguratorProvider'
import { Badge } from '../../ui/Badge'
import { HadesLockup } from '../../ui/Brand'
import { Icon } from '../../ui/Icon'
import { ReferenceShowcase } from '../references/ReferenceShowcase'
import { screenSources } from '../references/media'
import { CrossSell } from '../shared/CrossSell'
import { FinalCta, IntroHero, ProcessSteps, Section, StickyCta } from './IntroParts'
import { TalosExplainer } from './TalosExplainer'
import styles from './Intro.module.css'

const CONFIGURE = '/verkkosivut/valitse'
const i = CATALOG.items

function HeroShot() {
  const ref = visible(REFERENCES, SITE_MODE).find((r) => r.media.images?.some((m) => m.role === 'screenshot-desktop'))
  const img = ref?.media.images?.find((m) => m.role === 'screenshot-desktop')
  if (!ref || !img) return null
  const s = screenSources(img.key)
  return (
    <figure className={styles.heroShot}>
      <div className={styles.heroBrowser}>
        <span className={styles.heroBar} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <picture>
          <source type="image/avif" srcSet={s.avif} sizes="(min-width: 1024px) 560px, 92vw" />
          <source type="image/webp" srcSet={s.webp} sizes="(min-width: 1024px) 560px, 92vw" />
          <img src={s.fallback} alt={img.alt} width={s.width} height={s.height} decoding="async" fetchPriority="high" />
        </picture>
      </div>
      <figcaption className={styles.heroCaption}>Asiakastyö · {ref.client?.name}</figcaption>
    </figure>
  )
}

/** Vaihe 2 – Hades Design (wireframe 02b, UX_FLOW.md §3.2): TALOS heti johdannon jälkeen (OP-31). */
export default function HadesIntro({ route }: PageProps) {
  const ctaRef = useRef<HTMLDivElement>(null)
  const { state } = useConfiguratorContext()
  const refs = forPath(visible(REFERENCES, SITE_MODE), 'hades')
  const addons: Array<[keyof typeof t.addons.items, string, string]> = [
    ['booking', i['addon-booking'].label, `+${formatEuros(i['addon-booking'].unitCents)}`],
    ['shop', i['addon-shop'].label, `+${formatEuros(i['addon-shop'].unitCents)}`],
    ['language', i['addon-language'].label, `+${formatEuros(i['addon-language'].unitCents)} / lisäkieli`],
    ['analytics', i['addon-analytics'].label, `+${formatEuros(i['addon-analytics'].unitCents)}`],
  ]
  return (
    <div className={`container ${styles.page}`} data-route={route.id}>
      <IntroHero
        path="hades"
        back={t.back}
        brand={<HadesLockup size={34} />}
        eyebrow={t.eyebrow}
        title={
          <>
            {t.titleBefore} <em>{t.titleEm}</em>
          </>
        }
        lead={t.lead}
        cta={t.cta}
        configureHref={CONFIGURE}
        ctaRef={ctaRef}
        aside={<HeroShot />}
      />

      <TalosExplainer />

      <Section id="painopisteet" title={t.pillars.title}>
        <ul className={styles.pillars}>
          {t.pillars.items.map(([title, text]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="laajuus" title={t.size.title}>
        <div className={styles.sizeGrid}>
          <article className={styles.sizeCard}>
            <h3>{t.size.onePage.title}</h3>
            <p className={styles.sizePrice}>
              {formatEuros(i['site-one-page'].unitCents)} <span className={styles.vat}>+ alv</span>
            </p>
            <p>{t.size.onePage.text}</p>
          </article>
          <article className={styles.sizeCard}>
            <Badge tone="accent">{RECOMMENDED}</Badge>
            <h3>{t.size.multiPage.title}</h3>
            <p className={styles.sizePrice}>
              {formatEuros(i['site-multi-page'].unitCents)} <span className={styles.vat}>+ alv</span>
            </p>
            <p>{t.size.multiPage.text}</p>
          </article>
        </div>
        <p className="muted small">{t.size.note}</p>
      </Section>

      <Section id="lisapalvelut" title={t.addons.title}>
        <ul className={styles.addonGrid}>
          {addons.map(([key, label, price]) => (
            <li key={key}>
              <h3>{label}</h3>
              <p className={styles.sizePrice}>
                {price} <span className={styles.vat}>+ alv</span>
              </p>
              <p>{t.addons.items[key]}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="yllapito" title={t.care.title} lead={t.care.lead}>
        <div className={styles.careGrid}>
          <div className={styles.carePrices}>
            <p>
              <strong>Verkkosivut</strong> <span className="tnum">{formatEuros(i['care-site'].unitCents)}/kk</span> <span className={styles.vat}>+ alv</span>
            </p>
            <p>
              <strong>Verkkosivut ja verkkokauppa</strong> <span className="tnum">{formatEuros(i['care-shop'].unitCents)}/kk</span> <span className={styles.vat}>+ alv</span>
            </p>
          </div>
          <div>
            <h3 className={styles.listTitle}>{t.care.includesTitle}</h3>
            <ul className={styles.ticks}>
              {t.care.includes.map((x) => (
                <li key={x}>
                  <Icon name="check" size={16} /> {x}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className={styles.listTitle}>{t.care.excludesTitle}</h3>
            <ul className={styles.crosses}>
              {t.care.excludes.map((x) => (
                <li key={x}>
                  <Icon name="minus" size={16} /> {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="muted small">{t.care.shopNote}</p>
        <p className={styles.infoLine}>
          <Icon name="info" size={18} /> {t.care.noCare}
        </p>
      </Section>

      <ReferenceShowcase groups={refs} heading={t.references.heading} intro={t.references.intro} id="referenssit" />

      <Section id="prosessi" title={t.process.title}>
        <ProcessSteps steps={t.process.steps} />
      </Section>

      <div className={styles.crossWrap}>
        <CrossSell from="hades" selection={state.restored ? state.selection : undefined} href="/kunnon-boosti" />
      </div>

      <FinalCta href={CONFIGURE} label={t.finalCta} />
      <StickyCta target={ctaRef} href={CONFIGURE} label={t.cta} />
    </div>
  )
}
