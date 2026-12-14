/**
 * Reducer (STATE_MANAGEMENT.md §3), palautusjärjestys (§5.4), kuitti ja alkuperämetatieto,
 * tallennuksen tietosuoja (TESTING.md §4.5–§4.6).
 */
import { describe, expect, it } from 'vitest'
import { defaultSelection } from '../domain/selection/defaults'
import { price } from '../domain/pricing/price'
import { sel } from '../domain/test-helpers'
import { ALLOWED_SESSION_KEYS, STORAGE_KEYS, captureOrigin, memoryStore, readOrigin, readReceipt, restoreState, salvageSelection, serializeConfig, writeReceipt } from './persistence'
import { UNDO_MS, initialState, reducer, type Action, type ConfiguratorState } from './reducer'

const run = (actions: Action[], start: ConfiguratorState = initialState()) => actions.reduce(reducer, start)
const codes = (s: ConfiguratorState) => s.notices.map((n) => n.notice.code)

describe('reducer', () => {
  it('E2E-O1-polku: 3 videota, Daniel 2, mainosoikeudet 1 = 750 €', () => {
    const s = run([
      { type: 'setUgcVideos', value: 3 },
      { type: 'setUgcDaniel', value: 2 },
      { type: 'setUgcAdRights', value: 1 },
    ])
    expect(price(s.selection, 'okkuva').oneTime.totalCents).toBe(75_000)
  })
  it('N-01 ilmoitus videomäärän laskussa', () => {
    const s = run([{ type: 'setUgcVideos', value: 5 }, { type: 'setUgcDaniel', value: 4 }, { type: 'setUgcVideos', value: 3 }])
    expect(s.selection.ugc.danielCount).toBe(3)
    expect(codes(s)).toEqual(['UGC_ADDONS_CLAMPED'])
  })
  it('verkkokauppa: maksutavat ilmestyvät + ylläpidon taso (CARE_TIER_CHANGED)', () => {
    let s = run([{ type: 'selectWebsiteType', value: 'one-page' }, { type: 'setCare', value: true }])
    s = reducer(s, { type: 'toggleAddon', addon: 'shop', value: true })
    expect(codes(s)).toEqual(['CARE_TIER_CHANGED', 'PAYMENTS_SHOWN'])
    expect(price(s.selection, 'hades').monthly.totalCents).toBe(7_000)
    s = reducer(s, { type: 'togglePayment', method: 'bank', value: true })
    s = reducer(s, { type: 'setExtraLanguages', value: 2 })
    s = reducer(s, { type: 'toggleAddon', addon: 'analytics', value: true })
    expect(price(s.selection, 'hades').monthly.totalCents).toBe(9_500)
  })
  it('yhteistyö ja oikeudet (N-03)', () => {
    let s = run([{ type: 'toggleCollabRights', collab: 'interview', value: true }])
    expect(s.selection.collab.interview.rights).toBe(false)
    s = run([{ type: 'toggleCollab', collab: 'interview', value: true }, { type: 'toggleCollabRights', collab: 'interview', value: true }, { type: 'toggleCollab', collab: 'interview', value: false }], s)
    expect(s.selection.collab.interview).toEqual({ selected: false, rights: false })
  })
  it('E2E-F02 ryhmäpoisto + kumoa 10 s sisällä', () => {
    const base = run([
      { type: 'selectWebsiteType', value: 'multi-page' },
      { type: 'toggleAddon', addon: 'shop', value: true },
      { type: 'setCare', value: true },
      { type: 'setUgcVideos', value: 3 },
    ])
    const removed = reducer(base, { type: 'removeWebsiteServices', now: 1_000 })
    expect(removed.selection.website).toEqual(defaultSelection().website)
    expect(removed.selection.care).toBe(false)
    expect(removed.selection.ugc.videos).toBe(3)
    expect(removed.undo?.expiresAt).toBe(1_000 + UNDO_MS)
    expect(codes(removed)).toEqual(['WEBSITE_SERVICES_REMOVED'])
    const undone = reducer(removed, { type: 'undo', now: 5_000 })
    expect(undone.selection).toEqual(base.selection)
    expect(undone.undo).toBeNull()
    expect(codes(undone)).toEqual(['UNDONE'])
    // vanhentunut kumoa ei palauta
    const late = reducer(removed, { type: 'undo', now: 1_000 + UNDO_MS + 1 })
    expect(late.selection).toEqual(removed.selection)
    expect(reducer(removed, { type: 'expireUndo', now: 1_000 + UNDO_MS }).undo).toBeNull()
    expect(reducer(removed, { type: 'expireUndo', now: 2_000 }).undo).not.toBeNull()
    expect(reducer(initialState(), { type: 'undo', now: 0 }).undo).toBeNull()
  })
  it('tyhjennä valinnat koskee vain aktiivista polkua', () => {
    const base = run([{ type: 'selectWebsiteType', value: 'one-page' }, { type: 'setUgcVideos', value: 1 }])
    expect(reducer(base, { type: 'clearSelections', path: 'okkuva', now: 0 }).selection.website.type).toBe('one-page')
    expect(reducer(base, { type: 'clearSelections', path: 'hades', now: 0 }).selection.ugc.videos).toBe(1)
    expect(reducer(base, { type: 'clearSelections', path: 'boost', now: 0 }).selection).toEqual(defaultSelection())
  })
  it('ei muutosta → sama tila', () => {
    const s = initialState()
    expect(reducer(s, { type: 'setCare', value: false })).toBe(s)
  })
  it('restore, completeSubmission, setSlot ja dismissNotice', () => {
    let s = reducer(initialState(), { type: 'restore', selection: sel({ ugc: { videos: 3, danielCount: 9 } }), slot: { date: '2026-12-16', time: '10:00' }, notices: [{ code: 'LINK_INVALID' }] })
    expect(s.restored).toBe(true)
    expect(s.selection.ugc.danielCount).toBe(3)
    expect(codes(s)).toEqual(['LINK_INVALID'])
    s = reducer(s, { type: 'dismissNotice', id: s.notices[0].id })
    expect(s.notices).toEqual([])
    s = reducer(s, { type: 'setSlot', slot: null })
    expect(s.slot).toBeNull()
    s = reducer(s, { type: 'completeSubmission' })
    expect(s.selection).toEqual(defaultSelection())
  })
})

