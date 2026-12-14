import type { PageProps } from '../../app/pages'
import { home } from '../../content/copy/home'
import { REFERENCES } from '../../content/references/references'
import { byCategory, visible } from '../../content/references/filters'
import { SITE_MODE } from '../../core/runtime'
import { ReferenceShowcase } from '../references/ReferenceShowcase'
import { PathPortals } from './PathPortals'
import styles from './Home.module.css'

/**
 * Vaihe 1 – etusivu (wireframe 01, UX_FLOW.md §2): yhteismerkki (yläreuna), yksi H1, ohjeviiva,
 * kolme palvelukokonaisuutta allekkain ja vasta niiden jälkeen referenssit. Ei navigaatiota,
 * ei hero-osiota, ei muita sisältöosioita.
 */
export default function HomePage({ route }: PageProps) {
  const groups = byCategory(visible(REFERENCES, SITE_MODE))
  return (
    <div className={`container ${styles.home}`} data-route={route.id}>
      <header className={styles.intro}>
        <h1 className={styles.h1}>{home.title}</h1>
        <p className={`lead ${styles.lead}`}>{home.lead}</p>
        <ol className={styles.guide} aria-label="Näin se toimii">
          {home.guide.map((step, i) => (
            <li key={step}>
              <span aria-hidden="true">{i + 1}</span> {step}
            </li>
          ))}
        </ol>
      </header>
      <PathPortals />
      <ReferenceShowcase groups={groups} heading={home.references.heading} intro={home.references.intro} />
    </div>
  )
}
