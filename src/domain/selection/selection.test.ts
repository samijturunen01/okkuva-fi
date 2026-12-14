/**
 * Valintojen normalisointi (N-01…N-06), validointi (V-01…V-13, P-V01…P-V11), projektio,
 * URL-koodekki ja polunvaihdon kuvaukset.
 */
import { describe, expect, it } from 'vitest'
import type { PathId } from '../catalog/types'
import { eur, randomSelection, rng, sel } from '../test-helpers'
import { price } from '../pricing/price'
import { decodeSelection, encodeSelection, mergeActive } from './codec'
import { cloneSelection, deepEqual, defaultSelection } from './defaults'
import { describeSelection, pathSwitchDiff, restingItems } from './describe'
import { normalize, toCount } from './normalize'
import { project } from './project'
import { checkShape, hasAnyService, validate } from './validate'

const PATHS: PathId[] = ['okkuva', 'hades', 'boost']

describe('defaults ja deepEqual', () => {
  it('ei esivalittuja maksullisia palveluita (R-G13)', () => {
    const d = defaultSelection()
    for (const path of PATHS) expect(price(d, path).oneTime.totalCents + price(d, path).monthly.totalCents).toBe(0)
    expect(d.payments).toEqual({ card: true, bank: false })
  })
  it('deepEqual', () => {
    expect(deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] })).toBe(true)
    expect(deepEqual({ a: 1 }, { a: 1, b: undefined })).toBe(false)
    expect(deepEqual({ a: 1 }, { b: 1 })).toBe(false)
    expect(deepEqual([1], { 0: 1 })).toBe(false)
    expect(deepEqual(null, {})).toBe(false)
    expect(deepEqual(1, 2)).toBe(false)
    const s = sel({ ugc: { videos: 3 } })
    expect(deepEqual(cloneSelection(s), s)).toBe(true)
  })
})

describe('normalisointi N-01…N-06', () => {
  it('N-01 rajaa lisäpalvelut videomäärään', () => {
    const r = normalize(sel({ ugc: { videos: 1, danielCount: 1, adRightsCount: 3 } }))
    expect(r.selection.ugc).toEqual({ videos: 1, danielCount: 1, adRightsCount: 1 })
    expect(r.notices).toEqual([{ code: 'UGC_ADDONS_CLAMPED', max: 1 }])
  })
  it('N-02 ilman ilmoitusta, kun lisät olivat jo nolla', () => {
    expect(normalize(sel()).notices).toEqual([])
  })
  it('N-04 lisäkielet kokonaislukuna 0–10', () => {
    expect(normalize(sel({ website: { extraLanguages: 14 } })).selection.website.extraLanguages).toBe(10)
    expect(normalize(sel({ website: { extraLanguages: 2.7 } })).selection.website.extraLanguages).toBe(2)
    expect(normalize(sel({ website: { extraLanguages: -3 } })).selection.website.extraLanguages).toBe(0)
    expect(normalize(sel({ website: { extraLanguages: Number.NaN } })).selection.website.extraLanguages).toBe(0)
    expect(toCount(Number.POSITIVE_INFINITY)).toBe(0)
  })
  it('ei muuta syötettä', () => {
    const s = sel({ ugc: { videos: 1, danielCount: 4 } })
    normalize(s)
    expect(s.ugc.danielCount).toBe(4)
  })
})

describe('projektio', () => {
  it('okkuva palauttaa verkkosivut, maksut ja ylläpidon oletuksiin', () => {
    const s = sel({ website: { type: 'one-page', shop: true }, payments: { bank: true }, care: true, ugc: { videos: 3 } })
    const p = project(s, 'okkuva')
    expect(p.website).toEqual(defaultSelection().website)
    expect(p.care).toBe(false)
    expect(p.ugc.videos).toBe(3)
  })
  it('hades palauttaa okkuva-osat; maksut oletukseen ilman verkkokauppaa', () => {
    const p = project(sel({ ugc: { videos: 3 }, payments: { card: false, bank: true }, website: { type: 'one-page' } }), 'hades')
    expect(p.ugc.videos).toBe(0)
    expect(p.payments).toEqual({ card: true, bank: false })
  })
  it('boost säilyttää kaiken', () => {
    const s = sel({ ugc: { videos: 3 }, website: { type: 'one-page', shop: true }, payments: { bank: true } })
    expect(project(s, 'boost')).toEqual(s)
  })
})

