import type { ReactNode } from 'react'
import type { ReferenceGroup } from '../../content/references/filters'
import { SiteReferenceCard } from './SiteReferenceCard'
import { VideoCard } from './VideoCard'
import styles from './References.module.css'

/**
 * Referenssit kategorioittain (R-P1.3, R-X10): tyhjät kategoriat piilotetaan; jos mitään ei ole,
 * koko osio piilotetaan (ei tyhjää otsikkoa).
 */
export function ReferenceShowcase({
  groups,
  heading,
  intro,
  id = 'referenssit',
  context = null,
  surface,
}: {
  groups: ReferenceGroup[]
  heading: ReactNode
  intro?: ReactNode
  id?: string
  context?: 'ugc' | 'kaupallinen-yhteistyo' | null
  surface?: 'okkuva' | 'hades' | 'duo'
}) {
  if (!groups.length) return null
  return (
    <section className={styles.showcase} aria-labelledby={`${id}-otsikko`} id={id} data-surface={surface}>
      <div className={styles.showcaseHead}>
        <h2 id={`${id}-otsikko`}>{heading}</h2>
        {intro && <p className="lead">{intro}</p>}
      </div>
      {groups.map((group) => (
        <div key={group.category} className={styles.group} data-category={group.category}>
          <h3 className={styles.groupTitle}>{group.title}</h3>
          <ul className={styles.row} role="list" aria-label={group.title}>
            {group.references.map((ref) => (
              <li key={ref.id} className={ref.media.video ? styles.videoItem : styles.siteItem}>
                {ref.media.video ? <VideoCard reference={ref} context={context} /> : <SiteReferenceCard reference={ref} />}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
