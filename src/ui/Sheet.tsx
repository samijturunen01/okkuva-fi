import { useEffect, useRef, type ReactNode } from 'react'
import { Icon } from './Icon'
import styles from './Sheet.module.css'

/**
 * Bottom sheet / modaalidialogi (§6.5): natiivi <dialog showModal> → fokus ansassa, Esc sulkee.
 * Lisäksi sulje-painike, taustan napautus ja pyyhkäisy alas. Fokus palaa avaajaan.
 */
export function Sheet({
  open,
  onClose,
  title,
  children,
  variant = 'sheet',
  labelledBy,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  variant?: 'sheet' | 'dialog'
  labelledBy?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const opener = useRef<Element | null>(null)
  const startY = useRef<number | null>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      opener.current = document.activeElement
      dialog.showModal()
      document.documentElement.classList.add('sheet-open')
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const onDialogClose = () => {
      document.documentElement.classList.remove('sheet-open')
      const el = opener.current as HTMLElement | null
      if (el && typeof el.focus === 'function') el.focus({ preventScroll: true })
      onClose()
    }
    dialog.addEventListener('close', onDialogClose)
    return () => dialog.removeEventListener('close', onDialogClose)
  }, [onClose])

  const headingId = labelledBy ?? 'sheet-otsikko'
  return (
    <dialog
      ref={ref}
      className={`${styles.dialog} ${variant === 'sheet' ? styles.sheet : styles.modal}`}
      aria-labelledby={headingId}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close()
      }}
    >
      <div
        className={styles.panel}
        onTouchStart={(e) => {
          startY.current = e.touches[0].clientY
        }}
        onTouchEnd={(e) => {
          const start = startY.current
          startY.current = null
          if (start !== null && e.changedTouches[0].clientY - start > 80 && (ref.current?.scrollTop ?? 0) <= 0) ref.current?.close()
        }}
      >
        {variant === 'sheet' && <span className={styles.handle} aria-hidden="true" />}
        <div className={styles.header}>
          <h2 className={styles.title} id={headingId}>
            {title}
          </h2>
          <button type="button" className={styles.close} onClick={() => ref.current?.close()} aria-label="Sulje">
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className={styles.body}>{open && children}</div>
      </div>
    </dialog>
  )
}