describe('validointi', () => {
  const valid = sel({ ugc: { videos: 3 } })
  it('V-01 / P-V11 tuntematon polku', () => {
    expect(validate(valid, 'bundle').errors).toEqual([{ code: 'INVALID_PATH' }])
  })
  it('V-06 / P-V04 ja V-07 / P-V08', () => {
    expect(validate(sel({ ugc: { videos: 3, danielCount: 4 } }), 'okkuva').errors.map((e) => e.code)).toEqual(['UGC_ADDON_EXCEEDS_VIDEOS'])
    expect(validate(sel({ ugc: { videos: 3 }, collab: { interview: { rights: true } } }), 'okkuva').errors.map((e) => e.code)).toEqual(['RIGHTS_WITHOUT_VIDEO'])
    expect(validate(sel({ ugc: { videos: 3 }, collab: { destination: { rights: true } } }), 'okkuva').errors.map((e) => e.code)).toEqual(['RIGHTS_WITHOUT_VIDEO'])
  })
  it('V-08 / P-V09–P-V10 projisoimaton valinta', () => {
    expect(validate(sel({ ugc: { videos: 3 }, website: { type: 'multi-page' } }), 'okkuva').errors.map((e) => e.code)).toEqual(['SELECTION_NOT_PROJECTED'])
    expect(validate(sel({ website: { type: 'one-page', shop: false }, payments: { bank: true } }), 'hades').errors.map((e) => e.code)).toEqual([
      'SELECTION_NOT_PROJECTED',
    ])
  })
  it('V-10…V-13 / P-V01–P-V02', () => {
    expect(validate(sel(), 'hades').errors.map((e) => e.code)).toEqual(['WEBSITE_TYPE_REQUIRED'])
    expect(validate(sel(), 'okkuva').errors.map((e) => e.code)).toEqual(['OKKUVA_SERVICE_REQUIRED'])
    expect(validate(sel(), 'boost').errors.map((e) => e.code)).toEqual(['BUNDLE_WEBSITE_REQUIRED', 'BUNDLE_OKKUVA_REQUIRED'])
    expect(validate(sel({ website: { type: 'one-page' }, collab: { destination: { selected: true } } }), 'boost').valid).toBe(true)
  })
  it('hasAnyService', () => {
    expect(hasAnyService(sel(), 'boost')).toBe(false)
    expect(hasAnyService(sel({ care: true }), 'hades')).toBe(true)
    expect(hasAnyService(sel({ care: true }), 'okkuva')).toBe(false)
    expect(hasAnyService(sel({ website: { extraLanguages: 1 } }), 'hades')).toBe(true)
    expect(hasAnyService(sel({ website: { analytics: true } }), 'boost')).toBe(true)
    expect(hasAnyService(sel({ website: { booking: true } }), 'boost')).toBe(true)
    expect(hasAnyService(sel({ website: { shop: true } }), 'boost')).toBe(true)
    expect(hasAnyService(sel({ ugc: { videos: 1 } }), 'boost')).toBe(true)
  })
})

