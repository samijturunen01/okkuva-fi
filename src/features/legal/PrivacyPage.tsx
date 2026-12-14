import type { PageProps } from '../../app/pages'
import { OPEN_MARK, privacySections } from '../../content/copy/privacy'
import { TURNSTILE_SITE_KEY, isPreview, site } from '../../core/runtime'
import { Notice } from '../../ui/Notice'
import styles from './Privacy.module.css'

/** Tietosuojaseloste (S25-malli): generoidaan asetuksista ja buildin integraatioista. */
export default function PrivacyPage({ route }: PageProps) {
  const sections = privacySections({ site, turnstile: Boolean(TURNSTILE_SITE_KEY) || isPreview, analytics: site.analytics.provider !== 'none' })
  const open = sections.some((s) => [...(s.paragraphs ?? []), ...(s.items ?? [])].some((p) => p.startsWith(OPEN_MARK)))
  return (
    <div className={`container ${styles.page}`} data-route={route.id}>
      <article className="prose">
        <h1>Tietosuojaseloste</h1>
        <p className="lead">Miten käsittelemme okkuva.fi-sivuston palaveripyyntöjen ja yhteydenottojen tietoja.</p>
        {open && <Notice tone="warning">Luonnos: hakasulkeissa merkityt kohdat vahvistetaan ennen sivuston julkaisua.</Notice>}
        {sections.map((s) => (
          <section key={s.title}>
            <h2>{s.title}</h2>
            {s.paragraphs?.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {s.items && (
              <ul>
                {s.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </article>
    </div>
  )
}