describe('palautus (§5.4, TESTING §4.5)', () => {
  const today = '2026-12-14'
  const stored = (o: Partial<{ selection: unknown; slot: unknown; catalogVersion: string; schema: number }> = {}) =>
    JSON.stringify({ schema: 1, catalogVersion: '2026-12-v1', selection: sel({ ugc: { videos: 3 }, website: { type: 'one-page' } }), slot: null, savedAt: 0, ...o })

  it('URL määrää aktiiviset osat, tallennus lepäävät', () => {
    const r = restoreState({ path: 'hades', search: '?v=1&sivut=moni', stored: stored(), today })
    expect(r.selection.website.type).toBe('multi-page')
    expect(r.selection.ugc.videos).toBe(3)
    expect(r.notices).toEqual([])
  })
  it('ilman URL-valintoja kaikki tallennuksesta; avaa luetaan', () => {
    const r = restoreState({ path: 'okkuva', search: '?avaa=ugc', stored: stored(), today })
    expect(r.selection.website.type).toBe('one-page')
    expect(r.open).toBe('ugc')
  })
  it('ei tallennusta eikä URL:ia → oletukset', () => {
    expect(restoreState({ path: null, search: '', stored: null, today })).toEqual({ selection: defaultSelection(), slot: null, notices: [], open: null })
  })
  it('E2E-F15 vanha hinnastoversio ja virheelliset arvot', () => {
    expect(restoreState({ path: null, search: '', stored: stored({ catalogVersion: '2026-01-v0' }), today }).notices).toEqual([{ code: 'CATALOG_UPDATED' }])
    const r = restoreState({ path: null, search: '', stored: stored({ selection: { ...sel(), ugc: { videos: 2, danielCount: 0, adRightsCount: 0 } } }), today })
    expect(r.selection.ugc.videos).toBe(0)
    expect(r.notices).toEqual([{ code: 'CATALOG_UPDATED' }])
  })
  it('tuntematon skeema tai rikkinäinen JSON → ilmoitus', () => {
    expect(restoreState({ path: null, search: '', stored: stored({ schema: 9 }), today }).notices).toEqual([{ code: 'RESTORE_FAILED' }])
    expect(restoreState({ path: null, search: '', stored: '{rikki', today }).notices).toEqual([{ code: 'RESTORE_FAILED' }])
  })
  it('B-16 vanhentunut palaveriaika poistetaan ilmoituksella', () => {
    const r = restoreState({ path: null, search: '', stored: stored({ slot: { date: '2026-12-15', time: '10:00' } }), today: '2026-12-16' })
    expect(r.slot).toBeNull()
    expect(r.notices).toEqual([{ code: 'SLOT_EXPIRED' }])
    expect(restoreState({ path: null, search: '', stored: stored({ slot: { date: '2026-12-16', time: '10:00' } }), today }).slot).toEqual({ date: '2026-12-16', time: '10:00' })
  })
  it('E2E-F04 virheellinen linkki', () => {
    expect(restoreState({ path: 'boost', search: '?v=1&ugc=2&kielet=99&tuntematon=1', stored: null, today }).notices).toEqual([{ code: 'LINK_INVALID' }])
  })
  it('salvageSelection', () => {
    expect(salvageSelection(undefined)).toEqual({ selection: defaultSelection(), dropped: false })
    expect(salvageSelection('x').dropped).toBe(true)
    const s = salvageSelection({ website: { type: 'one-page', extraLanguages: 99 }, care: 'kyllä', collab: { interview: { selected: true } } })
    expect(s.selection.website.type).toBe('one-page')
    expect(s.selection.collab.interview.selected).toBe(true)
    expect(s.dropped).toBe(true)
  })
})

