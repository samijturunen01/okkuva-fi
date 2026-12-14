import { useId } from 'react'
import styles from './Brand.module.css'

const base = import.meta.env.BASE_URL

/**
 * Okkuvan logo (lasit + sanamerkki). Väliaikaisesti rasteri (G-A1) – aina vaalealla pinnalla
 * (DESIGN_SYSTEM.md §9): tummalla taustalla logo saa kermanvärisen alustan.
 */
export function OkkuvaLogo({ width = 96, alt = 'Okkuva', className, eager = false }: { width?: number; alt?: string; className?: string; eager?: boolean }) {
  const height = Math.round((width * 775) / 1250)
  return (
    <img
      className={[styles.okkuva, className].filter(Boolean).join(' ')}
      src={`${base}brand/okkuva-logo-320.webp`}
      srcSet={`${base}brand/okkuva-logo-160.webp 160w, ${base}brand/okkuva-logo-320.webp 320w, ${base}brand/okkuva-logo-480.webp 480w`}
      sizes={`${width}px`}
      width={width}
      height={height}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}

/** Hades Designin merkki: fasetoitu obsidiaanikuusikulmio, ember-valaistu H (vektori, toimii molemmilla pinnoilla). */
export function HadesMark({ size = 32, className, title }: { size?: number; className?: string; title?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 32 32" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} focusable="false">
      <defs>
        <linearGradient id={`${id}b`} x1="8" y1="2" x2="24" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2b2537" />
          <stop offset=".55" stopColor="#121018" />
          <stop offset="1" stopColor="#1c1214" />
        </linearGradient>
        <linearGradient id={`${id}r`} x1="16" y1="1" x2="16" y2="31" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#c7b6ff" />
          <stop offset=".5" stopColor="#5b4a86" />
          <stop offset="1" stopColor="#ff8a4c" />
        </linearGradient>
        <linearGradient id={`${id}e`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff6a2b" />
          <stop offset="1" stopColor="#ffc07a" />
        </linearGradient>
      </defs>
      <path d="M16 1.5 28.5 8.75v14.5L16 30.5 3.5 23.25V8.75Z" fill={`url(#${id}b)`} stroke={`url(#${id}r)`} strokeWidth="1" />
      <path d="M16 1.5 3.5 8.75 16 16Z" fill="#fff" fillOpacity=".07" />
      <path d="M16 16 28.5 23.25 16 30.5Z" fill="#ff7a3d" fillOpacity=".1" />
      <path d="M9.6 9.4 13 8.4v15.2l-3.4-1Z" fill="#ece8f2" />
      <path d="M22.4 9.4 19 8.4v15.2l3.4-1Z" fill="#ece8f2" />
      <rect x="13" y="14.3" width="6" height="3.4" fill={`url(#${id}e)`} />
    </svg>
  )
}

/** Hades Design -lockup: merkki + sanamerkki Hanken Groteskilla. */
export function HadesLockup({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <span className={[styles.hades, className].filter(Boolean).join(' ')}>
      <HadesMark size={size} />
      <span className={styles.wordmark}>Hades Design</span>
    </span>
  )
}

/**
 * Yhteismerkki "[Okkuva] × [Hades] HADES DESIGN" (§9). Okkuva-logo on aina vaalealla alustalla,
 * myös Hades-teeman sivuilla.
 */
export function JointMark({ compact = false, label = 'Okkuva × Hades Design' }: { compact?: boolean; label?: string }) {
  return (
    <span className={[styles.joint, compact && styles.compact].filter(Boolean).join(' ')} role="img" aria-label={label}>
      <span className={styles.okkuvaChip} aria-hidden="true">
        <OkkuvaLogo width={compact ? 58 : 72} alt="" eager />
      </span>
      <span className={styles.times} aria-hidden="true">
        ×
      </span>
      <span className={styles.hades} aria-hidden="true">
        <HadesMark size={compact ? 26 : 30} />
        <span className={styles.wordmark}>Hades Design</span>
      </span>
    </span>
  )
}
