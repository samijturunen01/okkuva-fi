/**
 * Valintatila – yksi objekti kaikille poluille (PRICING_ENGINE.md §3, STATE_MANAGEMENT.md §2, TP-09).
 */
import type { PathId, UgcVideoCount } from '../catalog/types'

export type WebsiteType = 'one-page' | 'multi-page'
export type CollabType = 'interview' | 'destination'
export type AddonKey = 'booking' | 'shop' | 'analytics'
export type PaymentKey = 'card' | 'bank'

export interface CollabChoice {
  selected: boolean
  rights: boolean
}

export interface Selection {
  website: { type: WebsiteType | null; booking: boolean; shop: boolean; extraLanguages: number; analytics: boolean }
  /** Oletus { card: true, bank: false } – korttimaksu 0 €/kk (OP-14). Hinnoitellaan vain verkkokaupan kanssa. */
  payments: { card: boolean; bank: boolean }
  /** Ylläpito valittu; taso (30/70 €/kk) johdetaan verkkokaupasta (N-05). */
  care: boolean
  ugc: { videos: UgcVideoCount; danielCount: number; adRightsCount: number }
  collab: { interview: CollabChoice; destination: CollabChoice }
}

export type { PathId }

export const COLLAB_TYPES: readonly CollabType[] = ['interview', 'destination']
export const UGC_VIDEO_COUNTS: readonly UgcVideoCount[] = [0, 1, 3, 5]
