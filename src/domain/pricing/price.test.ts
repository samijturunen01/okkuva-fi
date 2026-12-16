/**
 * Hinnoittelun testitapaukset PRICING_ENGINE.md §11 (P-xx). Summat euroina ilman alv:tä.
 */
import { describe, expect, it } from 'vitest'
import { CATALOG } from '../catalog/catalog'
import type { PathId } from '../catalog/types'
import { normalize } from '../selection/normalize'
import { project } from '../selection/project'
import { validate } from '../selection/validate'
import { eur, randomSelection, rng, sel } from '../test-helpers'
import { boostSaving, price, ugcPackageEconomics } from './price'

const oneTime = (s: ReturnType<typeof sel>, path: PathId) => price(s, path).oneTime.totalCents
const monthly = (s: ReturnType<typeof sel>, path: PathId) => price(s, path).monthly.totalCents
const codes = (s: ReturnType<typeof sel>, path: PathId) => validate(project(s, path), path).errors.map((e) => e.code)

describe('11.1 UGC', () => {
  it('P-U01–P-U03 pakettihinnat', () => {
    expect(oneTime(sel({ ugc: { videos: 1 } }), 'okkuva')).toBe(eur(200))
    expect(oneTime(sel({ ugc: { videos: 3 } }), 'okkuva')).toBe(eur(550))
    expect(oneTime(sel({ ugc: { videos: 5 } }), 'okkuva')).toBe(eur(800))
  })

  it('P-U04 toimeksiannon esimerkki: 3 videota, Daniel 2, mainosoikeudet 1 = 750 €', () => {
    const b = price(sel({ ugc: { videos: 3, danielCount: 2, adRightsCount: 1 } }), 'okkuva')
    expect(b.oneTime.totalCents).toBe(eur(750))
    expect(b.oneTime.lines.map((l) => [l.id, l.quantity, l.totalCents])).toEqual([
      ['ugc-pack-3', 1, eur(550)],
      ['ugc-daniel', 2, eur(100)],
      ['ugc-ad-rights', 1, eur(100)],
    ])
    expect(b.oneTime.lines[1].label).toBe('Daniel esiintyy · 2 videota')
    expect(b.oneTime.discount.applied).toBe(false)
    expect(b.meetingMinutes).toBe(30)
  })

  it('P-U05–P-U07', () => {
    expect(oneTime(sel({ ugc: { videos: 5, danielCount: 5, adRightsCount: 5 } }), 'okkuva')).toBe(eur(1550))
    expect(oneTime(sel({ ugc: { videos: 1, danielCount: 1, adRightsCount: 1 } }), 'okkuva')).toBe(eur(350))
    expect(oneTime(sel({ ugc: { videos: 3, danielCount: 0, adRightsCount: 3 } }), 'okkuva')).toBe(eur(850))
  })

  it('P-U08 videomäärän lasku rajaa lisäpalvelut ja ilmoittaa (N-01)', () => {
    const prev = sel({ ugc: { videos: 5, danielCount: 4 } })
    const { selection, notices } = normalize(sel({ ugc: { videos: 3, danielCount: 4 } }), prev)
    expect(selection.ugc.danielCount).toBe(3)
    expect(notices).toEqual([{ code: 'UGC_ADDONS_CLAMPED', max: 3 }])
    expect(oneTime(selection, 'okkuva')).toBe(eur(700))
  })

  it('P-U09 videot nollaan → lisät nollaan, ilmoitus ja V-11', () => {
    const { selection, notices } = normalize(sel({ ugc: { videos: 0, danielCount: 2, adRightsCount: 1 } }))
    expect(selection.ugc).toEqual({ videos: 0, danielCount: 0, adRightsCount: 0 })
    expect(notices).toEqual([{ code: 'UGC_ADDONS_REMOVED' }])
    expect(codes(selection, 'okkuva')).toEqual(['OKKUVA_SERVICE_REQUIRED'])
    expect(oneTime(selection, 'okkuva')).toBe(0)
  })

  it('P-U10 videokohtainen hinta ja säästö (R-O13)', () => {
    expect(ugcPackageEconomics(1)).toEqual({ packCents: 20_000, perVideoCents: 20_000, savingCents: 0 })
    expect(ugcPackageEconomics(3)).toEqual({ packCents: 55_000, perVideoCents: 18_333, savingCents: 5_000 })
    expect(ugcPackageEconomics(5)).toEqual({ packCents: 80_000, perVideoCents: 16_000, savingCents: 20_000 })
  })
})

