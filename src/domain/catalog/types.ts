/**
 * Hinnaston tyypit (PRICING_ENGINE.md §2). Puhdasta TypeScriptiä – jaetaan Apps Scriptin kanssa.
 */

export type PathId = 'okkuva' | 'hades' | 'boost'

export type CatalogItemId =
  | 'site-one-page'
  | 'site-multi-page'
  | 'addon-booking'
  | 'addon-shop'
  | 'addon-language'
  | 'addon-analytics'
  | 'pay-card'
  | 'pay-bank'
  | 'care-site'
  | 'care-shop'
  | 'ugc-pack-1'
  | 'ugc-pack-3'
  | 'ugc-pack-5'
  | 'ugc-daniel'
  | 'ugc-ad-rights'
  | 'collab-interview'
  | 'collab-destination'
  | 'collab-rights'

export type ItemGroup = 'website' | 'payments' | 'care' | 'ugc' | 'collab'
export type ItemKind = 'one-time' | 'monthly'

export interface CatalogItem {
  /** Nimi käyttöliittymässä, sähköposteissa ja erittelyssä. */
  label: string
  group: ItemGroup
  kind: ItemKind
  /** Yksikköhinta senteissä, ilman arvonlisäveroa (R-G7, TP-06). */
  unitCents: number
  /** Yksikön nimi (esitys). */
  unit: 'kpl' | 'lisäkieli' | 'kk' | 'paketti' | 'video'
  /** Kuuluu Kunnon boosti -alennuksen piiriin (OP-26, R-BU3/R-BU4). */
  discountable: boolean
}

export type UgcVideoCount = 0 | 1 | 3 | 5

export interface PerformanceTier {
  /** Näyttökertojen alaraja (IG + FB, orgaaniset, 7 pv), mukaan lukien. */
  minViews: number
  /** Lisälaskutus per video senteissä. */
  feeCents: number
}

export interface Catalog {
  version: string
  currency: 'EUR'
  pricesExcludeVat: true
  items: Readonly<Record<CatalogItemId, CatalogItem>>
  ugcPackages: Readonly<Record<1 | 3 | 5, CatalogItemId>>
  /** Yhden UGC-videon hinta (säästön laskentaan, R-O13). */
  ugcSingleVideoCents: number
  limits: { extraLanguagesMax: number }
  collabPerformanceTiers: readonly PerformanceTier[]
  bundle: { id: 'boost'; label: string; discountBp: number }
  meetingMinutes: Readonly<Record<PathId, 30 | 60 | 90>>
}
