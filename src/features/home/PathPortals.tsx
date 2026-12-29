import { track } from '../../core/analytics'
import { Link } from 'react-router'
import { CATALOG } from '../../domain/catalog/catalog'
import { formatEuros } from '../../domain/pricing/money'
import type { PathId } from '../../domain/catalog/types'
import { useTransitionLink } from '../../core/routing/transition'
import { home } from '../../content/copy/home'
import { REFERENCES } from '../../content/references/references'
import { visible } from '../../content/references/filters'
import { SITE_MODE } from '../../core/runtime'
import { Icon } from '../../ui/Icon'
import { HadesLockup, HadesMark, OkkuvaLogo } from '../../ui/Brand'
import { posterSources, screenSources } from '../references/media'
import styles from './Home.module.css'

const i = CATALOG.items
const FROM: Record<'okkuva' | 'hades', number> = {
  okkuva: Math.min(i['ugc-pack-1'].unitCents, i['collab-interview'].unitCents),
  hades: i['site-one-page'].unitCents,
}

const shown = visible(REFERENCES, SITE_MODE)
/** Puhelinkehysten kuvat: jokainen eri video (OP-37: Pulla Puodin osa 2 vaihdettu Herkkupajaan). */
const PHONE_REFS = ['pulla-puoti', 'herkkupaja', 'turtiaisen-kioski']
const withVideo = shown.filter((r) => r.media.video)
const videoRefs = [...PHONE_REFS.flatMap((id) => withVideo.filter((r) => r.id === id)), ...withVideo.filter((r) => !PHONE_REFS.includes(r.id))].slice(0, 3)
const siteRef = shown.find((r) => r.media.images?.some((m) => m.role === 'screenshot-desktop'))

function Phones({ eager }: { eager: boolean }) {
  return (
    <div className={styles.phones} aria-hidden="true">
      {[0, 1, 2].map((n) => {
        const ref = videoRefs[n]
        const p = ref?.media.video ? posterSources(ref.media.video.key) : null
        return (
          <span key={n} className={styles.phoneFrame} data-pos={n}>
            {p ? (
              <picture>
                <source type="image/avif" srcSet={p.avif} sizes="(min-width: 1024px) 200px, 28vw" />
                <source type="image/webp" srcSet={p.webp} sizes="(min-width: 1024px) 200px, 28vw" />
                <img src={p.fallback} alt="" width={360} height={640} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager && n === 1 ? 'high' : undefined} decoding="async" />
              </picture>
            ) : (
              <span className={styles.phoneArt}>
                <Icon name="play" size={28} />
              </span>
            )}
            <span className={styles.phoneUi}>
              <i />
              <i />
            </span>
          </span>
        )
      })}
    </div>
  )
}

function Browser() {
  const desktop = siteRef?.media.images?.find((m) => m.role === 'screenshot-desktop')
  const mobile = siteRef?.media.images?.find((m) => m.role === 'screenshot-mobile')
  const d = desktop ? screenSources(desktop.key) : null
  const m = mobile ? screenSources(mobile.key) : null
  return (
    <div className={styles.browserWrap} aria-hidden="true">
      <div className={styles.browser}>
        <div className={styles.browserBar}>
          <i />
          <i />
          <i />
        </div>
        {d ? (
          <picture>
            <source type="image/avif" srcSet={d.avif} sizes="(min-width: 1024px) 620px, 86vw" />
            <source type="image/webp" srcSet={d.webp} sizes="(min-width: 1024px) 620px, 86vw" />
            <img className={styles.browserShot} src={d.fallback} alt="" width={d.width} height={d.height} loading="lazy" decoding="async" />
          </picture>
        ) : (
          <span className={styles.browserArt}>
            <i />
            <i />
            <i />
          </span>
        )}
      </div>
      <div className={styles.mobileFrame}>
        {m ? (
          <picture>
            <source type="image/avif" srcSet={m.avif} sizes="130px" />
            <source type="image/webp" srcSet={m.webp} sizes="130px" />
            <img src={m.fallback} alt="" width={m.width} height={m.height} loading="lazy" decoding="async" />
          </picture>
        ) : (
          <span className={styles.browserArt} />
        )}
      </div>
    </div>
  )
}

function DuoSplit() {
  const c = home.portals.boost
  return (
    <div className={styles.duoSplit} aria-hidden="true">
      <div className={styles.duoPanel} data-surface="okkuva">
        <OkkuvaLogo width={92} alt="" />
        <span className={`${styles.duoTitle} display-okkuva`}>{c.okkuvaPanel}</span>
        <span className={styles.miniPhones}>
          <i />
          <i />
        </span>
      </div>
      <span className={styles.times}>×</span>
      <div className={styles.duoPanel} data-surface="hades">
        <HadesMark size={34} />
        <span className={`${styles.duoTitle} display-hades`}>{c.hadesPanel}</span>
        <span className={styles.miniBrowser} />
      </div>
    </div>
  )
}

interface PortalProps {
  id: PathId
  surface: 'okkuva' | 'hades' | 'duo'
}

