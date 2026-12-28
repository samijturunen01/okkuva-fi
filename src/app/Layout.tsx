import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { site } from '../../site.config'
import { Main } from '../core/a11y/landmarks'
import { PageViewTracker } from '../core/analytics/PageViewTracker'
import type { AppRouteDef } from '../core/routing/registry'
import { isPreview } from '../core/runtime'
import { CONFIGURE_PATHS, HAS_INTRO, PATH_NAMES, PATH_SLUGS, STEP_LABELS, footer } from '../content/copy/common'
import { JointMark } from '../ui/Brand'
import { ProgressSteps, type ProgressStep } from '../ui/ProgressSteps'
import styles from './Layout.module.css'

/**
 * Etenemispalkin vaiheet reitin perusteella (TP-30): palkki vaiheissa 2–4 ja kiitossivulla.
 * Okkuvalla ja Hadesilla ei ole esittelyvaihetta (OP-32) → vaiheet Palvelu · Kokoa · Varaa.
 */
export function stepsFor(route: AppRouteDef, receiptPath?: keyof typeof PATH_SLUGS): ProgressStep[] | null {
  const success = route.id === 'success'
  if (!success && (!route.pathId || !route.step || route.step < 2)) return null
  const pathId = route.pathId ?? receiptPath
  const current = success ? 5 : (route.step as number)
  const slug = pathId ? PATH_SLUGS[pathId] : '/'
  const targets = ['/', slug, pathId ? CONFIGURE_PATHS[pathId] : '/', `${slug}/yhteenveto`]
  return STEP_LABELS.flatMap((label, i) => {
    const n = i + 1
    if (n === 2 && pathId && !HAS_INTRO[pathId]) return []
    const status = n < current ? 'done' : n === current ? 'current' : 'upcoming'
    return {
      label,
      status,
      // Kiitossivulla vaiheet ovat valmiita mutta eivät enää linkkejä (ei uusia valintoja tässä näkymässä).
      to: status === 'done' && !success ? targets[i] : undefined,
      detail: n === 1 && pathId ? `${PATH_NAMES[pathId]}${success ? '' : ' – vaihda'}` : undefined,
    }
  })
}

function SiteHeader({ route }: { route: AppRouteDef }) {
  const isHome = route.path === '/'
  const steps = stepsFor(route)
  return (
    <header className={styles.header}>
      <div className={`container ${styles.headerInner}`}>
        {isHome ? (
          <span className={styles.brand}>
            <JointMark />
          </span>
        ) : (
          <Link to="/" className={styles.brand} aria-label="Okkuva × Hades Design – etusivu">
            <JointMark compact />
          </Link>
        )}
        {steps && (
          <div className={styles.progress}>
            <ProgressSteps steps={steps} />
          </div>
        )}
      </div>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.footerInner}`}>
        <p className={styles.companies}>
          <span>
            {footer.okkuva.name} · Y-tunnus {footer.okkuva.businessId} · <a href={`mailto:${footer.okkuva.email}`}>{footer.okkuva.email}</a>
          </span>
          <span>
            {footer.hades.name} · Y-tunnus {footer.hades.businessId} ·{' '}
            <a href={footer.hades.url} rel="noopener">
              {footer.hades.urlLabel}
            </a>
          </span>
        </p>
        <p className={styles.links}>
          <Link to="/tietosuojaseloste">{footer.privacy}</Link>
          <span aria-hidden="true">·</span>
          <span>
            <Link to="/yhteydenotto">{footer.contact}</Link> <span className={styles.hint}>({footer.contactHint})</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>{footer.vatNote}</span>
        </p>
        {isPreview && <p className={styles.preview}>{footer.previewBadge}</p>}
        <p className="sr-only">{site.name}</p>
      </div>
    </footer>
  )
}

/** Sivupohja: yläreuna (yhteismerkki + etenemispalkki), yksi <main>, minimalistinen footer. */
export function Layout({ route, children }: { route: AppRouteDef; children: ReactNode }) {
  const { pathname } = useLocation()
  return (
    <div className={styles.shell}>
      <PageViewTracker route={route} />
      <SiteHeader route={route} />
      <Main className={styles.main} key={pathname}>
        {children}
      </Main>
      <SiteFooter />
    </div>
  )
}
