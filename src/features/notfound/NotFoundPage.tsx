import { Link } from 'react-router'
import type { PageProps } from '../../app/pages'
import { notFoundCopy as t } from '../../content/copy/success'
import { ButtonLink } from '../../ui/Button'
import { Icon } from '../../ui/Icon'
import styles from './NotFound.module.css'

/** 404 (E2E-F19): linkit kolmeen palvelupolkuun. */
export default function NotFoundPage({ route }: PageProps) {
  return (
    <div className={`container ${styles.page}`} data-route={route.id}>
      <div className={styles.head}>
        <h1>{t.title}</h1>
        <p className="lead">{t.lead}</p>
        <ul className={styles.links}>
          {t.links.map(([to, label]) => (
            <li key={to}>
              <Link to={to} className={styles.link}>
                {label} <Icon name="arrow-right" size={18} />
              </Link>
            </li>
          ))}
        </ul>
        <div>
          <ButtonLink to="/" variant="secondary">
            {t.home}
          </ButtonLink>
        </div>
      </div>
    </div>
  )
}
