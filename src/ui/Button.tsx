import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import styles from './Button.module.css'
import { Icon } from './Icon'
import { Spinner } from './Spinner'

export type ButtonVariant = 'primary' | 'secondary' | 'text'

interface CommonProps {
  variant?: ButtonVariant
  size?: 'default' | 'small'
  block?: boolean
  /** Nuoli oikealla (ensisijaiset toiminnot). */
  arrow?: boolean
  className?: string
  children: ReactNode
}

export function buttonClass({ variant = 'primary', size = 'default', block = false, className }: Omit<CommonProps, 'children'>): string {
  return [styles.button, styles[variant], size === 'small' && styles.small, block && styles.block, className].filter(Boolean).join(' ')
}

function Content({ children, arrow }: { children: ReactNode; arrow?: boolean }) {
  return (
    <>
      <span>{children}</span>
      {arrow && <Icon name="arrow-right" size={18} className={styles.arrow} />}
    </>
  )
}

/** Painike (DESIGN_SYSTEM.md §6.1). Lataustila: spinneri + teksti, leveys ei muutu, aria-busy. */
export function Button({
  variant,
  size,
  block,
  arrow,
  className,
  children,
  loading = false,
  loadingLabel,
  type = 'button',
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean; loadingLabel?: string }) {
  return (
    <button type={type} className={buttonClass({ variant, size, block, className })} aria-busy={loading || undefined} {...rest}>
      {loading ? (
        <>
          <span className={styles.hidden} aria-hidden="true">
            <Content arrow={arrow}>{children}</Content>
          </span>
          <span className={styles.spinner}>
            <Spinner size={18} />
            <span>{loadingLabel ?? children}</span>
          </span>
        </>
      ) : (
        <Content arrow={arrow}>{children}</Content>
      )}
    </button>
  )
}

/** Linkki painikkeen näköisenä (navigointi on aina <a href>, SEO_ANALYTICS.md §6). */
export function ButtonLink({ variant, size, block, arrow, className, children, ...rest }: CommonProps & LinkProps) {
  return (
    <Link className={buttonClass({ variant, size, block, className })} {...rest}>
      <Content arrow={arrow}>{children}</Content>
    </Link>
  )
}