describe('11.2 Kaupallinen yhteistyö', () => {
  it('P-C01 yrityshaastattelu: 250 €, ehdollinen max 300 €', () => {
    const b = price(sel({ collab: { interview: { selected: true } } }), 'okkuva')
    expect(b.oneTime.totalCents).toBe(eur(250))
    expect(b.contingent.maxTotalCents).toBe(eur(300))
    expect(b.contingent.videos).toHaveLength(1)
    expect(b.contingent.videos[0]).toMatchObject({ type: 'interview', label: 'Yrityshaastattelu' })
    expect(b.contingent.videos[0].tiers.map((t) => t.feeCents)).toEqual([0, 10_000, 20_000, 30_000])
  })

  it('P-C02 kohde-esittely + oikeudet', () => {
    const b = price(sel({ collab: { destination: { selected: true, rights: true } } }), 'okkuva')
    expect(b.oneTime.totalCents).toBe(eur(350))
    expect(b.contingent.maxTotalCents).toBe(eur(300))
    expect(b.oneTime.lines.map((l) => l.id)).toEqual(['collab-destination', 'collab-rights:destination'])
  })

  it('P-C03 / P-C04 molemmat', () => {
    const both = price(sel({ collab: { interview: { selected: true, rights: true }, destination: { selected: true, rights: true } } }), 'okkuva')
    expect(both.oneTime.totalCents).toBe(eur(700))
    expect(both.contingent.maxTotalCents).toBe(eur(600))
    const partial = price(sel({ collab: { interview: { selected: true, rights: true }, destination: { selected: true } } }), 'okkuva')
    expect(partial.oneTime.totalCents).toBe(eur(600))
    expect(partial.contingent.maxTotalCents).toBe(eur(600))
  })

  it('P-C05 haastattelu pois → oikeudet pois (N-03) ja V-11', () => {
    const { selection } = normalize(sel({ collab: { interview: { selected: false, rights: true } } }))
    expect(selection.collab.interview.rights).toBe(false)
    expect(codes(selection, 'okkuva')).toEqual(['OKKUVA_SERVICE_REQUIRED'])
    expect(oneTime(selection, 'okkuva')).toBe(0)
  })
})

describe('11.3 Okkuva-yhdistelmät', () => {
  it('P-O01', () => {
    const b = price(sel({ ugc: { videos: 3 }, collab: { interview: { selected: true, rights: true } } }), 'okkuva')
    expect(b.oneTime.totalCents).toBe(eur(900))
    expect(b.contingent.maxTotalCents).toBe(eur(300))
    expect(b.meetingMinutes).toBe(30)
  })
  it('P-O02', () => {
    const b = price(sel({ ugc: { videos: 1 }, collab: { interview: { selected: true }, destination: { selected: true } } }), 'okkuva')
    expect(b.oneTime.totalCents).toBe(eur(700))
    expect(b.contingent.maxTotalCents).toBe(eur(600))
  })
})