describe('checkShape (V-02…V-05, V-09)', () => {
  const ok = (v: unknown) => checkShape(v).ok
  const codesOf = (v: unknown) => {
    const r = checkShape(v)
    return r.ok ? [] : r.errors.map((e) => `${e.code}:${e.field}`)
  }
  it('kelvollinen valinta läpäisee', () => {
    expect(ok(sel({ ugc: { videos: 3 } }))).toBe(true)
  })
  it('P-V03 ugc.videos 2', () => {
    expect(codesOf({ ...sel(), ugc: { videos: 2, danielCount: 0, adRightsCount: 0 } })).toEqual(['INVALID_VALUE:ugc.videos'])
  })
  it('P-V05 / P-V06 lisäkielet', () => {
    for (const v of [11, 1.5, -1, '2']) {
      expect(codesOf({ ...sel(), website: { ...sel().website, extraLanguages: v } })).toEqual(['INVALID_VALUE:website.extraLanguages'])
    }
  })
  it('P-V07 tuntematon avain ja puuttuvat avaimet', () => {
    expect(codesOf({ ...sel(), website: { ...sel().website, discount: 1 } })).toEqual(['SELECTION_SHAPE:website'])
    const { care: _care, ...noCare } = sel()
    expect(codesOf(noCare)).toEqual(['SELECTION_SHAPE:selection'])
    expect(codesOf(null)).toEqual(['SELECTION_SHAPE:selection'])
    expect(codesOf([])).toEqual(['SELECTION_SHAPE:selection'])
    expect(codesOf({ ...sel(), collab: { interview: { selected: true }, destination: { selected: false, rights: false } } })).toEqual([
      'SELECTION_SHAPE:collab.interview',
    ])
    expect(codesOf({ ...sel(), collab: 'x' })).toEqual(['SELECTION_SHAPE:collab'])
    expect(codesOf({ ...sel(), ugc: null, payments: 1 })).toEqual(['SELECTION_SHAPE:payments', 'SELECTION_SHAPE:ugc'])
  })
  it('väärät tyypit', () => {
    const bad = {
      website: { type: 'big', booking: 1, shop: 'no', extraLanguages: 0, analytics: null },
      payments: { card: 'y', bank: 0 },
      care: 'true',
      ugc: { videos: 3, danielCount: -1, adRightsCount: 0.5 },
      collab: { interview: { selected: 1, rights: false }, destination: { selected: false, rights: 'x' } },
    }
    expect(codesOf(bad)).toEqual([
      'INVALID_VALUE:website.type',
      'INVALID_VALUE:website.booking',
      'INVALID_VALUE:website.shop',
      'INVALID_VALUE:website.analytics',
      'INVALID_VALUE:payments.card',
      'INVALID_VALUE:payments.bank',
      'INVALID_VALUE:care',
      'INVALID_VALUE:ugc.danielCount',
      'INVALID_VALUE:ugc.adRightsCount',
      'INVALID_VALUE:collab.interview.selected',
      'INVALID_VALUE:collab.destination.rights',
    ])
  })
})

