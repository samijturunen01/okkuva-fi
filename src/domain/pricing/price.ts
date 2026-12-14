/**
 * Hinnoittelumoottori – puhdas funktio price(selection, path, catalog) → PriceBreakdown
 * (PRICING_ENGINE.md §5, §8). Ei Reactia, ei selain-API:a, ei aikaa, ei satunnaisuutta.
 *
 * Laskentajärjestys: (1) rivisummat → (2) alennuskelpoisten kertaluonteisten summa → (3) yksi
 * alennus koko summasta → (4) kertaluonteinen loppusumma → (5) kuukausimaksut erikseen ilman
 * alennusta → (6) ehdollinen lisälaskutus erikseen ilman alennusta.
 */
import { CATALOG } from '../catalog/catalog'
import type { Catalog, CatalogItemId, PathId, PerformanceTier } from '../catalog/types'
import { pathHasOkkuva, pathHasWebsite, project } from '../selection/project'
import type { CollabType, Selection } from '../selection/types'
import { bundleStatus, type BundleStatus } from '../selection/validate'
import { roundHalfUp } from './money'
import { maxPerformanceFee } from './performanceFee'

export type LineGroup = 'website' | 'okkuva' | 'monthly'

export interface PriceLine {
  /** Esim. 'ugc-daniel', 'collab-rights:interview'. */
  id: string
  itemId: CatalogItemId
  label: string
  group: LineGroup
  kind: 'one-time' | 'monthly'
  quantity: number
  unitCents: number
  totalCents: number
  discountable: boolean
}

export type PriceNote = 'HOSTING_SEPARATE' | 'DOMAIN_CUSTOMER' | 'PAYMENT_FEES_SEPARATE' | 'NO_PAYMENT_METHOD'

export interface ContingentVideo {
  type: CollabType
  label: string
  tiers: readonly PerformanceTier[]
}

export interface PriceBreakdown {
  catalogVersion: string
  path: PathId
  oneTime: {
    lines: PriceLine[]
    subtotalCents: number
    discountableCents: number
    discount: { applied: boolean; rateBp: number; amountCents: number }
    totalCents: number
  }
  monthly: { lines: PriceLine[]; totalCents: number }
  contingent: { videos: ContingentVideo[]; maxTotalCents: number }
  notes: PriceNote[]
  bundle: BundleStatus
  meetingMinutes: 30 | 60 | 90
}

export const COLLAB_LABELS: Readonly<Record<CollabType, string>> = { interview: 'Yrityshaastattelu', destination: 'Kohde-esittely' }

/** "1 video" / "3 videota". */
export function videosLabel(n: number): string {
  return n === 1 ? '1 video' : `${n} videota`
}

/** "1 lisäkieli" / "2 lisäkieltä". */
export function languagesLabel(n: number): string {
  return n === 1 ? '1 lisäkieli' : `${n} lisäkieltä`
}