function Portal({ id, surface, children, visual, price }: PortalProps & { children: React.ReactNode; visual: React.ReactNode; price: React.ReactNode }) {
  const titleId = `portaali-${id}`
  return (
    <li className={styles.portalItem}>
      <div className={styles.portal} data-surface={surface} style={{ viewTransitionName: `path-${id}` }}>
        <div className={styles.text}>
          {children}
          <div className={styles.priceRow} id={`${titleId}-hinta`}>
            {price}
          </div>
          <span className={styles.cta} aria-hidden="true" id={`${titleId}-toiminto`}>
            <span>{home.portals[id].cta}</span>
            <Icon name="arrow-right" size={18} className={styles.ctaArrow} />
          </span>
        </div>
        <div className={styles.visual}>{visual}</div>
      </div>
    </li>
  )
}

/**
 * Kortin otsikko on kortin ainoa linkki; sen ::after-pseudoelementti kattaa koko kortin (TP-37:
 * koko kortti yksi linkki ja yksi sarkainpysähdys). Saavutettava nimi = näkyvä otsikko + näkyvä
 * toimintavihje (esim. "Kokoa …", WCAG 2.5.3: puheohjaus toimii kummallakin), kuvaus ja hinta kuvauksena.
 */
function PortalTitle({ id, to, className, children }: { id: PathId; to: string; className: string; children: React.ReactNode }) {
  const onClick = useTransitionLink(to)
  const titleId = `portaali-${id}`
  return (
    <h2 className={className} id={titleId}>
      <Link
        to={to}
        className={styles.stretched}
        data-path={id}
        id={`${titleId}-linkki`}
        aria-labelledby={`${titleId}-linkki ${titleId}-toiminto`}
        aria-describedby={`${titleId}-kuvaus ${titleId}-hinta`}
        onClick={(e) => {
          track('path_select', { path: id, source: 'home' })
          onClick(e)
        }}
      >
        {children}
      </Link>
    </h2>
  )
}

/**
 * Kolme palvelukokonaisuutta ALLEKKAIN kaikilla leveyksillä (OP-30, R-P1.7, TP-37): täysleveät
 * kortit omilla brändipinnoillaan; ≥ 1024 px teksti 5/12 | visuaali 7/12. Koko kortti on yksi linkki
 * (otsikkolinkki venytetty kortin kokoiseksi), sisällä ei muita interaktiivisia elementtejä
 * ("Kokoa …" / "Tutustu …" on visuaalinen toimintavihje).
 */
const PORTAL_HREF: Record<PathId, string> = { okkuva: '/digimarkkinointi', hades: '/verkkosivut', boost: '/kunnon-boosti' }

export function PathPortals() {
  const p = home.portals
  return (
    <ul className={styles.portals} aria-label={home.portalsLabel}>
      <Portal
        id="okkuva"
        surface="okkuva"
        visual={<Phones eager />}
        price={
          <>
            alkaen <strong className="tnum">{formatEuros(FROM.okkuva)}</strong> + alv
          </>
        }
      >
        <OkkuvaLogo width={104} alt="" eager />
        <PortalTitle id="okkuva" to={PORTAL_HREF.okkuva} className={styles.title}>
          {p.okkuva.title}
        </PortalTitle>
        <p className={styles.desc} id="portaali-okkuva-kuvaus">
          <span className="sr-only">{p.okkuva.eyebrow}: </span>
          {p.okkuva.description}
        </p>
        <ul className={styles.chips} aria-hidden="true">
          {p.okkuva.chips.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </Portal>
      <Portal
        id="hades"
        surface="hades"
        visual={<Browser />}
        price={
          <>
            alkaen <strong className="tnum">{formatEuros(FROM.hades)}</strong> + alv
          </>
        }
      >
        <HadesLockup size={30} />
        <PortalTitle id="hades" to={PORTAL_HREF.hades} className={styles.title}>
          {p.hades.title}
        </PortalTitle>
        <p className={styles.desc} id="portaali-hades-kuvaus">
          <span className="sr-only">{p.hades.eyebrow}: </span>
          {p.hades.description}
        </p>
        <ul className={styles.chips} aria-hidden="true">
          {p.hades.chips.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </Portal>
      <Portal
        id="boost"
        surface="duo"
        visual={<DuoSplit />}
        price={<span className={styles.discountBadge}>{p.boost.badge}</span>}
      >
        <span className={styles.eyebrow}>{p.boost.eyebrow}</span>
        <PortalTitle id="boost" to={PORTAL_HREF.boost} className={`${styles.title} display-okkuva`}>
          {p.boost.title}
        </PortalTitle>
        <p className={styles.desc} id="portaali-boost-kuvaus">
          {p.boost.description}
        </p>
        <ul className={styles.conditions}>
          {p.boost.conditions.map((c) => (
            <li key={c}>
              <Icon name="check" size={16} /> {c}
            </li>
          ))}
        </ul>
      </Portal>
    </ul>
  )
}