describe('URL-koodekki', () => {
  it('P-B01-linkki (STATE_MANAGEMENT §5.2)', () => {
    const s = sel({ website: { type: 'multi-page', shop: true }, payments: { card: true, bank: true }, care: true, ugc: { videos: 3 } })
    expect(encodeSelection(s, 'boost')).toBe('v=1&sivut=moni&kauppa=1&maksut=kortti,pankki&yllapito=1&ugc=3')
    const d = decodeSelection('?v=1&sivut=moni&kauppa=1&maksut=kortti,pankki&yllapito=1&ugc=3', 'boost')
    expect(d).toMatchObject({ hasSelection: true, invalid: false, open: null })
    expect(price(d.selection, 'boost').oneTime.totalCents).toBe(eur(1640))
  })
  it('oletukset jätetään pois; tyhjä valinta = puhdas URL', () => {
    expect(encodeSelection(defaultSelection(), 'boost')).toBe('')
    expect(encodeSelection(sel({ website: { type: 'one-page', shop: true } }), 'hades')).toBe('v=1&sivut=yksi&kauppa=1')
    expect(encodeSelection(sel({ website: { type: 'one-page', shop: true }, payments: { card: false, bank: false } }), 'hades')).toBe(
      'v=1&sivut=yksi&kauppa=1&maksut=ei',
    )
    expect(encodeSelection(sel({ website: { type: 'one-page', shop: true }, payments: { card: false, bank: true } }), 'hades')).toBe(
      'v=1&sivut=yksi&kauppa=1&maksut=pankki',
    )
  })
  it('lepäävät osat eivät näy URL:ssa', () => {
    expect(encodeSelection(sel({ ugc: { videos: 3 }, website: { type: 'one-page' } }), 'okkuva')).toBe('v=1&ugc=3')
    expect(encodeSelection(sel({ ugc: { videos: 3 }, website: { type: 'one-page' } }), 'hades')).toBe('v=1&sivut=yksi')
  })
  it('kaikki parametrit', () => {
    const s = sel({
      website: { type: 'one-page', booking: true, shop: true, analytics: true, extraLanguages: 3 },
      ugc: { videos: 5, danielCount: 2, adRightsCount: 4 },
      collab: { interview: { selected: true, rights: true }, destination: { selected: true } },
      care: true,
    })
    const q = encodeSelection(s, 'boost')
    expect(q).toBe('v=1&sivut=yksi&ajanvaraus=1&kauppa=1&analytiikka=1&kielet=3&yllapito=1&ugc=5&daniel=2&mainosoikeudet=4&haastattelu=oikeudet&kohde=1')
    expect(decodeSelection(q, 'boost').selection).toEqual(s)
  })
  it('E2E-F04 / P-V03 / P-V05: virheelliset arvot pudotetaan tai rajataan, tuntemattomat ohitetaan', () => {
    const d = decodeSelection('v=1&ugc=2&kielet=99&tuntematon=1', 'boost')
    expect(d.invalid).toBe(true)
    expect(d.selection.ugc.videos).toBe(0)
    expect(d.selection.website.extraLanguages).toBe(10)
    for (const q of ['v=1&kielet=1.5', 'v=1&kielet=-1', 'v=1&kielet=0', 'v=1&kauppa=yes', 'v=1&sivut=iso', 'v=1&haastattelu=2', 'v=1&maksut=kortti']) {
      const r = decodeSelection(q, 'boost')
      expect(r.invalid, q).toBe(true)
    }
    expect(decodeSelection('v=1&kielet=1.5', 'hades').selection.website.extraLanguages).toBe(0)
    expect(decodeSelection('v=1&kauppa=1&maksut=lasku', 'hades').selection.payments).toEqual({ card: true, bank: false })
  })
  it('P-V04 lisäpalvelut rajataan videomäärään', () => {
    const d = decodeSelection('v=1&ugc=3&daniel=4&mainosoikeudet=9', 'okkuva')
    expect(d.invalid).toBe(true)
    expect(d.selection.ugc).toEqual({ videos: 3, danielCount: 3, adRightsCount: 3 })
  })
  it('avaa ei valitse mitään (R-G13)', () => {
    const d = decodeSelection('avaa=ugc', 'okkuva')
    expect(d).toEqual({ hasSelection: false, selection: defaultSelection(), invalid: false, open: 'ugc' })
    expect(decodeSelection('avaa=kaikki', 'okkuva').open).toBeNull()
  })
  it('ilman v-parametria valintoja ei lueta', () => {
    expect(decodeSelection('ugc=3', 'okkuva')).toMatchObject({ hasSelection: false, invalid: true })
    expect(decodeSelection(new URLSearchParams('v=2&ugc=3'), 'okkuva')).toMatchObject({ hasSelection: false, invalid: true })
  })
  it('vain aktiivisen polun parametrit luetaan', () => {
    const d = decodeSelection('v=1&ugc=3&sivut=moni', 'hades')
    expect(d.selection.ugc.videos).toBe(0)
    expect(d.selection.website.type).toBe('multi-page')
  })
  it('edestakainen muunnos 3 000 arvotulle valinnalle', () => {
    const next = rng(77)
    for (let i = 0; i < 3000; i++) {
      const raw = normalize(randomSelection(next)).selection
      for (const path of PATHS) {
        const p = project(raw, path)
        const d = decodeSelection(encodeSelection(p, path), path)
        expect(d.invalid).toBe(false)
        expect(project(d.selection, path)).toEqual(p)
      }
    }
  })
  it('mergeActive yhdistää URL:n aktiiviset ja tallennetut lepäävät osat', () => {
    const stored = sel({ ugc: { videos: 3 }, website: { type: 'one-page' }, payments: { bank: true } })
    const fromUrl = decodeSelection('v=1&sivut=moni', 'hades').selection
    const merged = mergeActive(stored, fromUrl, 'hades')
    expect(merged.ugc.videos).toBe(3)
    expect(merged.website.type).toBe('multi-page')
    expect(merged.payments.bank).toBe(true)
    const withShop = mergeActive(stored, decodeSelection('v=1&sivut=moni&kauppa=1', 'hades').selection, 'hades')
    expect(withShop.payments).toEqual({ card: true, bank: false })
    const okk = mergeActive(stored, decodeSelection('v=1&haastattelu=1', 'okkuva').selection, 'okkuva')
    expect(okk.ugc.videos).toBe(0)
    expect(okk.collab.interview.selected).toBe(true)
    expect(okk.website.type).toBe('one-page')
  })
})

