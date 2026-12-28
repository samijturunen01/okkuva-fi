import type { Reference } from '../../content/references/types'
import { Icon } from '../../ui/Icon'
import { screenSources } from './media'
import styles from './References.module.css'

/**
 * Verkkosivureferenssi (§6.8): selainkehys, desktop- ja mobiilikaappaus, otsikko, kuvaus ja linkki.
 * Koko kortti on painettava: linkin ::after kattaa kortin. Ei merkintälaatikoita (OP-35).
 */
export function SiteReferenceCard({ reference }: { reference: Reference }) {
  const desktop = reference.media.images?.find((i) => i.role === 'screenshot-desktop')
  const mobile = reference.media.images?.find((i) => i.role === 'screenshot-mobile')
  const d = desktop ? screenSources(desktop.key) : null
  const m = mobile ? screenSources(mobile.key) : null
  const link = reference.links?.find((l) => l.kind === 'website')
  return (
    <article className={styles.siteCard} data-linked={link ? true : undefined}>
      <div className={styles.browser} aria-hidden={desktop ? undefined : true}>
        <div className={styles.browserBar}>
          <i />
          <i />
          <i />
          {reference.client?.url && <span>{reference.client.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>}
        </div>
        {d && desktop && (
          <picture>
            <source type="image/avif" srcSet={d.avif} sizes="(min-width: 1024px) 560px, 90vw" />
            <source type="image/webp" srcSet={d.webp} sizes="(min-width: 1024px) 560px, 90vw" />
            <img className={styles.shot} src={d.fallback} alt={desktop.alt} width={d.width} height={d.height} loading="lazy" decoding="async" />
          </picture>
        )}
        {m && mobile && (
          <picture>
            <source type="image/avif" srcSet={m.avif} sizes="120px" />
            <source type="image/webp" srcSet={m.webp} sizes="120px" />
            <img className={styles.mobileShot} src={m.fallback} alt={mobile.alt} width={m.width} height={m.height} loading="lazy" decoding="async" />
          </picture>
        )}
      </div>
      <div className={styles.siteBody}>
        <h3 className={styles.refTitle}>{reference.title}</h3>
        <p className={styles.refDesc}>{reference.description}</p>
        {link && (
          <a className={styles.siteLink} href={link.url} target="_blank" rel="noopener noreferrer">
            {link.label}
            <Icon name="external" size={16} />
            <span className="sr-only"> (avautuu uuteen välilehteen)</span>
          </a>
        )}
      </div>
    </article>
  )
}
