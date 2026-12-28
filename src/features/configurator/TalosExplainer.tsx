import { CATALOG } from '../../domain/catalog/catalog'
import { formatEuros } from '../../domain/pricing/money'
import { talos as t } from '../../content/copy/hades'
import { Icon } from '../../ui/Icon'
import styles from './Talos.module.css'

/**
 * TALOS-havainnollistus (DESIGN_SYSTEM.md §6.14, OP-31, TP-38): lukittu pääviesti, kolme vaihetta
 * järjestettynä listana (julkaisu → tunnistus → aukioloaikaosio päivittyy), ENNEN | NYT taulukkona
 * (ei pelkkä väri, WCAG 1.4.1), mitä voi päivittyä, hyödyt ja "sisältyy ylläpitoon". Staattinen
 * lopputila – rakenne valmis myöhempää animaatiota varten. Ei upotusvertailua.
 * Näytetään kokoamissivun ylläpito-osion "Lisätietoja"-dialogissa (OP-32); dialogin otsikko korvaa
 * yläotsikon (inDialog).
 */
/** Aikavälit ("9–18", "ma–pe") eivät katkea viivan kohdalta (ei rivin loppuun jäävää viivaa, OP-36). */
function keepRanges(text: string) {
  return text.split(/(\S+–\S+)/).map((part, i) => (i % 2 ? <span key={i} className={styles.nowrap}>{part}</span> : part))
}

export function TalosExplainer({ inDialog = false }: { inDialog?: boolean }) {
  const care = `${t.careLine}: ${formatEuros(CATALOG.items['care-site'].unitCents)}/kk + alv, verkkokaupan kanssa ${formatEuros(CATALOG.items['care-shop'].unitCents)}/kk + alv.`
  return (
    <section className={styles.talos} aria-labelledby="talos-otsikko" id="automaattiset-paivitykset" data-in-dialog={inDialog || undefined}>
      {!inDialog && <p className={styles.eyebrow}>{t.eyebrow}</p>}
      <h2 id="talos-otsikko" className={styles.heading}>
        {t.headingFirst} <em>{t.headingSecond}</em>
      </h2>
      <p className={styles.lead}>{t.lead}</p>
      <ol className={styles.steps}>
        <li className={styles.step}>
          <h3 className={styles.stepTitle}>
            <span className={styles.num} aria-hidden="true">
              1
            </span>
            <span>
              <span className="sr-only">Vaihe 1: </span>
              {t.steps.post.title}
            </span>
          </h3>
          <figure className={styles.post}>
            <figcaption className={styles.who}>
              <i aria-hidden="true" />
              <span>
                <strong>{t.steps.post.author}</strong>
                <small>{t.steps.post.meta}</small>
              </span>
            </figcaption>
            <blockquote className={styles.postText}>{keepRanges(t.steps.post.text)}</blockquote>
          </figure>
          <p className={styles.note}>{t.steps.post.note}</p>
        </li>
        <li className={styles.step}>
          <h3 className={styles.stepTitle}>
            <span className={styles.num} aria-hidden="true">
              2
            </span>
            <span>
              <span className="sr-only">Vaihe 2: </span>
              {t.steps.detect.title}
            </span>
          </h3>
          <div className={styles.facts}>
            <span className={styles.target}>{t.steps.detect.target}</span>
            <ul className={styles.factList}>
              {t.hours.map((h) => (
                <li key={h.day}>
                  <span className={styles.day}>{h.day}</span>
                  <span className="tnum">{h.now}</span>
                  <span className={h.changed ? styles.tagChanged : styles.tag}>{h.changed ? t.changedLabel : t.unchangedLabel}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className={styles.note}>{t.steps.detect.note}</p>
        </li>
        <li className={`${styles.step} ${styles.result}`}>
          <h3 className={styles.stepTitle}>
            <span className={styles.num} aria-hidden="true">
              3
            </span>
            <span>
              <span className="sr-only">Vaihe 3: </span>
              {t.steps.site.title}
            </span>
          </h3>
          <div className={styles.site}>
            <p className={styles.siteBar}>{t.steps.site.frame}</p>
            <div className={styles.siteBody}>
              <p className={styles.siteHeading}>{t.steps.site.heading}</p>
              <table className={styles.hours}>
                <caption className="sr-only">Aukioloajat ennen ja nyt</caption>
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="sr-only">Päivä</span>
                    </th>
                    <th scope="col">{t.steps.site.before}</th>
                    <th scope="col" className={styles.nowHead}>
                      {t.steps.site.now}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {t.hours.map((h) => (
                    <tr key={h.day} data-changed={h.changed || undefined}>
                      <th scope="row">{h.day}</th>
                      <td className={styles.old}>
                        <span>{h.before}</span>
                      </td>
                      <td className={styles.new}>
                        {h.now}
                        {h.changed && <span className="sr-only"> (muuttunut)</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className={styles.updated}>
                <Icon name="check" size={14} /> {t.steps.site.updated}
              </p>
            </div>
          </div>
        </li>
      </ol>
      <div className={styles.scope}>
        <h3 className={styles.subTitle}>{t.scopeTitle}</h3>
        <ul className={styles.chips}>
          {t.scope.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <p className={styles.scopeNote}>{t.scopeNote}</p>
      </div>
      <h3 className={styles.subTitle}>{t.benefitsTitle}</h3>
      <ul className={styles.benefits}>
        {t.benefits.map((b) => (
          <li key={b}>
            <Icon name="check" size={18} /> {b}
          </li>
        ))}
      </ul>
      <p className={styles.care}>{care}</p>
    </section>
  )
}
