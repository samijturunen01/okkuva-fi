/**
 * Normalisointi (vain frontend, reducerin jälkeen) – PRICING_ENGINE.md §4.1, säännöt N-01…N-06.
 * Pitää tilan muodoltaan kelvollisena ja tuottaa ilmoituksen jokaisesta automaattisesta
 * muutoksesta (R-G13: ei huomaamattomia muutoksia). Backend ei normalisoi vaan hylkää (V-06/V-07).
 */
import { CATALOG } from '../catalog/catalog'
import { cloneSelection } from './defaults'
import type { Selection } from './types'

export type NormalizeNotice =
  | { code: 'UGC_ADDONS_CLAMPED'; max: number }
  | { code: 'UGC_ADDONS_REMOVED' }
  | { code: 'CARE_TIER_CHANGED'; tier: 'shop' | 'site' }

export interface NormalizeResult {
  selection: Selection
  notices: NormalizeNotice[]
}

/** Ei-negatiivinen kokonaisluku; kaikki muu → 0. */
export function toCount(value: number): number {
  return Number.isFinite(value) && value > 0 ? Math.trunc(value) : 0
}

export function normalize(next: Selection, prev?: Selection): NormalizeResult {
  const s = cloneSelection(next)
  const notices: NormalizeNotice[] = []

  // N-01 / N-02: UGC-lisäpalvelut enintään videomäärä; ilman videoita nolla.
  const daniel = toCount(s.ugc.danielCount)
  const rights = toCount(s.ugc.adRightsCount)
  if (s.ugc.videos === 0) {
    if (daniel > 0 || rights > 0) notices.push({ code: 'UGC_ADDONS_REMOVED' })
    s.ugc.danielCount = 0
    s.ugc.adRightsCount = 0
  } else {
    s.ugc.danielCount = Math.min(daniel, s.ugc.videos)
    s.ugc.adRightsCount = Math.min(rights, s.ugc.videos)
    if (daniel > s.ugc.videos || rights > s.ugc.videos) notices.push({ code: 'UGC_ADDONS_CLAMPED', max: s.ugc.videos })
  }

  // N-03: oikeudet vain valitulle yhteistyövideolle.
  for (const choice of [s.collab.interview, s.collab.destination]) {
    if (!choice.selected) choice.rights = false
  }

  // N-04: lisäkielet kokonaislukuna välillä 0–10 (TP-29).
  s.website.extraLanguages = Math.min(toCount(s.website.extraLanguages), CATALOG.limits.extraLanguagesMax)

  // N-05: ylläpidon taso johdetaan verkkokaupasta; muutos kerrotaan, jos ylläpito oli jo valittuna.
  if (prev && prev.care && s.care && prev.website.shop !== s.website.shop) {
    notices.push({ code: 'CARE_TIER_CHANGED', tier: s.website.shop ? 'shop' : 'site' })
  }

  // N-06: maksutapojen tila säilyy, vaikka verkkokauppa poistetaan (projektio jättää ne hinnoittelematta).
  return { selection: s, notices }
}