describe('11.4 Hades Design', () => {
  it('P-H01 yksisivuiset + huomautukset', () => {
    const b = price(sel({ website: { type: 'one-page' } }), 'hades')
    expect(b.oneTime.totalCents).toBe(eur(800))
    expect(b.monthly.totalCents).toBe(0)
    expect(b.notes).toEqual(['HOSTING_SEPARATE', 'DOMAIN_CUSTOMER'])
    expect(b.meetingMinutes).toBe(60)
  })
  it('P-H02 monisivuiset', () => {
    expect(oneTime(sel({ website: { type: 'multi-page' } }), 'hades')).toBe(eur(1000))
  })
  it('P-H03 kaikki lisäpalvelut, kortti oletuksena 0 €/kk', () => {
    const b = price(sel({ website: { type: 'multi-page', booking: true, shop: true, extraLanguages: 2, analytics: true } }), 'hades')
    expect(b.oneTime.totalCents).toBe(eur(2200))
    expect(b.monthly.lines.map((l) => [l.id, l.totalCents])).toEqual([['pay-card', 0]])
    expect(b.monthly.totalCents).toBe(0)
    expect(b.oneTime.lines.find((l) => l.id === 'addon-language')?.label).toBe('Monikielisyys (sis. käännökset) · 2 lisäkieltä')
  })
  it('P-H04 / P-H05', () => {
    expect(oneTime(sel({ website: { type: 'one-page', extraLanguages: 10 } }), 'hades')).toBe(eur(1800))
    expect(oneTime(sel({ website: { type: 'one-page', booking: true } }), 'hades')).toBe(eur(1200))
    expect(price(sel({ website: { type: 'one-page', extraLanguages: 1 } }), 'hades').oneTime.lines[1].label).toContain('1 lisäkieli')
  })
  it('P-H06 wireframe-esimerkki: 1 700 € + 95 €/kk', () => {
    const s = sel({ website: { type: 'multi-page', shop: true, extraLanguages: 2 }, care: true, payments: { card: true, bank: true } })
    expect(oneTime(s, 'hades')).toBe(eur(1700))
    expect(monthly(s, 'hades')).toBe(eur(95))
  })
  it('P-H07 poissulkeva tyyppi', () => {
    const b = price(sel({ website: { type: 'one-page' } }), 'hades')
    expect(b.oneTime.lines.map((l) => l.id)).toEqual(['site-one-page'])
  })
  it('P-H08 lisäpalvelu ilman tyyppiä → rivi näkyy, V-10', () => {
    const s = sel({ website: { shop: true } })
    expect(oneTime(s, 'hades')).toBe(eur(500))
    expect(codes(s, 'hades')).toEqual(['WEBSITE_TYPE_REQUIRED'])
  })
})

describe('11.5 Kuukausimaksut', () => {
  it('P-M01–P-M04', () => {
    expect(monthly(sel({ website: { type: 'one-page' }, care: true }), 'hades')).toBe(eur(30))
    const m2 = price(sel({ website: { type: 'one-page', shop: true }, care: true }), 'hades')
    expect(m2.monthly.totalCents).toBe(eur(70))
    expect(m2.monthly.lines.map((l) => l.id)).toEqual(['care-shop', 'pay-card'])
    expect(monthly(sel({ website: { type: 'one-page', shop: true }, care: true, payments: { bank: true } }), 'hades')).toBe(eur(95))
    const m4 = price(sel({ website: { type: 'one-page', shop: true }, payments: { card: false, bank: true } }), 'hades')
    expect(m4.monthly.totalCents).toBe(eur(25))
    expect(m4.notes).toEqual(['HOSTING_SEPARATE', 'DOMAIN_CUSTOMER', 'PAYMENT_FEES_SEPARATE'])
  })
  it('P-M05 ylläpito 30 → 70 → 30 ja CARE_TIER_CHANGED kahdesti', () => {
    const a = sel({ website: { type: 'one-page' }, care: true })
    const b = sel({ website: { type: 'one-page', shop: true }, care: true })
    expect(monthly(a, 'hades')).toBe(eur(30))
    expect(normalize(b, a).notices).toEqual([{ code: 'CARE_TIER_CHANGED', tier: 'shop' }])
    expect(price(b, 'hades').monthly.lines[0].id).toBe('care-shop')
    expect(normalize(a, b).notices).toEqual([{ code: 'CARE_TIER_CHANGED', tier: 'site' }])
    // Ei ilmoitusta, jos ylläpitoa ei ollut valittu.
    expect(normalize(b, sel({ website: { type: 'one-page' } })).notices).toEqual([])
  })
  it('P-M06 maksutavat säilyvät verkkokaupan poiston yli (N-06)', () => {
    const on = sel({ website: { type: 'one-page', shop: true }, payments: { bank: true } })
    const off = normalize(sel({ website: { type: 'one-page', shop: false }, payments: { bank: true } }), on).selection
    expect(monthly(on, 'hades')).toBe(eur(25))
    expect(monthly(off, 'hades')).toBe(0)
    expect(off.payments.bank).toBe(true)
    expect(monthly({ ...off, website: { ...off.website, shop: true } }, 'hades')).toBe(eur(25))
  })
  it('P-M07 ei maksutapaa → huomautus, valinta kelvollinen', () => {
    const s = sel({ website: { type: 'one-page', shop: true }, payments: { card: false, bank: false } })
    const b = price(s, 'hades')
    expect(b.monthly.totalCents).toBe(0)
    expect(b.notes).toContain('NO_PAYMENT_METHOD')
    expect(validate(project(s, 'hades'), 'hades').valid).toBe(true)
  })
})

