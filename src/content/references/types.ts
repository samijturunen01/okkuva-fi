/**
 * Referenssien tietomalli (REFERENCE_SYSTEM.md §2, TP-15). Rehellisyys rakenteessa: tyyppi,
 * oikeudet ja tulokset ovat skeemassa, ja build estää harhaanjohtavan tai oikeuksiltaan
 * vahvistamattoman julkaisun (check-references, R1–R10).
 */
export type ReferenceCategory = 'kaupallinen-yhteistyo' | 'ugc' | 'videotuotanto' | 'verkkosivut' | 'yllapito' | 'kunnon-boosti'

export type ReferenceType = 'client-project' | 'own-content'
export type PublicationStatus = 'draft' | 'ready' | 'published' | 'archived'
export type RightsStatus = 'unverified' | 'requested' | 'verified' | 'denied'

export interface VideoAsset {
  /** media/<key>/ */
  key: string
  durationSec: number
  aspect: '9:16' | '16:9' | '1:1'
  hasSpeech: boolean
  /** muted = musiikkioikeudet puuttuvat, ääni poistettu. */
  audio: 'original' | 'muted'
  /** unverified = tekstityksen tilaa ei ole vielä tarkistettu (G-N5) – estää tuotantojulkaisun. */
  captions: 'vtt' | 'burned-in' | 'not-needed' | 'unverified'
  /** Tekstivastine (WCAG 1.2.3 / 1.2.5). */
  transcript?: string
}

export interface ReferenceImage {
  key: string
  alt: string
  role: 'screenshot-desktop' | 'screenshot-mobile' | 'photo'
  capturedAt?: string
}

export interface Reference {
  id: string
  title: string
  client: { name: string; url?: string } | null
  /** 1–2 lausetta, ≤ 220 merkkiä, ei keksittyjä väitteitä. */
  description: string
  type: ReferenceType
  categories: ReferenceCategory[]
  /** Saa näkyä työnäytteenä näiden palveluiden kohdalla (merkinnällä "Työnäyte"). */
  illustrates?: Array<'ugc' | 'kaupallinen-yhteistyo'>
  /** Formaatin kuvaus, ei palveluväite: "Kohde-esittely", "Yrityshaastattelu". */
  formatLabel?: string
  media: { images?: ReferenceImage[]; video?: VideoAsset }
  links?: Array<{ label: string; url: string; kind: 'website' | 'instagram' | 'facebook' | 'tiktok' }>
  order: number
  status: PublicationStatus
  rights: {
    status: RightsStatus
    scope: string
    verifiedAt?: string
    verifiedBy?: string
    /** Sisäinen viite – ei renderöidä. */
    evidence?: string
    peopleConsent?: boolean
    musicCleared?: boolean
  }
  results?: Array<{ label: string; value: string; source: string; measuredAt: string; verified: true }>
  testimonial?: { quote: string; author: string; role?: string; source: string; verifiedAt: string }
  /** Ei renderöidä. */
  internalNotes?: string
}

export interface CategoryInfo {
  id: ReferenceCategory
  title: string
  brand: 'okkuva' | 'hades' | 'boost'
  allowedTypes: readonly ReferenceType[]
  order: number
}