describe('tallennuksen tietosuoja (TESTING §4.6)', () => {
  it('vain sallitut avaimet; ei henkilötietoja', () => {
    expect(ALLOWED_SESSION_KEYS).toEqual(['okh:config:v1', 'okh:receipt:v1', 'okh:origin:v1'])
    const json = serializeConfig(sel({ ugc: { videos: 3 } }), { date: '2026-12-16', time: '10:00' }, 1)
    expect(Object.keys(JSON.parse(json))).toEqual(['schema', 'catalogVersion', 'selection', 'slot', 'savedAt'])
    expect(json).not.toMatch(/@|company|email|phone|name/)
  })
  it('kuitti ja alkuperä', () => {
    writeReceipt(memoryStore, { requestId: 'OKH-261214-7F3KQ', path: 'boost', slot: { date: '2026-12-16', time: '10:00' }, durationMin: 90, confirmation: 'sent', createdAt: 1 })
    expect(readReceipt(memoryStore)?.requestId).toBe('OKH-261214-7F3KQ')
    memoryStore.set(STORAGE_KEYS.receipt, '{rikki')
    expect(readReceipt(memoryStore)).toBeNull()
    const o = captureOrigin({ pathname: '/digimarkkinointi', search: '?utm_source=Instagram&utm_medium=x@y&utm_campaign=talvi_2026', referrer: 'https://l.instagram.com/x?y=1', host: 'okkuva.fi' })
    expect(o).toEqual({ landingPath: '/digimarkkinointi', referrerHost: 'l.instagram.com', utm: { source: 'instagram', campaign: 'talvi_2026' }, pathSwitches: 0 })
    expect(captureOrigin({ pathname: '/', search: '', referrer: 'https://okkuva.fi/x', host: 'okkuva.fi' }).referrerHost).toBe('')
    expect(captureOrigin({ pathname: '/', search: '', referrer: 'ei url', host: 'okkuva.fi' }).referrerHost).toBe('')
    memoryStore.set(STORAGE_KEYS.origin, JSON.stringify(o))
    expect(readOrigin(memoryStore)?.landingPath).toBe('/digimarkkinointi')
    memoryStore.set(STORAGE_KEYS.origin, 'x')
    expect(readOrigin(memoryStore)).toBeNull()
  })
})
