/**
 * URL-koodekki (STATE_MANAGEMENT.md §5.2): konfiguraattori- ja yhteenvetoreittien kysely kuvastaa
 * AKTIIVISEN polun valinnat. Oletusarvot jätetään pois, joten tyhjä valinta = puhdas URL.
 * Virheelliset arvot pudotetaan (ilmoitus), tuntemattomat parametrit ohitetaan hiljaa.
 *
 * Esimerkki P-B01: ?v=1&sivut=moni&kauppa=1&maksut=kortti,pankki&yllapito=1&ugc=3
 */
import { CATALOG } from '../catalog/catalog'
import type { PathId, UgcVideoCount } from '../catalog/types'
import { cloneSelection, defaultSelection } from './defaults'
import { pathHasOkkuva, pathHasWebsite, project } from './project'
import type { CollabType, Selection } from './types'

export const CODEC_VERSION = '1'

export type OpenTarget = 'sivut' | 'lisat' | 'yllapito' | 'ugc' | 'yhteistyo'
export const OPEN_TARGETS: readonly OpenTarget[] = ['sivut', 'lisat', 'yllapito', 'ugc', 'yhteistyo']

const COLLAB_PARAM: Readonly<Record<CollabType, string>> = { interview: 'haastattelu', destination: 'kohde' }

/** Projisoidun valinnan kyselymerkkijono ilman '?'-merkkiä. Tyhjä = oletukset. */
export function encodeSelection(selection: Selection, path: PathId): string {
  const s = project(selection, path)
  const params: Array<[string, string]> = []
  if (pathHasWebsite(path)) {
    const w = s.website
    if (w.type) params.push(['sivut', w.type === 'one-page' ? 'yksi' : 'moni'])
    if (w.booking) params.push(['ajanvaraus', '1'])
    if (w.shop) params.push(['kauppa', '1'])
    if (w.analytics) params.push(['analytiikka', '1'])
    if (w.extraLanguages > 0) params.push(['kielet', String(w.extraLanguages)])
    if (w.shop && !(s.payments.card && !s.payments.bank)) {
      const m = [s.payments.card && 'kortti', s.payments.bank && 'pankki'].filter(Boolean).join(',')
      params.push(['maksut', m || 'ei'])
    }
    if (s.care) params.push(['yllapito', '1'])
  }
  if (pathHasOkkuva(path)) {
    const u = s.ugc
    if (u.videos > 0) params.push(['ugc', String(u.videos)])
    if (u.danielCount > 0) params.push(['daniel', String(u.danielCount)])
    if (u.adRightsCount > 0) params.push(['mainosoikeudet', String(u.adRightsCount)])
    for (const t of ['interview', 'destination'] as const) {
      const c = s.collab[t]
      if (c.selected) params.push([COLLAB_PARAM[t], c.rights ? 'oikeudet' : '1'])
    }
  }
  if (!params.length) return ''
  return [['v', CODEC_VERSION], ...params].map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%2C/g, ',')}`).join('&')
}

export interface DecodeResult {
  /** Oliko kyselyssä valintaparametreja (palautusjärjestys §5.4). */
  hasSelection: boolean
  /** Dekoodattu valinta: aktiiviset osat URL:sta, muut oletuksia. */
  selection: Selection
  /** Jokin arvo oli virheellinen ja pudotettiin tai rajattiin ("Osa linkin valinnoista ei ollut voimassa"). */
  invalid: boolean
  /** avaa-parametri: vain vieritys/fokus, ei valintaa (R-G13). */
  open: OpenTarget | null
}

const SELECTION_PARAMS = ['sivut', 'ajanvaraus', 'kauppa', 'analytiikka', 'kielet', 'maksut', 'yllapito', 'ugc', 'daniel', 'mainosoikeudet', 'haastattelu', 'kohde']

const INT_RE = /^\d+$/

export function decodeSelection(search: string | URLSearchParams, path: PathId): DecodeResult {
  const q = typeof search === 'string' ? new URLSearchParams(search.replace(/^\?/, '')) : search
  const openRaw = q.get('avaa')
  const open = OPEN_TARGETS.includes(openRaw as OpenTarget) ? (openRaw as OpenTarget) : null
  const s = defaultSelection()
  const present = SELECTION_PARAMS.some((k) => q.has(k))
  if (!present || q.get('v') !== CODEC_VERSION) {
    return { hasSelection: false, selection: s, invalid: present, open }
  }
  let invalid = false
  const flag = (key: string): boolean => {
    const v = q.get(key)
    if (v === null) return false
    if (v === '1') return true
    invalid = true
    return false
  }
  const count = (key: string, max: number): number => {
    const v = q.get(key)
    if (v === null) return 0
    if (!INT_RE.test(v) || Number(v) < 1) {
      invalid = true
      return 0
    }
    const n = Number(v)
    if (n > max) {
      invalid = true
      return max
    }
    return n
  }

  if (pathHasWebsite(path)) {
    const sivut = q.get('sivut')
    if (sivut === 'yksi') s.website.type = 'one-page'
    else if (sivut === 'moni') s.website.type = 'multi-page'
    else if (sivut !== null) invalid = true
    s.website.booking = flag('ajanvaraus')
    s.website.shop = flag('kauppa')
    s.website.analytics = flag('analytiikka')
    s.website.extraLanguages = count('kielet', CATALOG.limits.extraLanguagesMax)
    s.care = flag('yllapito')
    const maksut = q.get('maksut')
    if (maksut !== null) {
      const parts = maksut.split(',')
      const known = parts.every((p) => p === 'kortti' || p === 'pankki') || maksut === 'ei'
      if (!known || !s.website.shop) invalid = true
      else s.payments = { card: parts.includes('kortti'), bank: parts.includes('pankki') }
    }
  }
  if (pathHasOkkuva(path)) {
    const ugc = q.get('ugc')
    if (ugc === '1' || ugc === '3' || ugc === '5') s.ugc.videos = Number(ugc) as UgcVideoCount
    else if (ugc !== null) invalid = true
    s.ugc.danielCount = count('daniel', 5)
    s.ugc.adRightsCount = count('mainosoikeudet', 5)
    if (s.ugc.danielCount > s.ugc.videos || s.ugc.adRightsCount > s.ugc.videos) {
      invalid = true
      s.ugc.danielCount = Math.min(s.ugc.danielCount, s.ugc.videos)
      s.ugc.adRightsCount = Math.min(s.ugc.adRightsCount, s.ugc.videos)
    }
    for (const t of ['interview', 'destination'] as const) {
      const v = q.get(COLLAB_PARAM[t])
      if (v === '1' || v === 'oikeudet') s.collab[t] = { selected: true, rights: v === 'oikeudet' }
      else if (v !== null) invalid = true
    }
  }
  return { hasSelection: true, selection: s, invalid, open }
}

/**
 * Yhdistää URL:sta dekoodatut aktiiviset osat ja tallennetut (lepäävät) osat (§5.4 kohdat 1–2).
 */
export function mergeActive(stored: Selection, fromUrl: Selection, path: PathId): Selection {
  const out = cloneSelection(stored)
  if (pathHasWebsite(path)) {
    out.website = { ...fromUrl.website }
    out.care = fromUrl.care
    // Maksutavat: jos URL:ssa on kauppa, URL määrää; muuten säilytetään tallennettu tila (N-06).
    if (fromUrl.website.shop) out.payments = { ...fromUrl.payments }
  }
  if (pathHasOkkuva(path)) {
    out.ugc = { ...fromUrl.ugc }
    out.collab = { interview: { ...fromUrl.collab.interview }, destination: { ...fromUrl.collab.destination } }
  }
  return out
}
