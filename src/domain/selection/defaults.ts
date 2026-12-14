import type { Selection } from './types'

/**
 * Oletusvalinta: ei yhtään maksullista palvelua (R-G13). Ainoa oletus on 0 €/kk korttimaksu,
 * joka hinnoitellaan vain, jos verkkokauppa valitaan (OP-14, TP-28).
 */
export function defaultSelection(): Selection {
  return {
    website: { type: null, booking: false, shop: false, extraLanguages: 0, analytics: false },
    payments: { card: true, bank: false },
    care: false,
    ugc: { videos: 0, danielCount: 0, adRightsCount: 0 },
    collab: { interview: { selected: false, rights: false }, destination: { selected: false, rights: false } },
  }
}

export const DEFAULT_SELECTION: Readonly<Selection> = defaultSelection()

/** Syvä kopio (valinta on pieni, rakenteeltaan kiinteä objekti). */
export function cloneSelection(s: Selection): Selection {
  return {
    website: { ...s.website },
    payments: { ...s.payments },
    care: s.care,
    ugc: { ...s.ugc },
    collab: { interview: { ...s.collab.interview }, destination: { ...s.collab.destination } },
  }
}

/** Rakenteellinen yhtäsuuruus JSON-tyyppisille arvoille (V-08, testit). */
export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const ka = Object.keys(a)
  const kb = Object.keys(b)
  if (ka.length !== kb.length) return false
  return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
}
