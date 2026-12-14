/**
 * Testien valintarakentaja (ei tuotantokoodia; vain *.test.ts tuo tämän).
 */
import { defaultSelection } from './selection/defaults'
import type { Selection } from './selection/types'

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] }

export function sel(patch: DeepPartial<Selection> = {}): Selection {
  const s = defaultSelection()
  return {
    website: { ...s.website, ...patch.website },
    payments: { ...s.payments, ...patch.payments },
    care: patch.care ?? s.care,
    ugc: { ...s.ugc, ...patch.ugc } as Selection['ugc'],
    collab: {
      interview: { ...s.collab.interview, ...patch.collab?.interview },
      destination: { ...s.collab.destination, ...patch.collab?.destination },
    },
  }
}

/** Euroina senteistä: 750 → 75000. */
export const eur = (n: number) => n * 100

/** Deterministinen pseudosatunnaisgeneraattori (mulberry32) generoituihin testeihin. */
export function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Arpoo kelvollisen, normalisoidun valinnan (videomäärät ja oikeudet sääntöjen mukaan). */
export function randomSelection(next: () => number): Selection {
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(next() * arr.length)]
  const bool = () => next() < 0.5
  const videos = pick([0, 1, 3, 5] as const)
  const interview = bool()
  const destination = bool()
  return {
    website: {
      type: pick([null, 'one-page', 'multi-page'] as const),
      booking: bool(),
      shop: bool(),
      extraLanguages: Math.floor(next() * 11),
      analytics: bool(),
    },
    payments: { card: bool(), bank: bool() },
    care: bool(),
    ugc: { videos, danielCount: Math.floor(next() * (videos + 1)), adRightsCount: Math.floor(next() * (videos + 1)) },
    collab: {
      interview: { selected: interview, rights: interview && bool() },
      destination: { selected: destination, rights: destination && bool() },
    },
  }
}