describe('11.6 Kunnon boosti', () => {
  const pb01 = sel({ website: { type: 'multi-page', shop: true }, care: true, payments: { card: true, bank: true }, ugc: { videos: 3 } })

  it('P-B01 toimeksiannon esimerkki: 2 050 − 410 = 1 640 € + 95 €/kk', () => {
    const b = price(pb01, 'boost')
    expect(b.oneTime.subtotalCents).toBe(eur(2050))
    expect(b.oneTime.discount).toEqual({ applied: true, rateBp: 2000, amountCents: eur(410) })
    expect(b.oneTime.totalCents).toBe(eur(1640))
    expect(b.monthly.totalCents).toBe(eur(95))
    expect(b.monthly.lines.map((l) => l.id)).toEqual(['care-shop', 'pay-card', 'pay-bank'])
    expect(b.notes).toEqual(['PAYMENT_FEES_SEPARATE'])
    expect(b.meetingMinutes).toBe(90)
    expect(b.catalogVersion).toBe('2026-12-v1')
  })
  it('P-B02 / P-B03', () => {
    expect(oneTime(sel({ website: { type: 'one-page' }, ugc: { videos: 1 } }), 'boost')).toBe(eur(800))
    const b3 = price(sel({ website: { type: 'multi-page' }, collab: { interview: { selected: true, rights: true } } }), 'boost')
    expect(b3.oneTime.totalCents).toBe(eur(1080))
    expect(b3.contingent.maxTotalCents).toBe(eur(300))
  })
  it('P-B04 kaikki valinnat', () => {
    const s = sel({
      website: { type: 'one-page', booking: true, shop: true, analytics: true, extraLanguages: 3 },
      ugc: { videos: 5, danielCount: 5, adRightsCount: 5 },
      collab: { interview: { selected: true, rights: true }, destination: { selected: true, rights: true } },
      care: true,
      payments: { bank: true },
    })
    const b = price(s, 'boost')
    expect(b.oneTime.subtotalCents).toBe(eur(4350))
    expect(b.oneTime.discount.amountCents).toBe(eur(870))
    expect(b.oneTime.totalCents).toBe(eur(3480))
    expect(b.monthly.totalCents).toBe(eur(95))
    expect(b.contingent.maxTotalCents).toBe(eur(600))
  })
  it('P-B05 / P-B06 – kuukausimaksuun ei alennusta', () => {
    expect(oneTime(sel({ website: { type: 'multi-page', shop: true, extraLanguages: 2 }, ugc: { videos: 3 } }), 'boost')).toBe(eur(1800))
    const b6 = price(sel({ website: { type: 'multi-page' }, care: true, ugc: { videos: 1 } }), 'boost')
    expect(b6.oneTime.totalCents).toBe(eur(960))
    expect(b6.monthly.totalCents).toBe(eur(30))
  })
  it('P-B07–P-B09 ehdot eivät täyty → ei alennusta', () => {
    const b7 = sel({ website: { type: 'multi-page' } })
    expect(price(b7, 'boost').oneTime.discount.applied).toBe(false)
    expect(oneTime(b7, 'boost')).toBe(eur(1000))
    expect(codes(b7, 'boost')).toEqual(['BUNDLE_OKKUVA_REQUIRED'])
    const b8 = sel({ ugc: { videos: 3 } })
    expect(oneTime(b8, 'boost')).toBe(eur(550))
    expect(codes(b8, 'boost')).toEqual(['BUNDLE_WEBSITE_REQUIRED'])
    const b9 = sel({ website: { shop: true }, ugc: { videos: 3 } })
    expect(oneTime(b9, 'boost')).toBe(eur(1050))
    expect(codes(b9, 'boost')).toEqual(['BUNDLE_WEBSITE_REQUIRED'])
  })
  it('P-B10–P-B12 UGC pois ja takaisin', () => {
    const b10 = { ...pb01, ugc: { videos: 0 as const, danielCount: 0, adRightsCount: 0 } }
    const r10 = price(b10, 'boost')
    expect(r10.oneTime.discount.amountCents).toBe(0)
    expect(r10.oneTime.totalCents).toBe(eur(1500))
    expect(r10.bundle).toEqual({ websiteOk: true, okkuvaOk: false, eligible: false })
    // P-B11: "Jatka pelkillä verkkosivuilla" → hades
    const r11 = price(b10, 'hades')
    expect([r11.oneTime.totalCents, r11.monthly.totalCents, r11.meetingMinutes]).toEqual([eur(1500), eur(95), 60])
    expect(validate(project(b10, 'hades'), 'hades').valid).toBe(true)
    // P-B12
    expect(oneTime(pb01, 'boost')).toBe(eur(1640))
  })
  it('P-B13 alennusinvariantti generoiduilla valinnoilla', () => {
    const next = rng(13)
    for (let i = 0; i < 2000; i++) {
      const s = project(randomSelection(next), 'boost')
      const b = price(s, 'boost')
      if (!validate(s, 'boost').valid) continue
      expect(b.oneTime.discount.amountCents).toBe(Math.floor((b.oneTime.discountableCents * 2000 + 5000) / 10000))
      expect(b.monthly.totalCents).toBe(price(s, 'hades').monthly.totalCents)
    }
  })
})

