/**
 * Vain yksi esikatselu ja yksi video kerrallaan (REFERENCE_SYSTEM.md §7.3–§7.4, O2-malli).
 * Moduulitason tila + tilaajat (useSyncExternalStore).
 */
let active: string | null = null
const listeners = new Set<() => void>()

export const previewStore = {
  get: () => active,
  set(id: string | null) {
    if (active === id) return
    active = id
    listeners.forEach((l) => l())
  },
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
}

interface NetworkInformationLike {
  saveData?: boolean
  effectiveType?: string
}

/** Esikatselun ehdot: ei reduced motionia, ei Save-Dataa, ei hidasta yhteyttä, sivu näkyvissä. */
export function previewAllowed(): boolean {
  if (typeof window === 'undefined') return false
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection
  if (conn?.saveData) return false
  if (conn?.effectiveType && /(^|-)(2g|3g)$/.test(conn.effectiveType)) return false
  return document.visibilityState === 'visible'
}

export function prefersLightVideo(): boolean {
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection
  return Boolean(conn?.saveData) || window.innerWidth < 600
}