export function price(selection: Selection, path: PathId, catalog: Catalog = CATALOG): PriceBreakdown {
  const p = project(selection, path)
  const oneTimeLines: PriceLine[] = []
  const monthlyLines: PriceLine[] = []

  const line = (itemId: CatalogItemId, group: LineGroup, quantity: number, opts: { id?: string; label?: string } = {}) => {
    const item = catalog.items[itemId]
    const l: PriceLine = {
      id: opts.id ?? itemId,
      itemId,
      label: opts.label ?? item.label,
      group,
      kind: item.kind,
      quantity,
      unitCents: item.unitCents,
      totalCents: item.unitCents * quantity,
      discountable: item.discountable,
    }
    ;(item.kind === 'monthly' ? monthlyLines : oneTimeLines).push(l)
  }

  const website = pathHasWebsite(path)
  const okkuva = pathHasOkkuva(path)

  // 1. Kertaluonteiset rivit kiinteässä järjestyksessä.
  if (website) {
    const w = p.website
    if (w.type) line(w.type === 'one-page' ? 'site-one-page' : 'site-multi-page', 'website', 1)
    if (w.booking) line('addon-booking', 'website', 1)
    if (w.shop) line('addon-shop', 'website', 1)
    if (w.extraLanguages > 0) {
      line('addon-language', 'website', w.extraLanguages, { label: `${catalog.items['addon-language'].label} · ${languagesLabel(w.extraLanguages)}` })
    }
    if (w.analytics) line('addon-analytics', 'website', 1)
  }
  if (okkuva) {
    const u = p.ugc
    if (u.videos !== 0) line(catalog.ugcPackages[u.videos], 'okkuva', 1)
    if (u.danielCount > 0) line('ugc-daniel', 'okkuva', u.danielCount, { label: `Daniel esiintyy · ${videosLabel(u.danielCount)}` })
    if (u.adRightsCount > 0) line('ugc-ad-rights', 'okkuva', u.adRightsCount, { label: `Mainosoikeudet 6 kk · ${videosLabel(u.adRightsCount)}` })
    for (const t of ['interview', 'destination'] as const) {
      const c = p.collab[t]
      if (!c.selected) continue
      line(t === 'interview' ? 'collab-interview' : 'collab-destination', 'okkuva', 1)
      if (c.rights) line('collab-rights', 'okkuva', 1, { id: `collab-rights:${t}`, label: `${catalog.items['collab-rights'].label} · ${COLLAB_LABELS[t]}` })
    }
  }

  // 2. Kuukausirivit (ei koskaan alennusta).
  if (website) {
    if (p.care) line(p.website.shop ? 'care-shop' : 'care-site', 'monthly', 1)
    if (p.website.shop) {
      if (p.payments.card) line('pay-card', 'monthly', 1)
      if (p.payments.bank) line('pay-bank', 'monthly', 1)
    }
  }

  // 3. Summat.
  const sum = (lines: PriceLine[]) => lines.reduce((acc, l) => acc + l.totalCents, 0)
  const subtotalCents = sum(oneTimeLines)
  const discountableCents = sum(oneTimeLines.filter((l) => l.discountable))
  const bundle = bundleStatus(p)
  const applied = path === 'boost' && bundle.eligible
  const amountCents = applied ? roundHalfUp(discountableCents, catalog.bundle.discountBp) : 0

  // 4. Ehdollinen lisälaskutus.
  const videos: ContingentVideo[] = okkuva
    ? (['interview', 'destination'] as const)
        .filter((t) => p.collab[t].selected)
        .map((t) => ({ type: t, label: COLLAB_LABELS[t], tiers: catalog.collabPerformanceTiers }))
    : []

  // 5. Huomautukset.
  const notes: PriceNote[] = []
  const hasWebsiteService =
    website && (p.website.type !== null || p.website.booking || p.website.shop || p.website.analytics || p.website.extraLanguages > 0 || p.care)
  if (hasWebsiteService && !p.care) notes.push('HOSTING_SEPARATE', 'DOMAIN_CUSTOMER')
  if (website && p.website.shop) {
    notes.push('PAYMENT_FEES_SEPARATE')
    if (!p.payments.card && !p.payments.bank) notes.push('NO_PAYMENT_METHOD')
  }

  return {
    catalogVersion: catalog.version,
    path,
    oneTime: {
      lines: oneTimeLines,
      subtotalCents,
      discountableCents,
      discount: { applied, rateBp: catalog.bundle.discountBp, amountCents },
      totalCents: subtotalCents - amountCents,
    },
    monthly: { lines: monthlyLines, totalCents: sum(monthlyLines) },
    contingent: { videos, maxTotalCents: videos.length * maxPerformanceFee(catalog) },
    notes,
    bundle,
    meetingMinutes: catalog.meetingMinutes[path],
  }
}

/** Videokohtainen hinta ja säästö yksittäisvideoihin verrattuna (R-O13) – vain esitystä varten. */
export function ugcPackageEconomics(videos: 1 | 3 | 5, catalog: Catalog = CATALOG): { packCents: number; perVideoCents: number; savingCents: number } {
  const packCents = catalog.items[catalog.ugcPackages[videos]].unitCents
  return { packCents, perVideoCents: Math.floor(packCents / videos), savingCents: videos * catalog.ugcSingleVideoCents - packCents }
}

/**
 * Kunnon boostin laskettu säästö samoilla valinnoilla (ristiinmyynti, TP-09): lepäävät valinnat
 * mukaan lukien. 0, jos bundle-ehdot eivät täyty.
 */
export function boostSaving(selection: Selection, catalog: Catalog = CATALOG): number {
  return price(selection, 'boost', catalog).oneTime.discount.amountCents
}
