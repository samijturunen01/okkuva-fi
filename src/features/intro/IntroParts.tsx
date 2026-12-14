import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { PathId } from '../../domain/catalog/types'
import { ButtonLink } from '../../ui/Button'
import { Icon } from '../../ui/Icon'
import styles from './Intro.module.css'

/** Johdanto (vaihe 2): paluulinkki, yläotsikko, H1, johdanto ja ensisijainen toiminto "Kokoa paketti". */
export function IntroHero({
  path,
  back,
  eyebrow,
  title,
  lead,
  cta,
  configureHref,
  brand,
  aside,
  ctaRef,
}: {
  path: PathId
  back: string
  eyebrow: ReactNode
  title: ReactNode
  lead: string
  cta: string
  configureHref: string
  brand?: ReactNode
  aside?: ReactNode
  ctaRef?: React.Ref<HTMLDivElement>
}) {
  return (
    <section className={styles.hero} style={{ viewTransitionName: `path-${path}` }} aria-labelledby="sivu-otsikko">
      <div className={styles.heroText}>
        <Link to="/" className={styles.back}>
          <Icon name="arrow-left" size={16} /> {back}
        </Link>
        {brand}
        <p className="eyebrow">{eyebrow}</p>
        <h1 id="sivu-otsikko" className={styles.heroTitle}>
          {title}
        </h1>
        <p className="lead">{lead}</p>
        <div ref={ctaRef} className={styles.heroCta}>
          <ButtonLink to={configureHref} arrow>
            {cta}
          </ButtonLink>
        </div>
      </div>
      {aside && <div className={styles.heroAside}>{aside}</div>}
    </section>
  )
}

/**
 * Mobiilin kiinteä "Kokoa paketti" -palkki (UX_FLOW.md §3, wireframe 02a/b/c): ilmestyy vasta, kun
 * johdannon painike on vieritetty pois näkyvistä; sisällön alle varataan palkin korkeus.
 */
export function StickyCta({ target, href, label }: { target: React.RefObject<HTMLElement | null>; href: string; label: string }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = target.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0))
    io.observe(el)
    return () => io.disconnect()
  }, [target])
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('has-intro-bar', visible)
    return () => root.classList.remove('has-intro-bar')
  }, [visible])
  return (
    <div className={styles.stickyCta} data-visible={visible || undefined} aria-hidden={visible ? undefined : true}>
      <ButtonLink to={href} arrow block tabIndex={visible ? undefined : -1}>
        {label}
      </ButtonLink>
    </div>
  )
}

export function Section({ id, title, eyebrow, children, lead, className }: { id: string; title: ReactNode; eyebrow?: ReactNode; lead?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={[styles.section, className].filter(Boolean).join(' ')} aria-labelledby={`${id}-otsikko`} id={id}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 id={`${id}-otsikko`} className={styles.sectionTitle}>
        {title}
      </h2>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </section>
  )
}

export function ProcessSteps({ steps }: { steps: ReadonlyArray<readonly [string, string]> }) {
  return (
    <ol className={styles.process}>
      {steps.map(([title, text], i) => (
        <li key={title}>
          <span className={styles.processNum} aria-hidden="true">
            {i + 1}
          </span>
          <span className={styles.processTitle}>{title}</span>
          <span className={styles.processText}>{text}</span>
        </li>
      ))}
    </ol>
  )
}

export function FinalCta({ href, label, note }: { href: string; label: string; note?: string }) {
  return (
    <div className={styles.finalCta}>
      {note && <p className="muted">{note}</p>}
      <ButtonLink to={href} arrow>
        {label}
      </ButtonLink>
    </div>
  )
}
