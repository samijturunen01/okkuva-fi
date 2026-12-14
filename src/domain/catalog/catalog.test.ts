/**
 * Hinnaston eheys (IMPLEMENTATION_PLAN 3.3): jokainen hinta = REQUIREMENTS.md v2.1 §4–§7.
 * Hinnat on listattu tässä eksplisiittisesti, jotta hinnaston muutos ei voi mennä läpi huomaamatta.
 */
import { describe, expect, it } from 'vitest'
import { CATALOG, CATALOGS, CATALOG_VERSION, PATH_IDS, PATH_LABELS, isPathId } from './catalog'

describe('hinnasto 2026-12-v1', () => {
  it('versio ja perustiedot', () => {
    expect(CATALOG_VERSION).toBe('2026-12-v1')
    expect(CATALOG.currency).toBe('EUR')
    expect(CATALOG.pricesExcludeVat).toBe(true)
    expect(Object.keys(CATALOGS)).toEqual(['2026-12-v1'])
  })

  it('jokainen hinta vastaa REQUIREMENTS.md:tä (senttiä, + alv)', () => {
    const prices = Object.fromEntries(Object.entries(CATALOG.items).map(([id, item]) => [id, [item.unitCents, item.kind]]))
    expect(prices).toEqual({
      // §5 Hades Design (R-H1–R-H4)
      'site-one-page': [80_000, 'one-time'],
      'site-multi-page': [100_000, 'one-time'],
      'addon-booking': [40_000, 'one-time'],
      'addon-shop': [50_000, 'one-time'],
      'addon-language': [10_000, 'one-time'],
      'addon-analytics': [10_000, 'one-time'],
      // §5.1 maksutavat (R-H6, R-H7)
      'pay-card': [0, 'monthly'],
      'pay-bank': [2_500, 'monthly'],
      // §5.2 ylläpito (OP-15)
      'care-site': [3_000, 'monthly'],
      'care-shop': [7_000, 'monthly'],
      // §4.2 UGC (R-O8, R-O10, R-O11)
      'ugc-pack-1': [20_000, 'one-time'],
      'ugc-pack-3': [55_000, 'one-time'],
      'ugc-pack-5': [80_000, 'one-time'],
      'ugc-daniel': [5_000, 'one-time'],
      'ugc-ad-rights': [10_000, 'one-time'],
      // §4.1 kaupallinen yhteistyö (R-O3, R-O5)
      'collab-interview': [25_000, 'one-time'],
      'collab-destination': [25_000, 'one-time'],
      'collab-rights': [10_000, 'one-time'],
    })
  })

  it('näyttöpohjaiset tasot (R-O4 taulukko)', () => {
    expect(CATALOG.collabPerformanceTiers).toEqual([
      { minViews: 0, feeCents: 0 },
      { minViews: 20_000, feeCents: 10_000 },
      { minViews: 50_000, feeCents: 20_000 },
      { minViews: 70_000, feeCents: 30_000 },
    ])
  })

  it('bundle, rajat ja palaverikestot', () => {
    expect(CATALOG.bundle).toEqual({ id: 'boost', label: 'Kunnon boosti', discountBp: 2_000 })
    expect(CATALOG.limits.extraLanguagesMax).toBe(10)
    expect(CATALOG.meetingMinutes).toEqual({ okkuva: 30, hades: 60, boost: 90 })
    expect(CATALOG.ugcPackages).toEqual({ 1: 'ugc-pack-1', 3: 'ugc-pack-3', 5: 'ugc-pack-5' })
    expect(CATALOG.ugcSingleVideoCents).toBe(CATALOG.items['ugc-pack-1'].unitCents)
  })

  it('tunnisteet ja nimet ovat yksilöllisiä', () => {
    const labels = Object.values(CATALOG.items).map((i) => i.label)
    expect(new Set(labels).size).toBe(labels.length)
  })

  it('polut', () => {
    expect(PATH_IDS).toEqual(['okkuva', 'hades', 'boost'])
    expect(PATH_IDS.every(isPathId)).toBe(true)
    expect(isPathId('bundle')).toBe(false)
    expect(Object.keys(PATH_LABELS)).toEqual(['okkuva', 'hades', 'boost'])
  })
})
