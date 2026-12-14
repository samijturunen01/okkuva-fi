/**
 * Kaupallisen yhteistyön näyttöpohjainen lisälaskutus (R-O3, R-O4, PRICING_ENGINE.md §7).
 * Vain esimerkkilaskuria ja erittelyä varten – ei koskaan summata kertaluonteiseen hintaan.
 */
import { CATALOG } from '../catalog/catalog'
import type { Catalog, PerformanceTier } from '../catalog/types'

export interface TierRange extends PerformanceTier {
  index: number
  /** Yläraja mukaan lukien, null = ei ylärajaa. */
  maxViews: number | null
}

export function tierRanges(catalog: Catalog = CATALOG): TierRange[] {
  const tiers = catalog.collabPerformanceTiers
  return tiers.map((t, index) => ({ ...t, index, maxViews: index < tiers.length - 1 ? tiers[index + 1].minViews - 1 : null }))
}

export type PerformanceFeeResult = { ok: true; tier: TierRange; feeCents: number } | { ok: false; code: 'INVALID_VIEWS' }

/** performanceFee(25 000) → taso 20 000–49 999, 10 000 snt. Virheellinen syöte → INVALID_VIEWS. */
export function performanceFee(views: unknown, catalog: Catalog = CATALOG): PerformanceFeeResult {
  if (typeof views !== 'number' || !Number.isInteger(views) || views < 0) return { ok: false, code: 'INVALID_VIEWS' }
  const ranges = tierRanges(catalog)
  const tier = [...ranges].reverse().find((t) => views >= t.minViews)!
  return { ok: true, tier, feeCents: tier.feeCents }
}

/** Suurin mahdollinen lisälaskutus per video. */
export function maxPerformanceFee(catalog: Catalog = CATALOG): number {
  return Math.max(...catalog.collabPerformanceTiers.map((t) => t.feeCents))
}
