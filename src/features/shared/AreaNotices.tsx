import type { Dispatch } from 'react'
import type { Action, UiNotice } from '../../state/reducer'
import { Notice } from '../../ui/Notice'
import { noticeArea, noticeText, type NoticeArea } from './notices'
import styles from './Shared.module.css'

/** Tilan ilmoitukset oikeassa kohdassa (valinnan vieressä); Notice-komponentti on aina ikoni + teksti. */
export function AreaNotices({ notices, area, dispatch }: { notices: UiNotice[]; area: NoticeArea; dispatch: Dispatch<Action> }) {
  const mine = notices.filter((n) => noticeArea(n.notice) === area)
  if (!mine.length) return null
  return (
    <div className={styles.notices} role="status">
      {mine.map((n) => (
        <Notice
          key={n.id}
          tone={n.notice.code === 'CATALOG_UPDATED' || n.notice.code === 'LINK_INVALID' || n.notice.code === 'RESTORE_FAILED' || n.notice.code === 'SLOT_EXPIRED' ? 'warning' : 'info'}
          actions={
            <button type="button" className={styles.dismiss} onClick={() => dispatch({ type: 'dismissNotice', id: n.id })}>
              Sulje ilmoitus
            </button>
          }
        >
          {noticeText(n.notice)}
        </Notice>
      ))}
    </div>
  )
}