describe('11.8 Polunvaihto ja lepäävät valinnat', () => {
  it('P-S01 lepäävä UGC ei näy hades-hinnassa', () => {
    const s = sel({ ugc: { videos: 3 }, website: { type: 'multi-page' } })
    const b = price(s, 'hades')
    expect(b.oneTime.lines.map((l) => l.id)).toEqual(['site-multi-page'])
    expect(b.oneTime.totalCents).toBe(eur(1000))
  })
  it('P-S02 / P-S03 ristiinmyynnin säästö 450 € ja bundle-hinta 1 800 €', () => {
    const s = sel({ website: { type: 'multi-page', shop: true, extraLanguages: 2 }, ugc: { videos: 3 } })
    expect(oneTime(s, 'hades')).toBe(eur(1700))
    expect(boostSaving(s)).toBe(eur(450))
    expect(oneTime(s, 'boost')).toBe(eur(1800))
  })
  it('P-S04 boost → okkuva', () => {
    const s = sel({ website: { type: 'multi-page', shop: true }, care: true, payments: { bank: true }, ugc: { videos: 3 } })
    expect(oneTime(s, 'okkuva')).toBe(eur(550))
    expect(monthly(s, 'okkuva')).toBe(0)
  })
  it('boostSaving on 0 ilman bundle-ehtoja', () => {
    expect(boostSaving(sel({ website: { type: 'one-page' } }))).toBe(0)
  })
})

describe('11.12 Invariantit (generoidut)', () => {
  const paths: PathId[] = ['okkuva', 'hades', 'boost']
  it('5 000 arvottua valintaa', () => {
    const next = rng(2026)
    for (let i = 0; i < 5000; i++) {
      const raw = randomSelection(next)
      for (const path of paths) {
        const b = price(raw, path)
        expect(b.oneTime.totalCents).toBeGreaterThanOrEqual(0)
        expect(b.oneTime.discount.amountCents).toBeLessThanOrEqual(b.oneTime.subtotalCents)
        const eligible = path === 'boost' && b.bundle.eligible
        expect(b.oneTime.discount.amountCents > 0).toBe(eligible && b.oneTime.discountableCents > 0)
        for (const n of [b.oneTime.totalCents, b.monthly.totalCents, b.contingent.maxTotalCents]) expect(Number.isSafeInteger(n)).toBe(true)
        // deterministinen, lepäävät osat eivät muuta hintaa
        expect(price(raw, path)).toEqual(b)
        expect(price(project(raw, path), path)).toEqual(b)
        // projektio ja normalisointi idempotentteja
        expect(project(project(raw, path), path)).toEqual(project(raw, path))
        const n1 = normalize(raw).selection
        expect(normalize(n1).selection).toEqual(n1)
      }
      expect(price(raw, 'hades').monthly.totalCents).toBe(price(raw, 'boost').monthly.totalCents)
    }
  }, 60_000) // Kattavuusinstrumentointi hidastaa generoitua ajoa (5 s oletus ei riitä)
  it('kaikki hinnaston kertaluonteiset tuotteet ovat alennuskelpoisia ja kuukausituotteet eivät (OP-26)', () => {
    for (const item of Object.values(CATALOG.items)) expect(item.discountable).toBe(item.kind === 'one-time')
  })
})