describe('kuvaukset ja polunvaihto (TP-09)', () => {
  it('describeSelection', () => {
    const s = sel({
      website: { type: 'one-page', booking: true, shop: true, analytics: true, extraLanguages: 2 },
      care: true,
      ugc: { videos: 1, danielCount: 1, adRightsCount: 1 },
      collab: { interview: { selected: true, rights: true }, destination: { selected: true } },
    })
    expect(describeSelection(s, 'boost').map((i) => i.label)).toEqual([
      'Yksisivuiset verkkosivut',
      'Ajanvarauskalenteri',
      'Verkkokauppa',
      'Monikielisyys, 2 lisäkieltä',
      'Analytiikka',
      'Ylläpito',
      '1 UGC-video',
      'Daniel esiintyy, 1 video',
      'Mainosoikeudet, 1 video',
      'Yrityshaastattelu + oikeudet',
      'Kohde-esittely',
    ])
    expect(describeSelection(sel({ website: { type: 'multi-page' } }), 'hades')[0].label).toBe('Monisivuiset verkkosivut')
  })
  it('pathSwitchDiff okkuva → boost palauttaa verkkosivut', () => {
    const s = sel({ ugc: { videos: 3 }, website: { type: 'multi-page' } })
    expect(pathSwitchDiff(s, 'okkuva', 'boost')).toEqual({ activated: [{ key: 'website-type', label: 'Monisivuiset verkkosivut' }], parked: [] })
    expect(pathSwitchDiff(s, 'boost', 'hades').parked.map((i) => i.label)).toEqual(['3 UGC-videota'])
    expect(restingItems(s, 'hades').map((i) => i.label)).toEqual(['3 UGC-videota'])
  })
})

describe('kuvausten haarat', () => {
  it('monikko ja oikeudet', () => {
    const s = sel({
      website: { type: 'multi-page', shop: true },
      ugc: { videos: 3 },
      collab: { interview: { selected: true }, destination: { selected: true, rights: true } },
    })
    expect(describeSelection(s, 'boost').map((i) => i.label)).toEqual([
      'Monisivuiset verkkosivut',
      'Verkkokauppa',
      '3 UGC-videota',
      'Yrityshaastattelu',
      'Kohde-esittely + oikeudet',
    ])
  })
})

describe('tyhjä kuvaus', () => {
  it('ei valintoja → tyhjä lista', () => {
    expect(describeSelection(sel(), 'boost')).toEqual([])
  })
})
